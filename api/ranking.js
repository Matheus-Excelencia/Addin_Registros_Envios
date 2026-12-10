'use strict';

const { createHmac, randomUUID, timingSafeEqual } = require('node:crypto');
const { get, head, put, BlobNotFoundError, BlobPreconditionFailedError } = require('@vercel/blob');

const { verifyResult }=require('../lib/arcade-result.cjs');
const boards = new Set(['corrida', 'sequencia', 'memoria-4', 'memoria-6', 'memoria-8',
  'pares-livre','pares-tempo','pares-jogadas','sequencia-tempo',
  'triagem-livre','triagem-tempo','conferencia-livre','conferencia-tempo','argolas','circuito-zonas',
  ...['quiz','duelo','templo'].flatMap(game=>['solo','local','online'].map(mode=>game+'-'+mode))]);
const formatos={quiz:[1,2,4,6,8,12],duelo:[2,3,4,5,6,7,8,9,10],truco:[2,4],templo:[2],expedicao:[1,2,4,6,8,12]};
for(const [game,sizes] of Object.entries(formatos)) for(const n of sizes) for(const mode of ['solo','local','online']) {
  for(const suffix of game==='quiz'?['geral','ciencia','geografia','historia','cultura','games','esportes','registra'].map(t=>'-'+t):[''])
    boards.add(['arc2',game,mode,n].join('-')+suffix);
}
const limit = 10;
const day = 86400000;

function signature(board, stamp, id) {
  return createHmac('sha256', process.env.BLOB_READ_WRITE_TOKEN)
    .update([process.env.VERCEL_ENV === 'production' ? 'registra-arcade-prod-v1' : 'registra-arcade-v1', board, stamp, id].join(':')).digest('hex');
}
function startRun(board) {
  const stamp = String(Date.now());
  const id = randomUUID();
  return [stamp, id, signature(board, stamp, id)].join('.');
}
function readRun(board, token) {
  const parts = /^(\d{13})\.([a-f0-9-]{36})\.([a-f0-9]{64})$/.exec(String(token));
  if (!parts) return null;
  const [, stamp, id, mac] = parts;
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(signature(board, stamp, id)))) return null;
  const seconds = (Date.now() - Number(stamp)) / 1000;
  return seconds >= 0 && seconds < day / 1000 ? { id, seconds } : null;
}
function validScore(board, score, seconds) {
  if (!Number.isSafeInteger(score) || score <= 0) return false;
  if(board.startsWith('arc2-')) {
    const [,game]=board.split('-');
    return score<=({quiz:42,truco:12,duelo:3000,templo:750,expedicao:100000})[game];
  }
  // A pequena margem permite começar a jogar enquanto o pedido de início está em trânsito.
  if (board === 'corrida') return score <= 22 * (seconds + 5);
  if (board.startsWith('sequencia')) return score * (score + 1) * .22 <= seconds + 5;
  if (board.startsWith('pares-')) return score >= 100 && score <= (seconds+5)*260;
  if (board.startsWith('memoria-')) return score >= Number(board.split('-')[1]) && score <= 100000;
  if (board.startsWith('quiz-')) return score <= 30;
  if (board.startsWith('duelo-')) return score <= 250;
  if (board.startsWith('templo-')) return score <= 450;
  if (board === 'circuito-zonas') return score <= (seconds+5)*175;
  if (board === 'argolas') return score <= (seconds+5)*35;
  return score <= Math.ceil((seconds+5)/.45);
}
function boardPath(board) {
  const prefix = process.env.VERCEL_ENV === 'production' ? 'fliperama/producao/v1/' : 'fliperama/v1/';
  return prefix + board + '.json';
}
async function readBoard(path,forWrite=false) {
  let etag=null;
  if(forWrite) {
    // A API de escrita usa a versão de head(); a resposta HTTP de get() pode ter outro ETag.
    try {etag=(await head(path)).etag;}
    catch(error) {if(error instanceof BlobNotFoundError) return {rows:[],etag:null};throw error;}
  }
  const file = await get(path, { access: 'private', useCache: false });
  if (!file) return { rows: [], etag: null };
  return { rows: await new Response(file.stream).json(), etag };
}
function display(rows) { return rows.map(({ name, score }) => ({ name, score })); }
async function place(board, entry) {
  const path = boardPath(board);
  for (let attempt = 0; attempt < 5; attempt++) {
    const { rows, etag } = await readBoard(path,true);
    const existing = rows.findIndex(row => row.id === entry.id);
    if (existing !== -1) return { rows: display(rows), position: existing + 1 };
    const ordered = [...rows, entry].sort((a, b) =>
      (board.startsWith('memoria-') ? a.score - b.score : b.score - a.score) || a.time - b.time || a.id.localeCompare(b.id)
    ).slice(0, limit);
    const position = ordered.indexOf(entry) + 1;
    if (!position) return { rows: display(ordered), position: null };
    try {
      await put(path, JSON.stringify(ordered), {
        access: 'private', addRandomSuffix: false, contentType: 'application/json',
        allowOverwrite: Boolean(etag), ...(etag ? { ifMatch: etag } : {})
      });
      return { rows: display(ordered), position };
    } catch (error) {
      // Dois primeiros resultados podem tentar criar o mesmo arquivo simultaneamente.
      if (!(error instanceof BlobPreconditionFailedError) && (etag || !/already exists/i.test(error.message))) throw error;
    }
  }
  throw new Error('Concurrent update');
}
module.exports = async function ranking(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end();
  }
  const origin = req.headers.origin;
  if (req.method === 'POST' && (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '') ||
      (origin && origin !== 'https://' + req.headers.host && origin !== 'http://' + req.headers.host))) return res.status(403).end();
  const body = req.method === 'POST' ? req.body : null;
  const board = req.method === 'POST' ? body?.board : req.query.board;
  if (!boards.has(board)) return res.status(400).end();
  try {
    if (req.method === 'GET') return res.json({ rows: display((await readBoard(boardPath(board))).rows) });
    if (body.action === 'start') return res.json({ token: startRun(board) });
    const run = readRun(board, body.token);
    const name = typeof body.name === 'string' ? body.name.normalize('NFC').trim() : '';
    if (body.action !== 'finish' || !run || !validScore(board, body.score, run.seconds) ||
        !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]{0,19}$/u.test(name)) return res.status(422).end();
    const id = (board.endsWith('-online') || board.includes('-online-')) ? verifyResult(board,body.score,body.proof) : run.id;
    if (!id) return res.status(422).end();
    return res.json(await place(board, { name, score: body.score, id, time: Date.now() }));
  } catch (error) {
    console.error('Ranking indisponível', error.name);
    return res.status(503).json({ error: 'Ranking temporariamente indisponível.' });
  }
};

'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const root=path.resolve('homologacao/hml'),host='registra-hml.vercel.app';
test('HML builds from standalone project root without any parent repository files',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'registra-hml-'));
 try{
  for(const name of ['build.cjs','vercel.json','taskpane.html','style.css','theme.js','app.js','engine.js','manifest.xml','assets'])fs.cpSync(path.join(root,name),path.join(tmp,name),{recursive:true});
  const run=value=>execFileSync(process.execPath,['build.cjs'],{cwd:tmp,env:{...process.env,REGISTRA_HML_HOST:value},stdio:'pipe'});
  assert.throws(()=>run(''));assert.throws(()=>run('registra-hml-preview.vercel.app'));run(host);
  const out=path.join(tmp,'hml-dist');
  assert.deepEqual(fs.readdirSync(out).sort(),['app.js','assets','engine.js','index.html','manifest.xml','style.css','taskpane.html','theme.js']);
  assert.deepEqual(fs.readdirSync(path.join(out,'assets')).sort(),['icon-32.png','icon-80.png']);
  assert.equal(fs.readFileSync(path.join(out,'theme.js'),'utf8'),fs.readFileSync(path.join(root,'theme.js'),'utf8'));
  assert.equal(fs.readFileSync(path.join(out,'manifest.xml'),'utf8'),fs.readFileSync(path.join(root,'manifest.xml'),'utf8'));
  assert.equal(fs.readFileSync(path.join(out,'index.html'),'utf8'),fs.readFileSync(path.join(out,'taskpane.html'),'utf8'));
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});
test('resolved HML manifest matches template and all local URLs are isolated',()=>{
 const xml=fs.readFileSync(path.join(root,'manifest.xml'),'utf8');
 assert.equal(xml,fs.readFileSync('homologacao/manifest-hml-template.xml','utf8').replaceAll('__HML_HOST__',host));
 const urls=[...xml.matchAll(/https:\/\/[^"<>\s]+/g)].map(m=>new URL(m[0]));
 assert.equal(urls.length,5);for(const u of urls)assert.equal(u.hostname,host);
 assert.match(xml,/<Permissions>ReadWriteDocument<\/Permissions>/);assert.doesNotMatch(xml,/WebApplicationInfo|__HML_HOST__/);
});
test('HML root excludes API and official portal, preserves legacy icons and both deploy gates',()=>{
 assert.equal(fs.existsSync(path.join(root,'api')),false);assert.equal(fs.existsSync(path.join(root,'public')),false);
 for(const n of ['icon-32.png','icon-80.png'])assert.deepEqual(fs.readFileSync(path.join(root,'assets',n)),fs.readFileSync(path.join('public/assets',n)));
 const c=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
 assert.equal(c.git.deploymentEnabled,false);assert.equal(c.ignoreCommand,'exit 0');assert.equal(c.outputDirectory,'hml-dist');assert.equal(c.buildCommand,'node build.cjs');
 assert.equal(JSON.parse(fs.readFileSync('vercel.json','utf8')).git.deploymentEnabled,false);
});

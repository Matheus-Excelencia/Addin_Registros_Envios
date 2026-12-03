'use strict';

const Pista = (() => {
  const alturas = {
    chao: { base: 0, dica: 'No chão · Pule' },
    alto: { base: 24, dica: 'Voo alto · Passe em pé' },
    medio: { base: 12, dica: 'Voo médio · Segure para abaixar' },
    baixo: { base: 7, dica: 'Voo baixo · Role por baixo' }
  };
  function proximo(distancia, numero) {
    // O primeiro contato com cada altura é garantido antes de sortear a fila.
    if (numero < 2) return 'chao';
    if (numero === 2) return 'alto';
    if (numero === 4) return 'medio';
    if (numero === 7) return 'baixo';
    const opcoes = ['chao','chao','alto'];
    if (distancia >= 480) opcoes.push('medio');
    if (distancia >= 960) opcoes.push('baixo');
    return opcoes[Desafios.sorteio(opcoes.length)];
  }
  function colide(item, x, salto, postura) {
    const base = alturas[item.faixa].base;
    const topo = item.faixa === 'chao' ? item.type.height : Math.max(37, base+item.type.height+4);
    const corpo = postura === 'rolando' ? 6 : postura === 'abaixado' ? 10 : 17;
    return item.x+item.type.width-2 > x+6 && item.x+2 < x+18 && salto+2 < topo && salto+corpo > base;
  }
  return { alturas, proximo, colide };
})();

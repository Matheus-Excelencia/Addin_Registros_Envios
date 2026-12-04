'use strict';

const Desafios = (() => {
  function sorteio(limite) {
    const valor = new Uint32Array(1);
    crypto.getRandomValues(valor);
    return Math.floor(valor[0] / 0x100000000 * limite);
  }
  function embaralhar(itens) {
    for (let i = itens.length - 1; i > 0; i--) {
      const j = sorteio(i + 1);
      [itens[i], itens[j]] = [itens[j], itens[i]];
    }
    return itens;
  }
  function canais(rodada) { return rodada >= 9 ? 6 : rodada >= 5 ? 5 : 4; }
  function pares(fase) { return Math.min(12,4+2*fase); }
  function proximoPulso(prefixo, aberturaAnterior) {
    const quantidade = canais(prefixo.length+1);
    let novo;
    if (!prefixo.length && Number.isInteger(aberturaAnterior)) {
      novo = sorteio(quantidade-1);
      if (novo >= aberturaAnterior) novo++;
    } else if (prefixo.length && canais(prefixo.length) < quantidade) {
      novo = quantidade-1;
    } else novo = sorteio(quantidade);
    return [...prefixo,novo];
  }
  // Um prazo monotônico também cobre abas em que o navegador atrasa callbacks.
  function relogio(elemento, aoEsgotar) {
    let fim = 0, intervalo;
    function parar() {
      fim = 0;
      clearInterval(intervalo);
      elemento.hidden = true;
    }
    function verificar() {
      if (!fim) return false;
      const restante = fim - performance.now();
      if (restante <= 0) {
        parar(); aoEsgotar(); return true;
      }
      elemento.textContent = (Math.ceil(restante / 100) / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1 }) + ' s';
      return false;
    }
    function iniciar(segundos) {
      parar(); elemento.hidden = false; fim = performance.now() + segundos * 1000;
      verificar(); intervalo = setInterval(verificar, 100);
    }
    return { iniciar, parar, verificar };
  }
  return { sorteio, embaralhar, proximoPulso, canais, pares, relogio };
})();

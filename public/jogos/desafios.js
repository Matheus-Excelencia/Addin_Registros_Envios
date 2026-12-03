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
  function sequencia(tamanho, anterior) {
    const resultado = [];
    let ultimo = anterior;
    while (resultado.length < tamanho) {
      const lote = embaralhar([0, 1, 2, 3]);
      if (lote[0] === ultimo) [lote[0], lote[1]] = [lote[1], lote[0]];
      resultado.push(...lote);
      ultimo = lote[3];
    }
    return resultado.slice(0, tamanho);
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
  return { sorteio, embaralhar, sequencia, relogio };
})();

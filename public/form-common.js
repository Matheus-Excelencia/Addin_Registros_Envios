function normalizar(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toUpperCase();
}

function obterIndice(mapa, nomes) {
    for (const nome of nomes) {
        const chave = normalizar(nome);
        if (mapa[chave] !== undefined) return mapa[chave];
    }
    return -1;
}

function obterDataHoraAtual() {

    const agora = new Date();

    // Retorna um número serial do Excel usando a data/hora local do navegador.
    // Isso evita que o Excel interprete "dd/mm/yyyy" como "mm/dd/yyyy".
    const dataUTC = Date.UTC(
        agora.getFullYear(),
        agora.getMonth(),
        agora.getDate(),
        agora.getHours(),
        agora.getMinutes(),
        agora.getSeconds()
    );

    const epochExcel = Date.UTC(1899, 11, 30);

    return (dataUTC - epochExcel) / 86400000;
}

function validarEstruturaRegistro(mapa, camposObrigatorios, quantidadeColunasEsperadas) {
    const ausentes = camposObrigatorios.filter(function (nomes) {
        const indice = obterIndice(mapa, nomes);
        return indice === -1 || indice >= quantidadeColunasEsperadas;
    });

    if (ausentes.length > 0) {
        throw new Error(
            "A estrutura da aba não corresponde ao padrão esperado. Coluna(s) ausente(s) ou fora da estrutura: " +
            ausentes.map(function (nomes) { return nomes[0]; }).join(", ")
        );
    }
}

function converterDuplicacao(p,v){if(v===null||v===undefined||v==="")return "";if(p.tipo==="bool")return v===true||v==="Sim"?"Sim":"Não";if(typeof v==="number"){if(p.formato==="percentual")return String(v*100).replace(".",",");if(p.tipo==="date"||p.tipo==="datetime"){const d=new Date(Date.UTC(1899,11,30)+Math.round(v*86400000));return d.toISOString().slice(0,p.tipo==="date"?10:16);}if(p.tipo==="time"){const m=Math.round(v*1440)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");}if(p.tipo==="float")return String(v).replace(".",",");}return String(v);}

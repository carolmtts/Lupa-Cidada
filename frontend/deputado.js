

const API_URL = "http://localhost:5084";

let dadosTemasProposicoes = [];
let dadosTiposProposicoes = [];

// Localiza a área onde as informações serão exibidas.
const perfil = document.getElementById("perfil-deputado");

const mensagemProposicoes = document.getElementById(
    "mensagem-proposicoes"
);

const listaProposicoes = document.getElementById(
    "lista-proposicoes"
);


const totalProposicoes = document.getElementById(
    "total-proposicoes"
);

const tiposProposicoes = document.getElementById(
    "tipos-proposicoes"
);

const listaAssuntosProposicoes = document.getElementById(
    "lista-assuntos-proposicoes"
);

const mensagemVotacoes = document.getElementById(
    "mensagem-votacoes"
);

const listaVotacoes = document.getElementById(
    "lista-votacoes"
);

const sobreMandato = document.getElementById(
    "sobre-mandato-conteudo"
);

const mensagemDespesas = document.getElementById(
    "mensagem-despesas"
);

const resumoDespesas = document.getElementById(
    "resumo-despesas"
);

const listaDespesas = document.getElementById(
    "lista-despesas"
);

const conteudoFormacao =
    document.getElementById("conteudo-formacao");

// Obtém o código do deputado que veio no endereço da página.
const parametros = new URLSearchParams(window.location.search);
const deputadoId = parametros.get("id");

document.getElementById("ver-todas-proposicoes")
    .addEventListener("click", () => {
        window.location.href = "proposicoes.html";
    });


// Inicia a busca.
carregarPerfil();

async function carregarPerfil() {
    if (!deputadoId || !/^\d+$/.test(deputadoId)) {
        perfil.textContent = "Código do parlamentar inválido.";
        return;
    }

    perfil.textContent = "Carregando informações do parlamentar...";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar o parlamentar.");
        }

        const resultado = await resposta.json();

        exibirPerfil(resultado);

        carregarProposicoes();

        carregarVotacoes();

        carregarDespesas();

        carregarParticipacao();

    } catch (erro) {
        console.error(erro);

        perfil.textContent =
            "Não foi possível carregar o perfil. Tente novamente.";
    }
}


function exibirPerfil(resultado) {
    const deputado = resultado.dados;

    perfil.innerHTML = "";
    perfil.classList.add("perfil-cabecalho");

    const identificacao = document.createElement("div");
    identificacao.className = "perfil-identificacao";

    const foto = document.createElement("img");
    foto.className = "perfil-foto";
    foto.src = deputado.foto || "";
    foto.alt = deputado.nome
        ? `Foto oficial de ${deputado.nome}`
        : "Foto oficial do parlamentar";

    const dadosPrincipais = document.createElement("div");
    dadosPrincipais.className = "perfil-dados-principais";

    const rotulo = document.createElement("p");
    rotulo.className = "perfil-sobretitulo";
    rotulo.textContent = "PERFIL DO PARLAMENTAR";

    const nome = document.createElement("h1");
    nome.className = "perfil-nome";
    nome.textContent = deputado.nome || "Nome não informado";

    const resumo = document.createElement("div");
    resumo.className = "perfil-resumo";

    const partido = document.createElement("p");
    partido.textContent =
        `Partido: ${deputado.partido || "Não informado"}`;

    const estado = document.createElement("p");
    estado.textContent =
    `Estado: ${nomeEstado(deputado.estado) || "Não informado"}`;

    const situacao = document.createElement("p");
    situacao.textContent =
    `Situação na Câmara: ${deputado.situacao || "Não informada"}`;

    const condicao = document.createElement("p");
    condicao.textContent =
    `Condição eleitoral: ${deputado.condicaoEleitoral || "Não informada"}`;

    resumo.append(partido, estado, situacao, condicao);
    dadosPrincipais.append(rotulo, nome, resumo);
    identificacao.append(foto, dadosPrincipais);

    const contato = document.createElement("div");
    contato.className = "perfil-contato";

    const tituloContato = document.createElement("h2");
    tituloContato.textContent = "Contato do gabinete";

    const telefone = document.createElement("p");
    telefone.textContent =
        `Telefone: ${deputado.gabinete?.telefone || "Não informado"}`;

    const email = document.createElement("p");
    email.textContent =
        `E-mail: ${deputado.gabinete?.email || "Não informado"}`;

    contato.append(tituloContato, telefone, email);

    const metadados = document.createElement("div");
    metadados.className = "perfil-metadados";

    const fonte = document.createElement("p");
    fonte.textContent = `Fonte: ${resultado.fonte || "Não informada"}`;

    const consulta = document.createElement("p");
    const dataConsulta = new Date(resultado.consultadoEm);

    consulta.textContent = !Number.isNaN(dataConsulta.getTime())
        ? `Consulta realizada em: ${dataConsulta.toLocaleString("pt-BR")}`
        : "Horário da consulta indisponível.";

    const avisoAtualizacao = document.createElement("p");
    avisoAtualizacao.className = "perfil-aviso-atualizacao";
    avisoAtualizacao.textContent =
        "Este horário indica quando o Lupa Cidadã consultou os dados. A resposta recebida não informa a data da última atualização deste cadastro pela Câmara dos Deputados.";

    metadados.append(fonte, consulta, avisoAtualizacao);

    perfil.append(identificacao, contato, metadados);
}

function nomeEstado(sigla) {
    const estados = {
        AC: "Acre",
        AL: "Alagoas",
        AP: "Amapá",
        AM: "Amazonas",
        BA: "Bahia",
        CE: "Ceará",
        DF: "Distrito Federal",
        ES: "Espírito Santo",
        GO: "Goiás",
        MA: "Maranhão",
        MT: "Mato Grosso",
        MS: "Mato Grosso do Sul",
        MG: "Minas Gerais",
        PA: "Pará",
        PB: "Paraíba",
        PR: "Paraná",
        PE: "Pernambuco",
        PI: "Piauí",
        RJ: "Rio de Janeiro",
        RN: "Rio Grande do Norte",
        RS: "Rio Grande do Sul",
        RO: "Rondônia",
        RR: "Roraima",
        SC: "Santa Catarina",
        SP: "São Paulo",
        SE: "Sergipe",
        TO: "Tocantins"
    };

    return estados[sigla] || sigla;

}

function exibirSobreMandato(deputado) {
    sobreMandato.innerHTML = "";

    // Situação registrada pela Câmara.
    const tituloSituacao = document.createElement("h3");
    tituloSituacao.textContent = "Situação na Câmara";

    const situacao = document.createElement("p");
    situacao.textContent = deputado.situacao || "Não informado";

    const explicacaoSituacao = document.createElement("p");
    explicacaoSituacao.textContent =
        "Esta informação indica a situação do parlamentar registrada pela Câmara dos Deputados.";

    // Condição eleitoral.
    const tituloCondicao = document.createElement("h3");
    tituloCondicao.textContent = "Condição eleitoral";

    const condicao = document.createElement("p");
    condicao.textContent =
        deputado.condicaoEleitoral || "Não informado";

    const explicacaoCondicao = document.createElement("p");

    if (deputado.condicaoEleitoral === "Titular") {
        explicacaoCondicao.textContent =
            "Titular é quem ocupa uma das vagas de deputado para a qual foi eleito.";
    } else if (deputado.condicaoEleitoral === "Suplente") {
        explicacaoCondicao.textContent =
            "Suplente é quem integra a lista de suplência e pode ser convocado para substituir um titular nas situações previstas nas regras.";
    } else {
        explicacaoCondicao.textContent =
            "A Câmara não informou uma explicação para esta condição eleitoral.";
    }

    sobreMandato.appendChild(tituloSituacao);
    sobreMandato.appendChild(situacao);
    sobreMandato.appendChild(explicacaoSituacao);

    sobreMandato.appendChild(tituloCondicao);
    sobreMandato.appendChild(condicao);
    sobreMandato.appendChild(explicacaoCondicao);

}


async function carregarProposicoes() {
    console.time("Carregamento dos temas");
    mensagemProposicoes.textContent =
        "Buscando proposições na Câmara dos Deputados...";

    listaProposicoes.innerHTML = "";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/proposicoes`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as proposições.");
        }

        const resultado = await resposta.json();

        totalProposicoes.textContent =
    `${resultado.totalNestaConsulta} proposições encontradas.`;

        await exibirProposicoes(resultado.dados, false);

        await carregarAssuntosProposicoes();

        const dataConsulta = new Date(resultado.consultadoEm);

const informacaoHorario = !Number.isNaN(dataConsulta.getTime())
    ? `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. Esse horário indica quando o Lupa Cidadã consultou os registros, não a data de atualização de cada proposição.`
    : "Horário da consulta indisponível.";

mensagemProposicoes.textContent =
    `${resultado.totalNestaConsulta} proposições encontradas. ` +
    `Fonte: ${resultado.fonte}. ` +
    informacaoHorario;

    } catch (erro) {
        console.error(erro);

        listaProposicoes.innerHTML = "";

        mensagemProposicoes.textContent =
            "Não foi possível carregar as proposições. Tente novamente.";
    }
    console.timeEnd("Carregamento dos temas");
}


async function buscarTemasProposicao(proposicaoId) {
    const resposta = await fetch(
        `${API_URL}/api/proposicoes/${proposicaoId}/temas`
    );

    if (!resposta.ok) {
        throw new Error("Não foi possível consultar os temas.");
    }

    return await resposta.json();
}

function calcularTreemap(temas, x, y, largura, altura) {
    if (temas.length === 1) {
        return [{
            tema: temas[0],
            x,
            y,
            largura,
            altura
        }];
    }

    const total = temas.reduce(
        (soma, tema) => soma + tema.quantidade,
        0
    );

    let somaEsquerda = 0;
    let indiceDivisao = 0;

    for (let i = 0; i < temas.length - 1; i++) {
        somaEsquerda += temas[i].quantidade;
        indiceDivisao = i + 1;

        if (somaEsquerda >= total / 2) {
            break;
        }
    }

    const temasEsquerda = temas.slice(0, indiceDivisao);
    const temasDireita = temas.slice(indiceDivisao);

    const proporcao = temasEsquerda.reduce(
        (soma, tema) => soma + tema.quantidade,
        0
    ) / total;

    if (largura >= altura) {
        const larguraEsquerda = largura * proporcao;

        return [
            ...calcularTreemap(
                temasEsquerda,
                x,
                y,
                larguraEsquerda,
                altura
            ),
            ...calcularTreemap(
                temasDireita,
                x + larguraEsquerda,
                y,
                largura - larguraEsquerda,
                altura
            )
        ];
    }

    const alturaSuperior = altura * proporcao;

    return [
        ...calcularTreemap(
            temasEsquerda,
            x,
            y,
            largura,
            alturaSuperior
        ),
        ...calcularTreemap(
            temasDireita,
            x,
            y + alturaSuperior,
            largura,
            altura - alturaSuperior
        )
    ];
}


async function carregarAssuntosProposicoes() {
    const respostaTemas = await fetch(
        `${API_URL}/api/proposicoes/temas`
    );

    if (!respostaTemas.ok) {
        throw new Error("Não foi possível consultar os assuntos.");
    }

    const temas = await respostaTemas.json();

    dadosTemasProposicoes = [];

    const mapaTemas = document.getElementById(
        "mapa-temas-proposicoes"
    );

    mapaTemas.textContent = "";

    for (const tema of temas) {
        const respostaTotal = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/proposicoes/temas/${tema.cod}`
        );

        if (!respostaTotal.ok) {
            console.warn(
                "Falha ao consultar tema:",
                tema.nome,
                respostaTotal.status
            );

            continue;
        }

        const resultado = await respostaTotal.json();

        const itemTema = {
            codigo: tema.cod,
            nome: tema.nome,
            quantidade: resultado.total
        };

        dadosTemasProposicoes.push(itemTema);
   
    }

        // Exibir os 8 principais temas
    const principaisTemas = dadosTemasProposicoes
        .filter(tema => tema.quantidade > 0)
        .sort((a, b) => b.quantidade - a.quantidade)
        .slice(0, 8);

        const maiorQuantidade = Math.max(
    ...principaisTemas.map(tema => tema.quantidade)
);

mapaTemas.textContent = "";

const svgNS = "http://www.w3.org/2000/svg";

const largura = 600;
const altura = 360;

const mapa = document.createElementNS(svgNS, "svg");

mapa.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
mapa.setAttribute("width", "100%");
mapa.setAttribute("role", "img");
mapa.setAttribute(
    "aria-label",
    "Mapa de blocos dos oito principais temas das proposições"
);

const retangulos = calcularTreemap(
    principaisTemas,
    0,
    0,
    largura,
    altura
);

const cores = [
    "#123b5d",
    "#176b87",
    "#237b72",
    "#315c79",
    "#526273",
    "#56877e",
    "#8aa9a1",
    "#24566b"
];

retangulos.forEach((item, indice) => {
    const grupo = document.createElementNS(svgNS, "g");

    const retangulo = document.createElementNS(svgNS, "rect");

    retangulo.setAttribute("x", item.x);
    retangulo.setAttribute("y", item.y);
    retangulo.setAttribute("width", item.largura);
    retangulo.setAttribute("height", item.altura);
    retangulo.setAttribute("fill", cores[indice % cores.length]);
retangulo.setAttribute("stroke", "#e1e7ed");
retangulo.setAttribute("stroke-width", "3");
retangulo.setAttribute("rx", "12");

retangulo.style.filter =
    "drop-shadow(0px 3px 4px rgba(0, 0, 0, 0.04))";

    const menorQuantidade = Math.min(
    ...principaisTemas.map(tema => tema.quantidade)
);

const faixaQuantidade = maiorQuantidade - menorQuantidade;

const tamanhoFonte = faixaQuantidade === 0
    ? 13
    : 11 + (
        (item.tema.quantidade - menorQuantidade) /
        faixaQuantidade
    ) * 5;
    
    const texto = document.createElementNS(svgNS, "text");

    texto.setAttribute("x", item.x + 12);
    texto.setAttribute("y", item.y + 25);
    texto.setAttribute("fill", "#ffffff");
    texto.setAttribute("font-size", tamanhoFonte.toFixed(1));
   
    texto.setAttribute("font-weight", "600");

    const palavras = item.tema.nome.split(" ");
const limiteCaracteres = Math.max(
    10,
    Math.floor((item.largura - 36) / 10)
);

let linhas = [];
let linhaAtual = "";

palavras.forEach(palavra => {
    const tentativa = linhaAtual
        ? `${linhaAtual} ${palavra}`
        : palavra;

    if (tentativa.length > limiteCaracteres && linhaAtual) {
        linhas.push(linhaAtual);
        linhaAtual = palavra;
    } else {
        linhaAtual = tentativa;
    }
});

if (linhaAtual) {
    linhas.push(linhaAtual);
}

linhas.forEach((linha, indiceLinha) => {
    const textoLinha = document.createElementNS(
        svgNS,
        "tspan"
    );

    textoLinha.setAttribute("x", item.x + 12);
    textoLinha.setAttribute(
        "dy",
        indiceLinha === 0 ? "0" : "16"
    );

    textoLinha.textContent = linha;

    texto.appendChild(textoLinha);
});

    const quantidade = document.createElementNS(svgNS, "text");

    quantidade.setAttribute("x", item.x + 12);
    quantidade.setAttribute(
    "y",
    item.y + 48 + (linhas.length - 1) * 16
);
    quantidade.setAttribute("fill", "#ffffff");
    quantidade.setAttribute("font-size", "11");

    if (item.largura < 100) {
    quantidade.setAttribute("font-size", "8");
} else if (item.largura < 150) {
    quantidade.setAttribute("font-size", "9");
}

    quantidade.textContent =
        `${item.tema.quantidade} proposições`;

    grupo.appendChild(retangulo);
    grupo.appendChild(texto);
    grupo.appendChild(quantidade);

    mapa.appendChild(grupo);
});

mapaTemas.appendChild(mapa);

    if (false) principaisTemas.forEach(tema => {
        const bloco = document.createElement("div");

        bloco.className = "bloco-tema";

        const nome = document.createElement("strong");
        nome.textContent = tema.nome;

        const quantidade = document.createElement("span");
        quantidade.textContent =
            `${tema.quantidade} proposições`;

        bloco.appendChild(nome);
        bloco.appendChild(quantidade);

        const barraContainer = document.createElement("div");
barraContainer.className = "barra-tema-container";

const barra = document.createElement("div");
barra.className = "barra-tema";

barra.style.width =
    `${(tema.quantidade / maiorQuantidade) * 100}%`;

barraContainer.appendChild(barra);
bloco.appendChild(barraContainer);

        mapaTemas.appendChild(bloco);
    });
}

function explicarTipoProposicao(nome) {
    const explicacoes = {
        "Requerimento de Retirada de Pauta":
            "Pedido para adiar a discussão ou votação de uma proposta.",

        "Requerimento de Votação pelo Processo Nominal":
            "Pedido para registrar o voto de cada deputado.",

        "Votação Nominal do Requerimento de Retirada de Matéria da Ordem do Dia":
            "Votação para decidir se uma proposta sai da pauta.",

        "Requerimento de Informação":
            "Pedido de informações a órgãos ou autoridades públicas.",

        "Projeto de Lei":
            "Proposta para criar ou mudar uma lei.",

        "Requerimento de Audiência Pública":
            "Pedido para reunir especialistas e interessados para discutir um assunto.",

        "Requerimento de Sessão Solene":
            "Pedido para realizar uma sessão especial sobre um tema ou homenagem.",

        "Projeto de Decreto Legislativo de Sustação de Atos Normativos do Poder Executivo":
            "Proposta para suspender uma regra criada pelo Poder Executivo.",

        "Requerimento de Adiamento da Discussão":
            "Pedido para deixar a discussão de uma proposta para outro momento.",

        "Requerimento de Adiamento da Votação":
            "Pedido para deixar a votação de uma proposta para outro momento.",

        "Emenda na Comissão":
            "Proposta para alterar um projeto durante sua análise na comissão.",

        "Proposta de Emenda à Constituição":
            "Proposta para mudar a Constituição.",

        "Projeto de Lei Complementar":
            "Proposta de lei sobre assuntos que a Constituição reserva à lei complementar.",

        "Indicação":
            "Sugestão de uma providência ao poder público.",

        "Projeto de Resolução":
            "Proposta para alterar regras e assuntos internos da Câmara.",

                    "Requerimento de Convocação de Ministro de Estado no Plenário (art. 50, CF)":
            "Pedido para que um ministro preste esclarecimentos aos deputados.",

        "Requerimento de Inversão de Pauta":
            "Pedido para mudar a ordem de análise das propostas.",

        "Requerimento de Urgência (Art. 155 do RICD)":
            "Pedido para acelerar a análise de uma proposta.",

        "Requerimento de Moção":
            "Pedido para que a Câmara manifeste uma posição sobre determinado assunto.",

        "Requerimento de Constituição de Comissão Externa":
            "Pedido para criar um grupo de deputados que acompanhe um assunto fora da Câmara.",

        "Requerimento de Convocação de Autoridade":
            "Pedido para que uma autoridade preste esclarecimentos aos deputados.",

        "Requerimento de Inclusão de Matéria na Ordem do Dia":
            "Pedido para incluir uma proposta na pauta de votação.",

        "Requerimento de Instituição de CPI":
            "Pedido para criar uma comissão parlamentar de inquérito.",

        "Requerimento de Retirada de Proposição de Iniciativa Individual":
            "Pedido para retirar uma proposta apresentada por um deputado.",

        "Requerimento de Retirada de Proposição de Iniciativa Coletiva":
            "Pedido para retirar uma proposta apresentada em conjunto.",

        "Requerimento de Apensação":
            "Pedido para juntar propostas que tratam de assuntos semelhantes.",

        "Requerimento de Desapensação":
            "Pedido para separar propostas que tramitam juntas.",

        "Proposta de Fiscalização e Controle":
            "Proposta para fiscalizar ações e gastos do poder público.",

                    "Requerimento de Convocação de Ministro de Estado na Comissão (art. 50, CF)":
            "Pedido para que um ministro preste esclarecimentos em uma comissão.",

        "Requerimento de Requisição de Informação e Documentação em CPI (art. 58, §3º, CF)":
            "Pedido para que uma CPI receba informações e documentos.",

        "Requerimento para realização ou participação em Seminário, Visita Técnica ou outro Evento":
            "Pedido para realizar ou participar de um evento sobre determinado assunto.",

        "Requerimento para envio de ofício solicitando informações":
            "Pedido para enviar uma solicitação oficial de informações.",

        "Requerimento de Convocação em CPI (art. 58, §3º, CF)":
            "Pedido para convocar alguém a prestar esclarecimentos em uma CPI.",

        "Requerimento de Redistribuição":
            "Pedido para encaminhar uma proposta a outra comissão.",

        "Requerimento de Inclusão de Matéria na Ordem do Dia para Apreciação Imediata":
            "Pedido para incluir uma proposta na pauta para análise imediata.",

        "Requerimento de Inclusão de Matéria na Ordem do Dia para Apreciação Imediata na Comissão":
            "Pedido para analisar uma proposta imediatamente em uma comissão.",

        "Requerimento de Encerramento de Discussão em Comissão":
            "Pedido para encerrar a discussão de uma proposta na comissão.",

        "Requerimento de Prejudicialidade":
            "Pedido para reconhecer que uma proposta perdeu a finalidade ou não precisa mais ser analisada.",

        "Requerimento de Retirada de Proposição de Iniciativa Individual":
            "Pedido para retirar uma proposta apresentada por um deputado.",

                    "Requerimento de Inclusão ou Retirada de Assinatura em Proposição de Iniciativa Individual":
            "Pedido para incluir ou retirar a assinatura de um deputado em uma proposta.",

        "Requerimento de Inclusão ou Retirada de Assinatura em Proposição de Iniciativa Coletiva":
            "Pedido para incluir ou retirar uma assinatura em uma proposta coletiva.",

        "Requerimento de Voto de regozijo ou louvor":
            "Pedido para registrar uma manifestação de reconhecimento ou elogio.",

        "Requerimento de Voto de pesar":
            "Pedido para manifestar solidariedade pela morte de alguém.",

        "Requerimento de Transformação de Sessão Plenária em Comissão Geral":
            "Pedido para transformar uma sessão em debate com convidados.",

        "Requerimento de Quebra de Interstício para Inclusão de Matéria na Ordem do Dia":
            "Pedido para dispensar um prazo e incluir uma proposta na pauta.",

        "Requerimento de Retirada de Tramitação de RPD e DTQs":
            "Pedido para retirar requerimentos ou destaques que estão em tramitação.",

        "Requerimento de Sessão Solene":
            "Pedido para realizar uma sessão especial sobre um tema ou homenagem.",

        "Requerimento de Urgência (Art. 155 do RICD)":
            "Pedido para acelerar a análise de uma proposta.",

                    "Requerimento de Inclusão ou Retirada de Assinatura em Proposição de Iniciativa Individual":
            "Pedido para incluir ou retirar a assinatura de um deputado em uma proposta.",

        "Requerimento de Inclusão ou Retirada de Assinatura em Proposição de Iniciativa Coletiva":
            "Pedido para incluir ou retirar uma assinatura em uma proposta coletiva.",

        "Requerimento de Voto de regozijo ou louvor":
            "Pedido para registrar uma manifestação de reconhecimento ou elogio.",

        "Requerimento de Voto de pesar":
            "Pedido para manifestar solidariedade pela morte de alguém.",

        "Requerimento de Transformação de Sessão Plenária em Comissão Geral":
            "Pedido para transformar uma sessão em debate com convidados.",

        "Requerimento de Quebra de Interstício para Inclusão de Matéria na Ordem do Dia":
            "Pedido para dispensar um prazo e incluir uma proposta na pauta.",

        "Requerimento de Retirada de Tramitação de RPD e DTQs":
            "Pedido para retirar requerimentos ou destaques que estão em tramitação.",

        "Requerimento de Sessão Solene":
            "Pedido para realizar uma sessão especial sobre um tema ou homenagem.",

        "Requerimento de Urgência (Art. 155 do RICD)":
            "Pedido para acelerar a análise de uma proposta."
    };

    return explicacoes[nome?.trim()] ||
        "Proposta ou pedido apresentado à Câmara dos Deputados.";
}

async function exibirProposicoes(proposicoes, exibirLista = true) {
    const contagemPorTipo = {};

    const respostaTipos = await fetch(
        `${API_URL}/api/proposicoes/tipos`
    );

    if (!respostaTipos.ok) {
        throw new Error("Não foi possível consultar os tipos de proposições.");
    }

    const tiposOficiais = await respostaTipos.json();

    const nomesPorCodigo = {};

    tiposOficiais.forEach(tipo => {
        nomesPorCodigo[tipo.cod] = tipo.nome;
    });

proposicoes.forEach(proposicao => {
    const sigla = proposicao.siglaTipo || "Não informado";
    const codigo = proposicao.codTipo ?? "Sem código";
    const chave = `${sigla}-${codigo}`;

    if (!contagemPorTipo[chave]) {
    contagemPorTipo[chave] = {
        sigla,
        codigo,
        nome: nomesPorCodigo[codigo] || "Tipo não identificado",
        quantidade: 0
    };
}

    contagemPorTipo[chave].quantidade++;
});


const mapaBlocos = document.getElementById(
    "grafico-tipos-proposicoes"
);

mapaBlocos.textContent = "";

dadosTiposProposicoes = Object.values(contagemPorTipo)
    .sort((a, b) => b.quantidade - a.quantidade);

const modalidades = Object.values(contagemPorTipo)
    .sort((a, b) => b.quantidade - a.quantidade);


const totalTipos = dadosTiposProposicoes.reduce(
    (total, item) => total + item.quantidade,
    0
);

const svgNS = "http://www.w3.org/2000/svg";

const grafico = document.createElementNS(svgNS, "svg");

grafico.setAttribute("viewBox", "0 0 220 220");
grafico.setAttribute("width", "100%");
grafico.setAttribute("role", "img");
grafico.setAttribute(
    "aria-label",
    "Distribuição das proposições por tipo"
);

const cores = [
    "#123b5d",
    "#176b87",
    "#237b72",
    "#56877e",
    "#e8b957",
    "#526273",
    "#315c79",
    "#8aa9a1"
];

const raio = 78;
const circunferencia = 2 * Math.PI * raio;

let deslocamento = 0;

dadosTiposProposicoes.forEach((item, indice) => {
    const circulo = document.createElementNS(
        svgNS,
        "circle"
    );

    const comprimento =
        (item.quantidade / totalTipos) * circunferencia;

    const percentual =
        (item.quantidade / totalTipos) * 100;

    circulo.setAttribute("cx", "110");
    circulo.setAttribute("cy", "110");
    circulo.setAttribute("r", raio);
    circulo.setAttribute("fill", "none");
    circulo.setAttribute("stroke", cores[indice % cores.length]);
    circulo.setAttribute("stroke-width", "32");

    circulo.setAttribute(
        "stroke-dasharray",
        `${comprimento} ${circunferencia - comprimento}`
    );

    circulo.setAttribute(
        "stroke-dashoffset",
        -deslocamento
    );

    circulo.setAttribute(
        "transform",
        "rotate(-90 110 110)"
    );


// Identificação da fatia ao passar o mouse ou tocar
const etiqueta = document.getElementById(
    "etiqueta-tipo-proposicao"
);

function mostrarEtiqueta(evento, elemento) {
    etiqueta.textContent =
        `${item.nome} — ${item.quantidade} proposições (${percentual.toFixed(1)}%)`;

        const descricao = document.getElementById(
    "descricao-tipo-proposicao"
);

descricao.textContent = explicarTipoProposicao(item.nome);
descricao.style.display = "block";

    etiqueta.style.display = "block";

    const grafico = document.getElementById(
        "grafico-tipos-container"
    );

    const retangulo = grafico.getBoundingClientRect();

    let x;
    let y;

    if (evento && Number.isFinite(evento.clientX)) {
        x = evento.clientX - retangulo.left + 12;
        y = evento.clientY - retangulo.top + 12;
    } else if (elemento) {
        const fatia = elemento.getBoundingClientRect();

        x = fatia.left - retangulo.left + fatia.width / 2;
        y = fatia.top - retangulo.top + fatia.height / 2;
    }

    etiqueta.style.left = `${x}px`;
    etiqueta.style.top = `${y}px`;
}

circulo.style.cursor = "pointer";

circulo.setAttribute("tabindex", "0");
circulo.setAttribute("role", "button");

circulo.setAttribute(
    "aria-label",
    `${item.nome}: ${item.quantidade} proposições, ${percentual.toFixed(1)}%`
);

circulo.addEventListener("mouseenter", mostrarEtiqueta);
circulo.addEventListener("focus", () => {
    mostrarEtiqueta(null, circulo);
});

circulo.addEventListener("click", (evento) => {
    evento.preventDefault();

    if (
        !window.matchMedia("(hover: hover)").matches &&
        etiqueta.dataset.fatiaAtiva === item.codigo
    ) {
        etiqueta.style.display = "none";
        etiqueta.dataset.fatiaAtiva = "";
        return;
    }

    etiqueta.dataset.fatiaAtiva = item.codigo;
    mostrarEtiqueta(evento, circulo);
});

circulo.addEventListener("mouseleave", () => {
    if (window.matchMedia("(hover: hover)").matches) {
        etiqueta.style.display = "none";

        const descricao = document.getElementById(
            "descricao-tipo-proposicao"
        );

        descricao.style.display = "none";
    }
});

grafico.appendChild(circulo);

deslocamento += comprimento;
});

const textoCentro = document.createElementNS(
    svgNS,
    "text"
);

textoCentro.setAttribute("x", "110");
textoCentro.setAttribute("y", "105");
textoCentro.setAttribute("text-anchor", "middle");
textoCentro.setAttribute("font-size", "17");
textoCentro.setAttribute("font-weight", "bold");
textoCentro.setAttribute("fill", "#123b5d");
textoCentro.textContent = dadosTiposProposicoes.length;

grafico.appendChild(textoCentro);

const legendaCentro = document.createElementNS(
    svgNS,
    "text"
);

legendaCentro.setAttribute("x", "110");
legendaCentro.setAttribute("y", "123");
legendaCentro.setAttribute("text-anchor", "middle");
legendaCentro.setAttribute("font-size", "10");
legendaCentro.setAttribute("fill", "#526273");
legendaCentro.textContent = "tipos";

grafico.appendChild(legendaCentro);

mapaBlocos.appendChild(grafico);

if (!exibirLista) {
    return;
}


    let paginaAtual = 1;

    if (!proposicoes || proposicoes.length === 0) {
        listaProposicoes.innerHTML = "";
        mensagemProposicoes.textContent =
            "A consulta não retornou proposições para este parlamentar.";
        return;
    }

    function renderizarPagina() {
        listaProposicoes.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const proposicoesDaPagina =
            proposicoes.slice(inicio, fim);

        proposicoesDaPagina.forEach(proposicao => {
            const cartao = document.createElement("article");
            cartao.className = "card card-proposicao";

            const identificacao = document.createElement("div");
            identificacao.className = "proposicao-identificacao";

            const tipo = document.createElement("span");
            tipo.className = "proposicao-tipo";
            tipo.textContent =
                proposicao.siglaTipo || "Proposição";

            const titulo = document.createElement("h3");
            titulo.className = "proposicao-titulo";
            titulo.textContent =
                `${proposicao.siglaTipo || "Proposição"} ${proposicao.numero || ""}/${proposicao.ano || ""}`;

            identificacao.append(tipo, titulo);

            const ementa = document.createElement("p");
            ementa.className = "proposicao-ementa";
            ementa.textContent =
                proposicao.ementa || "Resumo não disponível.";

            const data = document.createElement("p");
            data.className = "proposicao-data";

            if (proposicao.dataApresentacao) {
                const partes =
                    proposicao.dataApresentacao.substring(0, 10).split("-");

                if (partes.length === 3) {
                    const ano = Number(partes[0]);
                    const mes = Number(partes[1]);
                    const dia = Number(partes[2]);

                    const dataFormatada = new Date(ano, mes - 1, dia);

                    if (
                        !Number.isNaN(dataFormatada.getTime()) &&
                        dataFormatada.getFullYear() === ano &&
                        dataFormatada.getMonth() === mes - 1 &&
                        dataFormatada.getDate() === dia
                    ) {
                        data.textContent =
                            `Apresentada em ${dataFormatada.toLocaleDateString("pt-BR")}`;
                    } else {
                        data.textContent =
                            "Data de apresentação indisponível.";
                    }
                } else {
                    data.textContent =
                        "Data de apresentação indisponível.";
                }
            } else {
                data.textContent =
                    "Data de apresentação não informada.";
            }

            const link = document.createElement("a");
            link.className = "proposicao-link";

            if (proposicao.siglaTipo === "DOC") {
                link.href =
                    "https://www.camara.leg.br/busca-portal/proposicoes/pesquisa-simplificada";

                link.textContent = "Pesquisar documento na Câmara";
            } else if (proposicao.id) {
                link.href =
                    `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${encodeURIComponent(proposicao.id)}`;

                link.textContent = "Consultar registro na Câmara";
            } else {
                link.textContent =
                    "Link para consulta não disponível";
            }

            if (link.href) {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            }

            cartao.append(
                identificacao,
                ementa,
                data,
                link
            );

            listaProposicoes.appendChild(cartao);
        });

        const totalPaginas =
            Math.ceil(proposicoes.length / itensPorPagina);

        const paginacao = document.createElement("div");
        paginacao.className = "proposicoes-paginacao";

        const informacao = document.createElement("p");
        informacao.className = "proposicoes-contagem";
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ${proposicoes.length} registros encontrados.`;

        const controles = document.createElement("div");
        controles.className = "proposicoes-controles";

        const anterior = document.createElement("button");
        anterior.textContent = "Anterior";
        anterior.disabled = paginaAtual === 1;

        anterior.addEventListener("click", () => {
            paginaAtual--;
            renderizarPagina();
        });

        const proxima = document.createElement("button");
        proxima.textContent = "Próxima";
        proxima.disabled = paginaAtual === totalPaginas;

        proxima.addEventListener("click", () => {
            paginaAtual++;
            renderizarPagina();
        });

        controles.append(anterior, proxima);
        paginacao.append(informacao, controles);

        listaProposicoes.appendChild(paginacao);
    }

    mensagemProposicoes.textContent =
        `${proposicoes.length} registros de proposições encontrados.`;

    renderizarPagina();
}

async function carregarVotacoes() {
    mensagemVotacoes.textContent =
        "Buscando registros de votação na Câmara dos Deputados...";

    listaVotacoes.innerHTML = "";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/votacoes`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as votações.");
        }

        const resultado = await resposta.json();

        exibirVotacoes(resultado.dados);

        const dataConsulta = new Date(resultado.consultadoEm);

mensagemVotacoes.textContent =
    `${resultado.totalDeVotos} registros individuais encontrados. ` +
    `Fonte: ${resultado.fonte}. ` +
    `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. ` +
    "Esse horário indica quando o Lupa Cidadã consultou os registros, não a data em que as votações aconteceram.";

    } catch (erro) {
        console.error(erro);

        listaVotacoes.innerHTML = "";

        mensagemVotacoes.textContent =
            "Não foi possível carregar os registros de votação. Tente novamente.";
    }
}


function exibirVotacoes(votacoes) {
    const itensPorPagina = 10;
    let paginaAtual = 1;

    if (!votacoes || votacoes.length === 0) {
        listaVotacoes.innerHTML = "";
        mensagemVotacoes.textContent =
            "Nenhum registro individual de voto foi encontrado para este parlamentar.";
        return;
    }

    async function renderizarPagina() {
        listaVotacoes.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const votosDaPagina = votacoes.slice(inicio, fim);

        const cartoesProntos = [];

for (const registro of votosDaPagina) {
            const cartao = document.createElement("article");
            cartao.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent =
                `Voto registrado: ${registro.voto || "Não informado"}`;

            const data = document.createElement("p");

            if (registro.dataHoraVoto) {
                const partes =
                    registro.dataHoraVoto.substring(0, 10).split("-");

                if (partes.length === 3) {
                    const dataFormatada = new Date(
                        Number(partes[0]),
                        Number(partes[1]) - 1,
                        Number(partes[2])
                    );

                    data.textContent =
                        `Data da votação: ${dataFormatada.toLocaleDateString("pt-BR")}`;
                } else {
                    data.textContent =
                        "Data da votação não disponível.";
                }
            } else {
                data.textContent =
                    "Data da votação não informada.";
            }

            const assunto = document.createElement("p");
            assunto.textContent = "Carregando assunto da votação...";

            const resultadoVotacao = document.createElement("p");
            resultadoVotacao.textContent = "";

            try {
                const resposta = await fetch(
                    `${API_URL}/api/votacoes/${encodeURIComponent(registro.idVotacao)}`
                );

                if (!resposta.ok) {
                    throw new Error("Não foi possível consultar os detalhes.");
                }

                const detalhes = await resposta.json();
                const dados = detalhes.dados;

                const descricaoMateria =
                    dados.ultimaApresentacaoProposicao?.descricao;

                const descricaoResultado = dados.descricao;

                assunto.textContent =
                    descricaoMateria
                        ? `O que estava sendo discutido: ${descricaoMateria}`
                        : "Descrição da matéria não disponível na fonte.";

                resultadoVotacao.textContent =
                    descricaoResultado
                        ? `Resultado registrado: ${descricaoResultado}`
                        : "Resultado da votação não informado pela fonte.";

            } catch (erro) {
                console.error(
                    `Erro ao consultar votação ${registro.idVotacao}:`,
                    erro
                );

                assunto.textContent =
                    "Não foi possível carregar os detalhes desta votação.";
            }

            const link = document.createElement("a");
            link.href = "https://www.camara.leg.br/internet/votacao/";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Consultar votações no portal oficial da Câmara";

            cartao.appendChild(titulo);
            cartao.appendChild(data);
            cartao.appendChild(assunto);
            cartao.appendChild(resultadoVotacao);
            cartao.appendChild(link);

            cartoesProntos.push(cartao);
}

        cartoesProntos.forEach(cartao => {
            listaVotacoes.appendChild(cartao);
        });

        const totalPaginas =
            Math.ceil(votacoes.length / itensPorPagina);

        const informacao = document.createElement("p");
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ${votacoes.length} registros no total.`;

        const anterior = document.createElement("button");
        anterior.textContent = "Anterior";
        anterior.disabled = paginaAtual === 1;

        anterior.addEventListener("click", () => {
            paginaAtual--;
            renderizarPagina();
        });

        const proxima = document.createElement("button");
        proxima.textContent = "Próxima";
        proxima.disabled = paginaAtual === totalPaginas;

        proxima.addEventListener("click", () => {
            paginaAtual++;
            renderizarPagina();
        });

        listaVotacoes.appendChild(informacao);
        listaVotacoes.appendChild(anterior);
        listaVotacoes.appendChild(proxima);
    }

    mensagemVotacoes.textContent =
        `${votacoes.length} registros individuais encontrados.`;

    renderizarPagina();
}



async function carregarDespesas() {
    mensagemDespesas.textContent =
        "Consultando despesas na Câmara dos Deputados...";

    resumoDespesas.innerHTML = "";
    listaDespesas.innerHTML = "";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/despesas`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as despesas.");
        }

        const resultado = await resposta.json();

        mensagemDespesas.textContent =
    `${resultado.totalDeDespesas} documentos encontrados. ` +
    `Fonte: ${resultado.fonte}.`;

        const consulta = document.createElement("p");
const dataConsulta = new Date(resultado.consultadoEm);

consulta.textContent = !Number.isNaN(dataConsulta.getTime())
    ? `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. Esse horário indica quando o Lupa Cidadã consultou os documentos, não a data de atualização de cada registro.`
    : "Horário da consulta indisponível.";

resumoDespesas.appendChild(consulta);

        const totalDocumentos = document.createElement("p");
        totalDocumentos.textContent =
            `Valor total dos documentos: ${Number(resultado.totalDocumentos).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })}`;

        const totalGlosas = document.createElement("p");
        totalGlosas.textContent =
            `Total de glosas: ${Number(resultado.totalGlosas).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })}`;

        resumoDespesas.appendChild(totalDocumentos);
        resumoDespesas.appendChild(totalGlosas);

        const explicacao = document.createElement("p");
        explicacao.textContent =
            "Glosa é um valor de despesa questionado ou não reconhecido para reembolso. Esse registro, isoladamente, não comprova irregularidade.";

        resumoDespesas.appendChild(explicacao);

        exibirDespesas(resultado.dados);

    } catch (erro) {
        console.error("Erro ao carregar despesas:", erro);

        resumoDespesas.innerHTML = "";
        listaDespesas.innerHTML = "";

        mensagemDespesas.textContent =
            "Não foi possível carregar as despesas. Tente novamente mais tarde.";
    }
}


function exibirDespesas(despesas) {
    const itensPorPagina = 10;
    let paginaAtual = 1;

    listaDespesas.innerHTML = "";

    if (!despesas || despesas.length === 0) {
        mensagemDespesas.textContent =
            "Nenhum documento de despesa foi encontrado.";
        return;
    }

    function renderizarPagina() {
        listaDespesas.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const despesasDaPagina = despesas.slice(inicio, fim);

        despesasDaPagina.forEach(despesa => {
            const cartao = document.createElement("article");
            cartao.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent =
                despesa.tipoDespesa || "Despesa não especificada";

            const data = document.createElement("p");

            const referencia = document.createElement("p");

referencia.textContent =
    `Mês de referência: ${String(despesa.mes).padStart(2, "0")}/${despesa.ano}`;

            if (despesa.dataDocumento) {
    const partes =
        despesa.dataDocumento.substring(0, 10).split("-");

    if (partes.length === 3) {
        const dataFormatada = new Date(
            Number(partes[0]),
            Number(partes[1]) - 1,
            Number(partes[2])
        );

        data.textContent =
            `Data do documento: ${dataFormatada.toLocaleDateString("pt-BR")}`;
    } else {
        data.textContent = "Data do documento não disponível.";
    }
} else {
    data.textContent = "Data do documento não informada pela fonte.";
}

            const fornecedor = document.createElement("p");
            fornecedor.textContent =
                `Fornecedor: ${despesa.nomeFornecedor || "Não informado"}`;

            const valor = document.createElement("p");
            valor.textContent =
                `Valor do documento: ${Number(despesa.valorDocumento).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}`;

            const glosa = document.createElement("p");
            glosa.textContent =
                `Glosa registrada: ${Number(despesa.valorGlosa).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}`;

            cartao.appendChild(titulo);

            cartao.appendChild(data);

    cartao.appendChild(referencia);
            cartao.appendChild(fornecedor);
            cartao.appendChild(valor);
            cartao.appendChild(glosa);

            if (despesa.urlDocumento) {
                const link = document.createElement("a");
                link.href = despesa.urlDocumento;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Consultar documento original";

                cartao.appendChild(link);
            }

            listaDespesas.appendChild(cartao);
        });

        const totalPaginas =
            Math.ceil(despesas.length / itensPorPagina);

        const informacao = document.createElement("p");
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ${despesas.length} documentos no total.`;

        const anterior = document.createElement("button");
        anterior.textContent = "Anterior";
        anterior.disabled = paginaAtual === 1;

        anterior.addEventListener("click", () => {
            paginaAtual--;
            renderizarPagina();
        });

        const proxima = document.createElement("button");
        proxima.textContent = "Próxima";
        proxima.disabled = paginaAtual === totalPaginas;

        proxima.addEventListener("click", () => {
            paginaAtual++;
            renderizarPagina();
        });

        listaDespesas.appendChild(informacao);
        listaDespesas.appendChild(anterior);
        listaDespesas.appendChild(proxima);
    }

    renderizarPagina();
}

        
async function carregarFormacao(deputado) {
    conteudoFormacao.innerHTML =
        "<p>Consultando informações profissionais na Câmara dos Deputados...</p>";

    try {
        const [respostaProfissoes, respostaOcupacoes] =
            await Promise.all([
                fetch(`${API_URL}/api/deputados/${deputadoId}/profissoes`),
                fetch(`${API_URL}/api/deputados/${deputadoId}/ocupacoes`)
            ]);

        if (!respostaProfissoes.ok || !respostaOcupacoes.ok) {
            throw new Error("Não foi possível consultar as informações profissionais.");
        }

        const [resultadoProfissoes, resultadoOcupacoes] =
            await Promise.all([
                respostaProfissoes.json(),
                respostaOcupacoes.json()
            ]);

        conteudoFormacao.innerHTML = "";

        const explicacao = document.createElement("p");
explicacao.textContent =
    "As informações abaixo correspondem aos registros profissionais disponíveis no cadastro consultado da Câmara dos Deputados. O preenchimento incompleto não significa necessariamente ausência de experiência profissional.";

conteudoFormacao.appendChild(explicacao);

        // Escolaridade
        const tituloEscolaridade = document.createElement("h3");
        tituloEscolaridade.textContent = "Escolaridade";

        const escolaridade = document.createElement("p");

escolaridade.textContent =
    deputado.escolaridade || "Não informada pela Câmara.";

        conteudoFormacao.appendChild(tituloEscolaridade);
        conteudoFormacao.appendChild(escolaridade);

        // Profissões declaradas
        const tituloProfissoes = document.createElement("h3");
        tituloProfissoes.textContent = "Profissões declaradas";

        conteudoFormacao.appendChild(tituloProfissoes);

        const profissoes = resultadoProfissoes.dados || [];

        const profissoesValidas = profissoes.filter(
            profissao => profissao.titulo?.trim()
        );

        if (profissoesValidas.length > 0) {
            profissoesValidas.forEach(profissao => {
                const item = document.createElement("p");
                item.textContent = profissao.titulo;

                if (profissao.dataHora) {
                    const data = new Date(profissao.dataHora);

                    item.textContent +=
                        ` — registro em ${data.toLocaleDateString("pt-BR")}`;
                }

                conteudoFormacao.appendChild(item);
            });
        } else {
            const mensagem = document.createElement("p");
            mensagem.textContent =
    "Nenhuma profissão consta nos registros preenchidos consultados na Câmara dos Deputados.";

            conteudoFormacao.appendChild(mensagem);
        }

        // Ocupações
        const tituloOcupacoes = document.createElement("h3");
        tituloOcupacoes.textContent = "Trajetória profissional";

        conteudoFormacao.appendChild(tituloOcupacoes);

        const ocupacoes = resultadoOcupacoes.dados || [];

        const ocupacoesValidas = ocupacoes.filter(ocupacao =>
            ocupacao.titulo?.trim() ||
            ocupacao.entidade?.trim() ||
            ocupacao.entidadeUF?.trim() ||
            ocupacao.entidadePais?.trim() ||
            ocupacao.anoInicio ||
            ocupacao.anoFim
        );

        if (ocupacoesValidas.length > 0) {
            ocupacoesValidas.forEach(ocupacao => {
                const item = document.createElement("p");

                const informacoes = [
                    ocupacao.titulo,
                    ocupacao.entidade,
                    ocupacao.entidadeUF,
                    ocupacao.entidadePais,
                    ocupacao.anoInicio,
                    ocupacao.anoFim
                ].filter(Boolean);

                item.textContent = informacoes.join(" — ");
                conteudoFormacao.appendChild(item);
            });
        } else {
            const mensagem = document.createElement("p");
            mensagem.textContent =
                "Não há informações detalhadas de ocupações profissionais preenchidas no cadastro consultado.";

            conteudoFormacao.appendChild(mensagem);
        }

        // Fonte e horário das consultas
        const fonte = document.createElement("p");
        fonte.textContent =
            `Fonte: ${resultadoProfissoes.fonte}.`;

        const consulta = document.createElement("p");

const horariosConsulta = [
    new Date(resultadoProfissoes.consultadoEm).getTime(),
    new Date(resultadoOcupacoes.consultadoEm).getTime()
].filter(Number.isFinite);

if (horariosConsulta.length > 0) {
    const dataConsulta = new Date(Math.max(...horariosConsulta));

    consulta.textContent =
        `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}`;
} else {
    consulta.textContent = "Horário da consulta indisponível.";
}

        conteudoFormacao.appendChild(fonte);
        conteudoFormacao.appendChild(consulta);

const avisoAtualizacao = document.createElement("p");
avisoAtualizacao.textContent =
    "O horário indica quando o Lupa Cidadã consultou as informações. A resposta recebida não informa a data específica da última atualização desses registros pela Câmara dos Deputados.";

conteudoFormacao.appendChild(avisoAtualizacao);

    } catch (erro) {
        console.error("Erro ao carregar formação e trajetória:", erro);

        conteudoFormacao.textContent =
            "Não foi possível consultar as informações de formação e trajetória profissional. Tente novamente mais tarde.";
    }
}
async function carregarParticipacao() {
    const secao = document.getElementById("participacao");

    if (!secao) return;

    secao.innerHTML = `
        <h2>Participação na Câmara</h2>
        <p>Carregando informações sobre órgãos e frentes parlamentares...</p>
    `;

    try {
        const [respostaOrgaos, respostaFrentes] = await Promise.all([
            fetch(`${API_URL}/api/deputados/${deputadoId}/orgaos`),
            fetch(`${API_URL}/api/deputados/${deputadoId}/frentes`)
        ]);

        const [resultadoOrgaos, resultadoFrentes] = await Promise.all([
            respostaOrgaos.json(),
            respostaFrentes.json()
        ]);

        secao.innerHTML = `
            <h2>Participação na Câmara</h2>

            <div class="participacao-grupo">
                <h3>Órgãos</h3>
                <p>Registros de participação do parlamentar em órgãos da Câmara.</p>
                ${
                    respostaOrgaos.ok && resultadoOrgaos.dados?.length
                        ? `<ul>
                            ${resultadoOrgaos.dados.map(orgao => `
                                <li>
                                    <strong>${orgao.nomeOrgao || "Nome não informado"}</strong>
                                    ${orgao.siglaOrgao ? ` (${orgao.siglaOrgao})` : ""}
                                    ${orgao.titulo ? ` — ${orgao.titulo}` : ""}
                                </li>
                            `).join("")}
                        </ul>`
                        : respostaOrgaos.ok
                            ? "<p>Nenhum registro encontrado na consulta.</p>"
                            : "<p>Não foi possível consultar os órgãos.</p>"
                }
            </div>

            <div class="participacao-grupo">
                <h3>Frentes parlamentares</h3>
                <p>Grupos temáticos que reúnem parlamentares em torno de determinados assuntos.</p>
                ${
                    respostaFrentes.ok && resultadoFrentes.dados?.length
                        ? `<ul>
                            ${resultadoFrentes.dados.map(frente => `
                                <li>${frente.titulo || "Nome não informado"}</li>
                            `).join("")}
                        </ul>`
                        : respostaFrentes.ok
                            ? "<p>Nenhum registro encontrado na consulta.</p>"
                            : "<p>Não foi possível consultar as frentes parlamentares.</p>"
                }
            </div>

             <p class="observacao-participacao">
                <strong>Sobre essas informações:</strong>
                os registros mostram vínculos cadastrados pela Câmara dos Deputados.
                Eles não indicam, por si só, o nível de atividade ou a participação
                efetiva do parlamentar em cada órgão ou frente.
            </p>
        `;

    } catch (erro) {
        console.error("Erro ao carregar participação:", erro);

        secao.innerHTML = `
            <h2>Participação na Câmara</h2>
            <p>Não foi possível carregar as informações de participação.</p>
        `;
    }
}
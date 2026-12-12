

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
        window.location.href = `proposicoes.html?id=${deputadoId}`;
    });

const linkTodosOrgaos = document.querySelector(
    "#panorama-orgaos .botao-participacao"
);

if (linkTodosOrgaos) {
    linkTodosOrgaos.href = `orgaos.html?id=${deputadoId}`;
}

const linkTodasFrentes = document.querySelector(
    "#panorama-frentes .botao-participacao"
);

if (linkTodasFrentes) {
    linkTodasFrentes.href = `frentes.html?id=${deputadoId}`;
}

const linkTodosDocumentos = document.querySelector(
    "#categorias-despesas .botao-despesas"
);

if (linkTodosDocumentos) {
    linkTodosDocumentos.href = `despesas.html?id=${deputadoId}`;
}

const linkTodasVotacoes = document.querySelector(
    "#indicadores-votacoes .botao-votacoes"
);

if (linkTodasVotacoes) {
    linkTodasVotacoes.href = `votacoes.html?id=${deputadoId}`;
}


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

        carregarTempoExercicio();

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

async function carregarTempoExercicio() {
    const container = document.getElementById(
        "perfil-tempo-exercicio"
    );

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/tempo-exercicio`
        );

        if (!resposta.ok) {
            throw new Error(
                "Não foi possível consultar o tempo de exercício."
            );
        }

        const resultado = await resposta.json();
        const tempo = resultado.dados;

        container.innerHTML = `
            <div class="indicador-tempo">
                <strong>${tempo.tempoEmExercicio}</strong>
                <span>Tempo em exercício</span>
            </div>

            <div class="indicador-tempo">
                <strong>${tempo.tempoEmLicencaOuAfastamento}</strong>
                <span>Tempo em licença ou afastamento</span>
            </div>
        `;
    } catch (erro) {
        console.error(erro);
        container.textContent =
            "Não foi possível carregar o tempo de exercício parlamentar.";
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

    const panoramaTempo = document.createElement("div");
    panoramaTempo.className = "perfil-tempo-exercicio";
    panoramaTempo.id = "perfil-tempo-exercicio";

    dadosPrincipais.append(rotulo, nome, resumo, panoramaTempo);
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
    ? `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. \nEsse horário indica quando o Lupa Cidadã consultou os registros, não a data de atualização de cada proposição.`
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

    } finally {

    document.getElementById(
        "carregamento-mapa-temas"
    ).hidden = true;
    }

    const acoesProposicoes = document.querySelector(
    "#proposicoes .acoes-proposicoes"
    );

if (acoesProposicoes) {
    acoesProposicoes.style.display = "flex";
    }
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
        "Pedido para retirar uma proposta da pauta de discussão ou votação.",

    "Requerimento de Votação pelo Processo Nominal":
        "Pedido para que o voto de cada deputado seja registrado individualmente.",

    "Votação Nominal do Requerimento de Retirada de Matéria da Ordem do Dia":
        "Votação para decidir se uma proposta será retirada da pauta de discussão ou votação.",

    "Requerimento de Informação":
        "Pedido formal para que órgãos ou autoridades públicas forneçam informações.",

    "Projeto de Lei":
        "Proposta para criar uma lei nova ou alterar uma lei que já existe.",

    "Requerimento de Audiência Pública":
        "Pedido para realizar um debate com especialistas, autoridades e pessoas interessadas em determinado assunto.",

    "Requerimento de Sessão Solene":
        "Pedido para realizar uma sessão especial em homenagem a pessoas, instituições ou acontecimentos.",

    "Projeto de Decreto Legislativo de Sustação de Atos Normativos do Poder Executivo":
        "Proposta para suspender os efeitos de uma norma criada pelo Poder Executivo, em situações previstas na Constituição.",

    "Requerimento de Adiamento da Discussão":
        "Pedido para deixar a discussão de uma proposta para outro momento.",

    "Requerimento de Adiamento da Votação":
        "Pedido para deixar a votação de uma proposta para outro momento.",

    "Emenda na Comissão":
        "Proposta para acrescentar, retirar ou modificar partes de um projeto durante sua análise em uma comissão.",

    "Proposta de Emenda à Constituição":
        "Proposta para modificar o texto da Constituição Federal.",

    "Projeto de Lei Complementar":
        "Proposta de lei sobre assuntos que a Constituição determina que sejam regulamentados por lei complementar.",

    "Indicação":
        "Sugestão apresentada por um deputado para que o poder público tome determinada providência.",

    "Projeto de Resolução":
        "Proposta para estabelecer ou modificar regras sobre o funcionamento e os assuntos internos da Câmara dos Deputados.",

    "Requerimento de Convocação de Ministro de Estado no Plenário (art. 50, CF)":
        "Pedido para que um ministro compareça à Câmara e preste esclarecimentos aos deputados.",

    "Requerimento de Inversão de Pauta":
        "Pedido para alterar a ordem em que as propostas serão analisadas ou votadas.",

    "Requerimento de Urgência (Art. 155 do RICD)":
        "Pedido para acelerar a tramitação de uma proposta, permitindo que ela seja analisada com prioridade.",

    "Requerimento de Moção":
        "Pedido para que a Câmara manifeste oficialmente uma posição sobre determinado assunto.",

    "Requerimento de Constituição de Comissão Externa":
        "Pedido para criar um grupo de deputados que acompanhe ou investigue determinado assunto fora da Câmara.",

    "Requerimento de Convocação de Autoridade":
        "Pedido para que uma autoridade compareça à Câmara e preste esclarecimentos aos deputados.",

    "Requerimento de Inclusão de Matéria na Ordem do Dia":
        "Pedido para incluir uma proposta na pauta de análise ou votação.",

    "Requerimento de Instituição de CPI":
        "Pedido para criar uma Comissão Parlamentar de Inquérito (CPI), que investiga determinado fato.",

    "Requerimento de Retirada de Proposição de Iniciativa Individual":
        "Pedido para retirar uma proposta apresentada por um deputado.",

    "Requerimento de Retirada de Proposição de Iniciativa Coletiva":
        "Pedido para retirar uma proposta apresentada em conjunto por vários autores.",

    "Requerimento de Apensação":
        "Pedido para juntar propostas que tratam de assuntos semelhantes ou relacionados, permitindo que tramitem em conjunto.",

    "Requerimento de Desapensação":
        "Pedido para separar propostas que estavam tramitando em conjunto.",

    "Proposta de Fiscalização e Controle":
        "Proposta para fiscalizar e acompanhar ações, programas e gastos do poder público.",

    "Requerimento de Convocação de Ministro de Estado na Comissão (art. 50, CF)":
        "Pedido para que um ministro compareça a uma comissão da Câmara e preste esclarecimentos.",

    "Requerimento de Requisição de Informação e Documentação em CPI (art. 58, §3º, CF)":
        "Pedido para que uma CPI obtenha informações e documentos necessários à investigação.",

    "Requerimento para realização ou participação em Seminário, Visita Técnica ou outro Evento":
        "Pedido para realizar ou participar de um evento relacionado a determinado assunto.",

    "Requerimento para envio de ofício solicitando informações":
        "Pedido para enviar um documento oficial a uma autoridade ou órgão público solicitando informações.",

    "Requerimento de Convocação em CPI (art. 58, §3º, CF)":
        "Pedido para convocar uma pessoa a prestar esclarecimentos durante uma investigação parlamentar.",

    "Requerimento de Redistribuição":
        "Pedido para encaminhar uma proposta para análise de outra comissão da Câmara.",

    "Requerimento de Inclusão de Matéria na Ordem do Dia para Apreciação Imediata":
        "Pedido para incluir uma proposta na pauta para que seja analisada imediatamente.",

    "Requerimento de Inclusão de Matéria na Ordem do Dia para Apreciação Imediata na Comissão":
        "Pedido para que uma proposta seja incluída imediatamente na pauta de uma comissão.",

    "Requerimento de Encerramento de Discussão em Comissão":
        "Pedido para encerrar o debate sobre uma proposta em uma comissão.",

    "Requerimento de Prejudicialidade":
        "Pedido para reconhecer que uma proposta perdeu a necessidade de análise, por exemplo, porque o assunto já foi resolvido.",

    "Requerimento de Inclusão ou Retirada de Assinatura em Proposição de Iniciativa Individual":
        "Pedido para incluir ou retirar a assinatura de um deputado em uma proposta.",

    "Requerimento de Inclusão ou Retirada de Assinatura em Proposição de Iniciativa Coletiva":
        "Pedido para incluir ou retirar a assinatura de um parlamentar em uma proposta apresentada em conjunto.",

    "Requerimento de Voto de regozijo ou louvor":
        "Pedido para registrar oficialmente uma manifestação de reconhecimento ou elogio.",

    "Requerimento de Voto de pesar":
        "Pedido para que a Câmara manifeste solidariedade pela morte de uma pessoa.",

    "Requerimento de Transformação de Sessão Plenária em Comissão Geral":
        "Pedido para transformar uma sessão do Plenário em um debate sobre assunto relevante, com participação de convidados.",

    "Requerimento de Quebra de Interstício para Inclusão de Matéria na Ordem do Dia":
        "Pedido para dispensar um prazo regimental e permitir que uma proposta seja incluída na pauta antes do tempo previsto.",

    "Requerimento de Retirada de Tramitação de RPD e DTQs":
        "Pedido para retirar da tramitação pedidos de retirada de pauta e solicitações para votar separadamente partes de uma proposta.",

        "Requerimento de Registro de Frente Parlamentar na Câmara dos Deputados":
    "Pedido para registrar oficialmente uma frente parlamentar na Câmara dos Deputados. Essas frentes reúnem parlamentares interessados em defender ou discutir um tema específico.",
};

return explicacoes[nome?.trim()] ||
    "Tipo de proposição registrado na Câmara dos Deputados. Consulte os detalhes na fonte oficial para saber mais sobre seu conteúdo.";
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

// Exibir sigla nas fatias maiores
if (percentual >= 8) {
    const angulo = (
        (deslocamento + comprimento / 2) /
        circunferencia
    ) * 2 * Math.PI - Math.PI / 2;

    const raioTexto = 78;
    const x = 110 + raioTexto * Math.cos(angulo);
    const y = 110 + raioTexto * Math.sin(angulo);

    const sigla = document.createElementNS(
        svgNS,
        "text"
    );

    sigla.setAttribute("x", x);
    sigla.setAttribute("y", y);
    sigla.setAttribute("fill", "#ffffff");
    sigla.setAttribute("font-size", "9");
    sigla.setAttribute("font-weight", "bold");
    sigla.setAttribute("text-anchor", "middle");
    sigla.setAttribute("dominant-baseline", "middle");
    sigla.textContent = item.sigla;

    grafico.appendChild(sigla);
}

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

// A partir daqui começa a montagem da lista de proposições.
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
    const explicacao = document.getElementById("explicacao-votacoes");

    explicacao.innerHTML = `
    <p>Buscando registros de votação na Câmara dos Deputados...</p>
    <div class="barra-carregamento"></div>
`;

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/votacoes`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as votações.");
        }

        const resultado = await resposta.json();

        renderizarPanoramaVotacoes(resultado.dados || []);

        const dataConsulta = new Date(resultado.consultadoEm);

        explicacao.textContent =
            "Período considerado: 2019 a 2026. " +
            `${resultado.totalDeVotos} registros individuais encontrados. ` +
            `Fonte: ${resultado.fonte}. ` +
            `Última consulta: ${dataConsulta.toLocaleString("pt-BR")}. ` +
            "\nNem todas as votações registram individualmente o voto de cada parlamentar. Por isso, a ausência de um registro não significa necessariamente que o parlamentar esteve ausente ou deixou de votar.";
            
    } catch (erro) {
        console.error(erro);

        explicacao.textContent =
            "Não foi possível carregar o panorama das votações. Tente novamente.";
    }

    finally {
    const acoesVotacoes = document.querySelector(
        "#indicadores-votacoes .acoes-votacoes"
    );

    if (acoesVotacoes) {
        acoesVotacoes.style.display = "flex";
        }
    }
}


function renderizarPanoramaVotacoes(votacoes) {
    const indicadores = document.getElementById("indicadores-votacoes");

    const normalizar = valor =>
        (valor || "").trim().toLowerCase();

    const contar = valor =>
        votacoes.filter(v => normalizar(v.voto) === normalizar(valor)).length;

    const total = votacoes.length;
    const sim = contar("Sim");
    const nao = contar("Não");
    const abstencao = contar("Abstenção");
    const obstrucao = contar("Obstrução");
    const artigo17 = contar("Artigo 17");
    const semInformacao = votacoes.filter(
        v => !normalizar(v.voto)
    ).length;

    const dados = [
        {
            titulo: "Total de registros",
            quantidade: total,
            descricao: "Votos individuais encontrados nos arquivos consultados."
        },
        {
            titulo: "A favor (Sim)",
            quantidade: sim,
            descricao: "Registros em que o deputado votou a favor da matéria."
        },
        {
            titulo: "Contra (Não)",
            quantidade: nao,
            descricao: "Registros em que o deputado votou contra a matéria."
        },
        {
            titulo: "Abstenções",
            quantidade: abstencao,
            descricao: "O deputado registrou abstenção, sem votar a favor ou contra."
        },
        {
            titulo: "Obstruções",
            quantidade: obstrucao,
            descricao: "É uma estratégia usada por parlamentares para tentar impedir ou adiar uma votação. Uma das formas é evitar que haja deputados suficientes presentes para que a votação aconteça."
        },
        {
            titulo: "Presidindo a sessão - Artigo 17",
            quantidade: artigo17,
            descricao: "Registros em que o deputado era o presidente da sessão de votação da Câmara. Nessa função, ele conduz os trabalhos e, em regra, não vota nas decisões, salvo exceções previstas no Regimento Interno."
        },
        {
            titulo: "Sem informação",
            quantidade: semInformacao,
            descricao: "Registros em que o campo de voto está vazio."
        }
    ];

    const botaoVotacoes = indicadores.querySelector(".acoes-votacoes");
    indicadores.innerHTML = "";

    dados.forEach(item => {
        const cartao = document.createElement("article");
        cartao.className = "indicador-votacao";

        const titulo = document.createElement("h4");
        titulo.textContent = item.titulo;

        const numero = document.createElement("strong");
        numero.textContent = item.quantidade.toLocaleString("pt-BR");

        const descricao = document.createElement("p");
        descricao.textContent = item.descricao;

        cartao.appendChild(titulo);
        cartao.appendChild(numero);
        cartao.appendChild(descricao);

        indicadores.appendChild(cartao);
    });

    indicadores.appendChild(botaoVotacoes);

    document.getElementById("explicacao-votacoes").innerHTML =
    "Período considerado: 2019 a 2026. " +
    "Os indicadores representam os registros individuais encontrados nos arquivos anuais da Câmara dos Deputados." +
    "<br><br>" +
    "Nem todas as votações registram individualmente o voto de cada parlamentar.";
}


function exibirVotacoes(votacoes) {

        renderizarPanoramaVotacoes(votacoes || []);

    if (!votacoes || votacoes.length === 0) {
        listaVotacoes.innerHTML = "";
        mensagemVotacoes.textContent =
            "Nenhum registro individual de voto foi encontrado para este parlamentar.";
        return;
    }

    const votosRecentes = votacoes.slice(0, 5);

    async function renderizarPagina() {
        listaVotacoes.innerHTML = "";

        const votosDaPagina = votosRecentes;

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
       
    }

    mensagemVotacoes.textContent =
        `${votacoes.length} registros individuais encontrados.`;

    renderizarPagina();
}




async function carregarDespesas() {
    const mensagem = document.getElementById("mensagem-despesas");
    const resumo = document.getElementById("resumo-despesas");
    const ranking = document.getElementById("ranking-despesas");
    const lista = document.getElementById("lista-despesas");

    mensagem.textContent =
        "Consultando despesas na Câmara dos Deputados...";

    resumo.innerHTML = "";
    ranking.innerHTML = "";
    lista.innerHTML = "";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/despesas`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as despesas.");
        }

        const resultado = await resposta.json();
        const despesas = resultado.dados || [];

        const formatarMoeda = valor =>
            Number(valor || 0).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            });

        // Período dos documentos
        const periodos = despesas
            .filter(d => d.ano > 0 && d.mes >= 1 && d.mes <= 12)
            .map(d => d.ano * 100 + d.mes)
            .sort((a, b) => a - b);

        const formatarPeriodo = valor =>
            `${String(valor % 100).padStart(2, "0")}/${Math.floor(valor / 100)}`;

        const periodo = periodos.length
            ? `${formatarPeriodo(periodos[0])} a ${formatarPeriodo(periodos[periodos.length - 1])}`
            : "Não disponível";

        // Indicadores gerais
        const indicadores = [
            {
                titulo: "Documentos encontrados",
                valor: despesas.length.toLocaleString("pt-BR")
            },
            {
                titulo: "Valor total dos documentos",
                valor: formatarMoeda(resultado.totalDocumentos)
            },
            {
                titulo: "Total de glosas*",
                valor: formatarMoeda(resultado.totalGlosas)
            },
            {
                titulo: "Período dos registros encontrados",
                valor: periodo
            }
        ];

        indicadores.forEach(item => {
            const cartao = document.createElement("article");
            cartao.className = "indicador-despesa";

            const titulo = document.createElement("h4");
            titulo.textContent = item.titulo;

            const valor = document.createElement("strong");
            valor.textContent = item.valor;

            cartao.appendChild(titulo);
            cartao.appendChild(valor);
            resumo.appendChild(cartao);
        });

        // Horário da consulta
        const dataConsulta = new Date(resultado.consultadoEm);
        const consulta = document.createElement("p");

        consulta.textContent = !Number.isNaN(dataConsulta.getTime())
            ? `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. Esse horário indica quando o Lupa Cidadã consultou os documentos, não a data de atualização de cada registro.`
            : "Horário da consulta indisponível.";

        resumo.appendChild(consulta);

        // Explicação sobre glosas
        const explicacao = document.createElement("p");
        explicacao.textContent =
            "*Glosa é um valor de despesa questionado ou não reconhecido para reembolso. Esse registro, isoladamente, não comprova irregularidade.";

        resumo.appendChild(explicacao);

        // Agrupamento das despesas por categoria
        const categorias = {};

        despesas.forEach(despesa => {
            const nome = despesa.tipoDespesa?.trim() ||
                "Despesa não especificada";

            if (!categorias[nome]) {
                categorias[nome] = {
                    nome,
                    valor: 0,
                    quantidade: 0
                };
            }

            categorias[nome].valor += Number(despesa.valorDocumento || 0);
            categorias[nome].quantidade++;
        });

        const rankingCategorias = Object.values(categorias)
            .sort((a, b) => b.valor - a.valor);

        const totalGeral = rankingCategorias.reduce(
            (soma, categoria) => soma + categoria.valor,
            0
        );

        // Exibição das seis maiores categorias
        rankingCategorias.slice(0, 6).forEach(categoria => {
            const percentual = totalGeral > 0
                ? (categoria.valor / totalGeral) * 100
                : 0;

            const item = document.createElement("article");
            item.className = "item-ranking-despesa";

            const cabecalho = document.createElement("div");
            cabecalho.className = "cabecalho-ranking-despesa";

            const nome = document.createElement("strong");
            nome.textContent = categoria.nome;

            const valor = document.createElement("span");
            valor.textContent = formatarMoeda(categoria.valor);

            cabecalho.appendChild(nome);
            cabecalho.appendChild(valor);

            const barra = document.createElement("div");
            barra.className = "barra-ranking-despesa";

            const preenchimento = document.createElement("span");
            preenchimento.style.width = `${percentual}%`;

            barra.appendChild(preenchimento);

            const detalhe = document.createElement("p");
            detalhe.textContent =
                `${categoria.quantidade.toLocaleString("pt-BR")} documentos · ${percentual.toFixed(1).replace(".", ",")}% do valor total`;

            item.appendChild(cabecalho);
            item.appendChild(barra);
            item.appendChild(detalhe);

            ranking.appendChild(item);
        });

        mensagem.textContent =
            `${resultado.totalDeDespesas} documentos encontrados. Fonte: ${resultado.fonte}.`;

        exibirDespesas(despesas);

    } catch (erro) {
        console.error("Erro ao carregar despesas:", erro);

        resumo.innerHTML = "";
        ranking.innerHTML = "";
        lista.innerHTML = "";

        mensagem.textContent =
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

async function carregarParticipacao() {
    const indicadoresOrgaos = document.getElementById("indicadores-orgaos");
    const indicadoresFrentes = document.getElementById("indicadores-frentes");

    if (!indicadoresOrgaos || !indicadoresFrentes) return;

    indicadoresOrgaos.textContent = "Carregando informações...";
    indicadoresFrentes.textContent = "Carregando informações...";

    try {
        const [respostaOrgaos, respostaFrentes] = await Promise.all([
            fetch(`${API_URL}/api/deputados/${deputadoId}/orgaos`),
            fetch(`${API_URL}/api/deputados/${deputadoId}/frentes`)
        ]);

        if (!respostaOrgaos.ok || !respostaFrentes.ok) {
            throw new Error("Não foi possível consultar os dados de participação.");
        }

        const [resultadoOrgaos, resultadoFrentes] = await Promise.all([
            respostaOrgaos.json(),
            respostaFrentes.json()
        ]);

        const horarioConsulta =
    resultadoOrgaos.consultadoEm ||
    resultadoFrentes.consultadoEm;

const dataConsulta = horarioConsulta
    ? new Date(horarioConsulta).toLocaleString("pt-BR")
    : "Não informado";

document.querySelector(".observacao-participacao").innerHTML =
    "Os dados apresentam os órgãos e as frentes parlamentares " +
    "registrados na consulta à Câmara dos Deputados. As frentes " +
    "podem ter sido criadas em diferentes legislaturas." +
    "<br><br>" +
    `Fonte: Câmara dos Deputados. Última consulta: ${dataConsulta}.`;

        // Considera somente vínculos de órgãos vigentes.
        const hoje = new Date();
        const dataHoje = [
            hoje.getFullYear(),
            String(hoje.getMonth() + 1).padStart(2, "0"),
            String(hoje.getDate()).padStart(2, "0")
        ].join("-");

        const orgaosAtuais = (resultadoOrgaos.dados || []).filter(orgao => {
            const inicioValido =
                !orgao.dataInicio || orgao.dataInicio.slice(0, 10) <= dataHoje;

            const fimValido =
                !orgao.dataFim || orgao.dataFim.slice(0, 10) >= dataHoje;

            return inicioValido && fimValido;
        });

        const totalOrgaos = new Set(
            orgaosAtuais.map(orgao => orgao.idOrgao)
        ).size;

        const contarFuncao = funcao =>
            orgaosAtuais.filter(orgao =>
                (orgao.titulo || "").trim().toLowerCase() ===
                funcao.toLowerCase()
            ).length;

        const titulares = contarFuncao("Titular");
        const suplentes = contarFuncao("Suplente");
        const coordenadores = contarFuncao("Coordenador");

        
const totalFuncoes = titulares + suplentes + coordenadores;

const funcoes = [
    { nome: "Titulares", quantidade: titulares },
    { nome: "Suplentes", quantidade: suplentes },
    { nome: "Coordenadores", quantidade: coordenadores }
];


indicadoresOrgaos.innerHTML = `
    <div class="resumo-orgaos">
        <div class="total-orgaos">
            <strong>${totalOrgaos}</strong>
            <span>órgãos distintos</span>
        </div>

        <div class="distribuicao-funcoes">
            <h4>Funções registradas</h4>

            <div class="funcoes-orgaos">
                <div class="funcao-orgao">
                    <strong>${titulares}</strong>
                    <span>Titular</span>
                </div>

                <div class="funcao-orgao">
                    <strong>${suplentes}</strong>
                    <span>Suplente</span>
                </div>

                <div class="funcao-orgao">
                    <strong>${coordenadores}</strong>
                    <span>Coordenador</span>
                </div>
            </div>
            <p class="explicacao-funcoes">
            <strong>Titular:</strong> membro efetivo do órgão.
            <br>
            <strong>Suplente:</strong> substitui o titular em suas ausências ou impedimentos.
            <br>
            <strong>Coordenador:</strong> responsável por coordenar os trabalhos do órgão.
            </p>
        </div>
    </div>
`;



        // Considera todas as frentes parlamentares retornadas pela Câmara.
        const todasAsFrentes = resultadoFrentes.dados || [];

        console.table(
    todasAsFrentes.map(frente => ({
        id: frente.id,
        titulo: frente.titulo
    }))
);

        const totalFrentes = new Set(
         todasAsFrentes.map(frente => frente.id)
        ).size;

        const frentesSelecionadas = [...todasAsFrentes]
    .sort(() => Math.random() - 0.5)
    .slice(0, 6);

indicadoresFrentes.innerHTML = `
    <div class="resumo-frentes">
        <div class="total-frentes">
            <strong>${totalFrentes}</strong>
<span class="texto-total-frentes">
    frentes parlamentares com participação registrada
</span>
        </div>

        <div class="lista-frentes">
            <h4>Algumas frentes das quais participa</h4>

            <ul>
                ${frentesSelecionadas.map(frente => `
                    <li>${frente.titulo}</li>
                `).join("")}
            </ul>

            <p class="nota-frentes">
             As frentes apresentadas foram selecionadas por sorteio entre aquelas em que o deputado tem participação registrada.
            </p>
        </div>
    </div>
`;

    } catch (erro) {
        console.error("Erro ao carregar participação:", erro);

        indicadoresOrgaos.textContent =
            "Não foi possível carregar os dados dos órgãos.";

        indicadoresFrentes.textContent =
            "Não foi possível carregar os dados das frentes parlamentares.";
    }
}

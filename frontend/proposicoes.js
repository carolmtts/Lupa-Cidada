const API_URL = "http://localhost:5084";

const parametros = new URLSearchParams(window.location.search);
const deputadoId = parametros.get("id");

const linkVoltarPerfil = document.getElementById(
    "voltar-perfil-proposicoes"
);

if (linkVoltarPerfil && deputadoId) {
    linkVoltarPerfil.href = `deputado.html?id=${deputadoId}`;
}

const voltarPerfil = document.getElementById(
    "voltar-perfil-deputado"
);

if (voltarPerfil && deputadoId) {
    voltarPerfil.href = `deputado.html?id=${deputadoId}`;
}

const mensagemProposicoes = document.getElementById(
    "mensagem-proposicoes"
);

const listaProposicoes = document.getElementById(
    "lista-proposicoes"
);

const itensPorPagina = 10;

let tiposProposicao = [];

async function carregarTiposProposicao() {
    const filtro = document.getElementById(
        "filtro-tipo-proposicao"
    );

    try {
        const resposta = await fetch(
            `${API_URL}/api/proposicoes/tipos`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os tipos.");
        }

        const resultado = await resposta.json();

        tiposProposicao = resultado;

        resultado.forEach(tipo => {
            const opcao = document.createElement("option");
            opcao.value = tipo.sigla;
            opcao.textContent = tipo.nome;
            opcao.dataset.descricao = tipo.descricao || "";
            filtro.appendChild(opcao);
        });

    } catch (erro) {
        console.error(erro);
    }
}

async function carregarTemasProposicao() {
    const filtro = document.getElementById(
        "filtro-tema-proposicao"
    );

    try {
        const resposta = await fetch(
            `${API_URL}/api/proposicoes/temas`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os temas.");
        }

        const temas = await resposta.json();

        temas.forEach(tema => {
            const opcao = document.createElement("option");
            opcao.value = tema.cod;
            opcao.textContent = tema.nome;
            filtro.appendChild(opcao);
        });

    } catch (erro) {
        console.error("Erro ao carregar temas:", erro);
    }
}




async function carregarTemasDasProposicoes(proposicoes) {
    const anos = [...new Set(
        proposicoes
            .map(proposicao => proposicao.ano)
            .filter(Boolean)
    )];

    const temasPorUri = new Map();

    for (const ano of anos) {
        const resposta = await fetch(
            `${API_URL}/api/proposicoes/classificacoes/${ano}`
        );

        if (!resposta.ok) {
            throw new Error(`Erro ao buscar classificações de ${ano}.`);
        }

        const classificacoes = await resposta.json();

        classificacoes.forEach(item => {
            if (!temasPorUri.has(item.uriProposicao)) {
                temasPorUri.set(item.uriProposicao, []);
            }

            const temas = temasPorUri.get(item.uriProposicao);

            if (!temas.includes(item.tema)) {
                temas.push(item.tema);
            }
        });
    }

    return proposicoes.map(proposicao => ({
        ...proposicao,
        temas: temasPorUri.get(proposicao.uri) || []
    }));
}




async function carregarProposicoes(codTema = null) {
    if (!deputadoId) {
        mensagemProposicoes.textContent =
            "Não foi informado o código do deputado.";
        return;
    }

    mensagemProposicoes.textContent =
        "Buscando proposições na Câmara dos Deputados...";

    try {
       const enderecoConsulta = new URL(
    `${API_URL}/api/deputados/${deputadoId}/proposicoes`
);

if (codTema) {
    enderecoConsulta.searchParams.set("codTema", codTema);
}

const resposta = await fetch(enderecoConsulta);

console.log("URL consultada:", enderecoConsulta.toString());

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as proposições.");
        }

        const resultado = await resposta.json();

        console.log("Total retornado pelo backend:", resultado.totalNestaConsulta);

        mensagemProposicoes.textContent =
            `${resultado.totalNestaConsulta} proposições encontradas. Fonte: ${resultado.fonte}.`;

        const proposicoesOrdenadas = [...resultado.dados].sort((a, b) => {
    return new Date(b.dataApresentacao || 0) -
           new Date(a.dataApresentacao || 0);
});

renderizarProposicoes(proposicoesOrdenadas);

    } catch (erro) {
        console.error(erro);

        mensagemProposicoes.textContent =
            "Não foi possível carregar as proposições. Tente novamente.";
    }

}


async function carregarTemasDoCartao(proposicao, cartao) {
    try {
        const resposta = await fetch(
            `${API_URL}/api/proposicoes/${proposicao.id}/temas`
        );

        if (!resposta.ok) return;

        const resultado = await resposta.json();

        const nomesTemas = resultado
            .map(item => item.descricao || item.tema)
            .filter(Boolean);

        if (nomesTemas.length === 0) {
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta-tema etiqueta-nao-classificada";
    etiqueta.textContent = "Não classificada pela Câmara";

    const container = document.createElement("div");
    container.className = "proposicao-temas";
    container.appendChild(etiqueta);

    cartao.appendChild(container);
    return;
}

        const container = document.createElement("div");
        container.className = "proposicao-temas";

        nomesTemas.forEach(nome => {
            const etiqueta = document.createElement("span");
            etiqueta.className = "etiqueta-tema";
            etiqueta.textContent = nome;
            container.appendChild(etiqueta);
        });

        cartao.appendChild(container);

    } catch (erro) {
        console.error(
            `Erro ao carregar temas da proposição ${proposicao.id}:`,
            erro
        );
    }
}


function renderizarProposicoes(proposicoes) {
    let paginaAtual = 1;

    let proposicoesFiltradas = [...proposicoes];

const filtroTipo = document.getElementById(
    "filtro-tipo-proposicao"
);

const filtroAno = document.getElementById(
    "filtro-ano-proposicao"
);

const filtroTema = document.getElementById(
    "filtro-tema-proposicao"
);


const criterioFiltro = document.getElementById(
    "criterio-filtro-proposicao"
);

const campoFiltroTipo = document.getElementById("campo-filtro-tipo");
const campoFiltroAno = document.getElementById("campo-filtro-ano");
const campoFiltroTema = document.getElementById("campo-filtro-tema");

if (criterioFiltro) {
    criterioFiltro.onchange = () => {
        campoFiltroTipo.hidden = criterioFiltro.value !== "tipo";
        campoFiltroAno.hidden = criterioFiltro.value !== "ano";
        campoFiltroTema.hidden = criterioFiltro.value !== "tema";

        filtroTipo.value = "";
        filtroAno.value = "";
        filtroTema.value = "";

        if (explicacaoTipo) {
            explicacaoTipo.hidden = true;
        }

        carregarProposicoes();
    };
}

const explicacaoTipo = document.getElementById(
    "explicacao-tipo-proposicao"
);

function aplicarFiltros() {
    const tipoSelecionado = filtroTipo?.value || "";
    const anoSelecionado = filtroAno?.value || "";
    const temaSelecionado = filtroTema?.value || "";

    proposicoesFiltradas = proposicoes.filter(proposicao => {
        if (tipoSelecionado) {
            return proposicao.siglaTipo === tipoSelecionado;
        }

        if (anoSelecionado) {
            return String(proposicao.ano) === anoSelecionado;
        }

        return true;
    });

    paginaAtual = 1;

    mensagemProposicoes.textContent =
        `${proposicoesFiltradas.length} registros de proposições encontrados.`;

    renderizarPagina();
}

if (filtroTema) {
    filtroTema.onchange = () => {
        filtroTipo.value = "";
        filtroAno.value = "";

        carregarProposicoes(filtroTema.value || null);
    };
}

if (filtroTipo) {
    filtroTipo.onchange = () => {
        const tipoSelecionado = filtroTipo.value;

        if (tipoSelecionado && explicacaoTipo) {
            const opcaoSelecionada =
                filtroTipo.options[filtroTipo.selectedIndex];

            const descricao = explicarTipoProposicao(
                opcaoSelecionada.textContent
            );

            explicacaoTipo.textContent =
                `${opcaoSelecionada.textContent}: ${descricao}`;

            explicacaoTipo.hidden = false;
        } else if (explicacaoTipo) {
            explicacaoTipo.hidden = true;
        }

        filtroAno.value = "";
filtroTema.value = "";

carregarProposicoes();
    };
}

if (filtroAno) {
    filtroAno.onchange = () => {
    filtroTipo.value = "";
    filtroTema.value = "";

    carregarProposicoes();
};
}

    if (!proposicoes || proposicoes.length === 0) {
        listaProposicoes.innerHTML = "";
        mensagemProposicoes.textContent =
            "A consulta não retornou proposições para este parlamentar.";
        return;
    }

  if (filtroAno) {
    const anoSelecionado = filtroAno.value;

    filtroAno.innerHTML = '<option value="">Todos os anos</option>';

    const anos = [...new Set(
        proposicoes
            .map(proposicao => proposicao.ano)
            .filter(Boolean)
    )].sort((a, b) => Number(b) - Number(a));

    anos.forEach(ano => {
        const opcao = document.createElement("option");
        opcao.value = ano;
        opcao.textContent = ano;
        filtroAno.appendChild(opcao);
    });

    if (anos.some(ano => String(ano) === anoSelecionado)) {
        filtroAno.value = anoSelecionado;
    }
}

    function renderizarPagina() {
        listaProposicoes.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const proposicoesDaPagina =
    proposicoesFiltradas.slice(inicio, fim);

        proposicoesDaPagina.forEach(proposicao => {
            const cartao = document.createElement("article");
            cartao.className = "card card-proposicao";

            const identificacao = document.createElement("div");
            identificacao.className = "proposicao-identificacao";

            const tipo = document.createElement("span");
tipo.className = "proposicao-tipo";

const tipoEncontrado = tiposProposicao.find(
    item => item.sigla === proposicao.siglaTipo
);

tipo.textContent =
    tipoEncontrado?.nome || proposicao.siglaTipo || "Proposição";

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
    ementa
);

if (proposicao.temas?.length > 0) {
    cartao.appendChild(temas);
}

cartao.append(data, link);

            listaProposicoes.appendChild(cartao);

            carregarTemasDoCartao(proposicao, cartao);
        });

        const totalPaginas =
    Math.ceil(proposicoesFiltradas.length / itensPorPagina);

        const paginacao = document.createElement("div");
        paginacao.className = "proposicoes-paginacao";

        const informacao = document.createElement("p");
        informacao.className = "proposicoes-contagem";
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ${proposicoesFiltradas.length} registros encontrados.`;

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
    `${proposicoesFiltradas.length} registros de proposições encontrados.`;

    aplicarFiltros();
}



async function carregarNomeDeputado() {
    const elemento = document.getElementById(
        "nome-deputado-proposicoes"
    );

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar o parlamentar.");
        }

        const resultado = await resposta.json();

        const deputado = resultado.dados;

elemento.textContent =
    `${deputado.nome} — ${deputado.partido || "Partido não informado"} / ${deputado.estado || "Estado não informado"}`
    } catch (erro) {
        console.error(erro);
        elemento.textContent = "Não foi possível identificar o parlamentar.";
    }
}

carregarNomeDeputado();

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


carregarTiposProposicao();
carregarProposicoes();
carregarTemasProposicao();
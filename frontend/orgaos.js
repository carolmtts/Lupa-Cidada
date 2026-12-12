const API_URL = "http://localhost:5084";

const parametros = new URLSearchParams(window.location.search);
const deputadoId = parametros.get("id");

const linkVoltarPerfil = document.getElementById(
    "voltar-perfil-orgaos"
);

if (linkVoltarPerfil && deputadoId) {
    linkVoltarPerfil.href = `deputado.html?id=${deputadoId}`;
}

const mensagemOrgaos = document.getElementById("mensagem-orgaos");
const listaOrgaos = document.getElementById("lista-orgaos");
const filtroSituacao = document.getElementById("filtro-situacao-orgao");
const filtroFuncao = document.getElementById("filtro-funcao-orgao");
const ordenacao = document.getElementById("ordenacao-orgaos");

const itensPorPagina = 10;

let todosOsOrgaos = [];
let paginaAtual = 1;

function dataHojeIso() {
    const hoje = new Date();

    return [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, "0"),
        String(hoje.getDate()).padStart(2, "0")
    ].join("-");
}

function orgaoEstaAtivo(orgao, hojeIso) {
    const inicioValido =
        !orgao.dataInicio || orgao.dataInicio.slice(0, 10) <= hojeIso;

    const fimValido =
        !orgao.dataFim || orgao.dataFim.slice(0, 10) >= hojeIso;

    return inicioValido && fimValido;
}

function formatarData(dataIso) {
    if (!dataIso) return null;

    const partes = dataIso.substring(0, 10).split("-");

    if (partes.length !== 3) return null;

    const data = new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        Number(partes[2])
    );

    if (Number.isNaN(data.getTime())) return null;

    return data.toLocaleDateString("pt-BR");
}

async function carregarOrgaos() {
    if (!deputadoId) {
        mensagemOrgaos.textContent =
            "Não foi informado o código do deputado.";
        return;
    }

    mensagemOrgaos.textContent =
        "Buscando órgãos na Câmara dos Deputados...";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/orgaos`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os órgãos.");
        }

        const resultado = await resposta.json();

        todosOsOrgaos = resultado.dados || [];

        if (todosOsOrgaos.length === 0) {
            listaOrgaos.innerHTML = "";
            mensagemOrgaos.textContent =
                "A consulta não retornou órgãos para este parlamentar.";
            return;
        }

        preencherFiltroFuncoes();
        aplicarFiltros();

    } catch (erro) {
        console.error(erro);

        mensagemOrgaos.textContent =
            "Não foi possível carregar os órgãos. Tente novamente.";
    }
}

function preencherFiltroFuncoes() {
    const funcoes = [...new Set(
        todosOsOrgaos
            .map(orgao => (orgao.titulo || "").trim())
            .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "pt-BR"));

    funcoes.forEach(funcao => {
        const opcao = document.createElement("option");
        opcao.value = funcao;
        opcao.textContent = funcao;
        filtroFuncao.appendChild(opcao);
    });
}

function aplicarFiltros() {
    const hojeIso = dataHojeIso();
    const situacao = filtroSituacao.value;
    const funcao = filtroFuncao.value;
    const criterio = ordenacao.value;

    let orgaosFiltrados = todosOsOrgaos.filter(orgao => {
        const ativo = orgaoEstaAtivo(orgao, hojeIso);

        if (situacao === "ativos" && !ativo) return false;
        if (situacao === "encerrados" && ativo) return false;

        if (funcao && (orgao.titulo || "").trim() !== funcao) {
            return false;
        }

        return true;
    });

    orgaosFiltrados.sort((a, b) => {
        if (criterio === "nome") {
            return (a.nomeOrgao || "").localeCompare(
                b.nomeOrgao || "",
                "pt-BR"
            );
        }

        return (b.dataInicio || "").localeCompare(a.dataInicio || "");
    });

    paginaAtual = 1;

    mensagemOrgaos.textContent =
        `${orgaosFiltrados.length} órgãos encontrados. ` +
        `Fonte: Câmara dos Deputados.`;

    renderizarOrgaos(orgaosFiltrados);
}

function renderizarOrgaos(orgaos) {
    listaOrgaos.innerHTML = "";

    if (orgaos.length === 0) {
        mensagemOrgaos.textContent =
            "Nenhum órgão encontrado com os filtros selecionados.";
        return;
    }

    function renderizarPagina() {
        listaOrgaos.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const orgaosDaPagina = orgaos.slice(inicio, fim);
        const hojeIso = dataHojeIso();

        orgaosDaPagina.forEach(orgao => {
            const cartao = document.createElement("article");
            cartao.className = "card";

            const sigla = (orgao.siglaOrgao || "").trim();

            const titulo = document.createElement("h3");
            titulo.textContent = sigla
                ? `${sigla} — ${orgao.nomeOrgao}`
                : (orgao.nomeOrgao || "Órgão não identificado");

            const funcao = document.createElement("p");
            funcao.textContent =
                `Função: ${(orgao.titulo || "Não informada").trim()}`;

            const ativo = orgaoEstaAtivo(orgao, hojeIso);

            const situacao = document.createElement("p");
            situacao.textContent = ativo
                ? "Situação: participação atual"
                : "Situação: participação encerrada";

            const dataInicio = formatarData(orgao.dataInicio);
            const dataFim = formatarData(orgao.dataFim);

            const periodo = document.createElement("p");

            if (dataInicio && dataFim) {
                periodo.textContent =
                    `Período: de ${dataInicio} a ${dataFim}`;
            } else if (dataInicio) {
                periodo.textContent =
                    `Período: a partir de ${dataInicio}` +
                    (ativo ? " (até o momento)" : "");
            } else {
                periodo.textContent =
                    "Período de participação não informado.";
            }

            cartao.append(titulo, funcao, situacao, periodo);

            listaOrgaos.appendChild(cartao);
        });

        const totalPaginas = Math.ceil(orgaos.length / itensPorPagina);

        const paginacao = document.createElement("div");
        paginacao.className = "paginacao-lista";

        const informacao = document.createElement("p");
        informacao.className = "paginacao-contagem";
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ` +
            `${orgaos.length} órgãos no total.`;

        const controles = document.createElement("div");
        controles.className = "paginacao-controles";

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

        listaOrgaos.appendChild(paginacao);
    }

    renderizarPagina();
}

filtroSituacao.addEventListener("change", aplicarFiltros);
filtroFuncao.addEventListener("change", aplicarFiltros);
ordenacao.addEventListener("change", aplicarFiltros);

async function carregarNomeDeputado() {
    const elemento = document.getElementById(
        "nome-deputado-orgaos"
    );

    if (!deputadoId) {
        elemento.textContent =
            "Não foi informado o código do deputado.";
        return;
    }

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
            `${deputado.nome} — ${deputado.partido || "Partido não informado"} / ${deputado.estado || "Estado não informado"}`;
    } catch (erro) {
        console.error(erro);
        elemento.textContent =
            "Não foi possível identificar o parlamentar.";
    }
}

carregarNomeDeputado();
carregarOrgaos();

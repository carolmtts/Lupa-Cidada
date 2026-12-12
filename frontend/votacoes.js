const API_URL = "http://localhost:5084";

const parametros = new URLSearchParams(window.location.search);
const deputadoId = parametros.get("id");

const linkVoltarPerfil = document.getElementById(
    "voltar-perfil-votacoes"
);

if (linkVoltarPerfil && deputadoId) {
    linkVoltarPerfil.href = `deputado.html?id=${deputadoId}`;
}

const mensagemVotacoes = document.getElementById("mensagem-votacoes");
const listaVotacoes = document.getElementById("lista-votacoes");
const filtroVoto = document.getElementById("filtro-voto");
const filtroAno = document.getElementById("filtro-ano-votacao");
const ordenacao = document.getElementById("ordenacao-votacoes");

const itensPorPagina = 10;

let todosOsVotos = [];
let paginaAtual = 1;

function normalizar(valor) {
    return (valor || "").trim().toLowerCase();
}

function rotuloDoVoto(voto) {
    const valor = (voto || "").trim();
    return valor || "Sem informação";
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

async function carregarVotacoes() {
    if (!deputadoId) {
        mensagemVotacoes.textContent =
            "Não foi informado o código do deputado.";
        return;
    }

    mensagemVotacoes.textContent =
        "Buscando votações na Câmara dos Deputados...";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/votacoes`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as votações.");
        }

        const resultado = await resposta.json();

        todosOsVotos = resultado.dados || [];

        if (todosOsVotos.length === 0) {
            listaVotacoes.innerHTML = "";
            mensagemVotacoes.textContent =
                "A consulta não retornou votos individuais para este parlamentar.";
            return;
        }

        preencherFiltros();
        aplicarFiltros();

    } catch (erro) {
        console.error(erro);

        mensagemVotacoes.textContent =
            "Não foi possível carregar as votações. Tente novamente.";
    }
}

function preencherFiltros() {
    const votos = [...new Set(
        todosOsVotos.map(registro => rotuloDoVoto(registro.voto))
    )].sort((a, b) => a.localeCompare(b, "pt-BR"));

    votos.forEach(voto => {
        const opcao = document.createElement("option");
        opcao.value = voto;
        opcao.textContent = voto;
        filtroVoto.appendChild(opcao);
    });

    const anos = [...new Set(
        todosOsVotos
            .map(registro =>
                registro.dataHoraVoto
                    ? registro.dataHoraVoto.substring(0, 4)
                    : null
            )
            .filter(Boolean)
    )].sort((a, b) => Number(b) - Number(a));

    anos.forEach(ano => {
        const opcao = document.createElement("option");
        opcao.value = ano;
        opcao.textContent = ano;
        filtroAno.appendChild(opcao);
    });
}

function aplicarFiltros() {
    const votoSelecionado = filtroVoto.value;
    const anoSelecionado = filtroAno.value;
    const criterio = ordenacao.value;

    let votosFiltrados = todosOsVotos.filter(registro => {
        if (
            votoSelecionado &&
            rotuloDoVoto(registro.voto) !== votoSelecionado
        ) {
            return false;
        }

        if (
            anoSelecionado &&
            (!registro.dataHoraVoto ||
                registro.dataHoraVoto.substring(0, 4) !== anoSelecionado)
        ) {
            return false;
        }

        return true;
    });

    votosFiltrados.sort((a, b) => {
        const dataA = a.dataHoraVoto || "";
        const dataB = b.dataHoraVoto || "";

        return criterio === "antigas"
            ? dataA.localeCompare(dataB)
            : dataB.localeCompare(dataA);
    });

    paginaAtual = 1;

    mensagemVotacoes.textContent =
        `${votosFiltrados.length} votos individuais encontrados. ` +
        `Fonte: Câmara dos Deputados.`;

    renderizarVotacoes(votosFiltrados);
}

function renderizarVotacoes(votos) {
    listaVotacoes.innerHTML = "";

    if (votos.length === 0) {
        mensagemVotacoes.textContent =
            "Nenhum voto encontrado com os filtros selecionados.";
        return;
    }

    function renderizarPagina() {
        listaVotacoes.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const votosDaPagina = votos.slice(inicio, fim);

        votosDaPagina.forEach(registro => {
            const cartao = document.createElement("article");
            cartao.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent =
                `Voto registrado: ${rotuloDoVoto(registro.voto)}`;

            const data = document.createElement("p");

            const dataFormatada = formatarData(registro.dataHoraVoto);

            data.textContent = dataFormatada
                ? `Data da votação: ${dataFormatada}`
                : "Data da votação não informada.";

            const assunto = document.createElement("p");
            assunto.textContent = "Carregando assunto da votação...";

            const resultadoVotacao = document.createElement("p");
            resultadoVotacao.textContent = "";

            cartao.append(titulo, data, assunto, resultadoVotacao);

            carregarDetalhesVotacao(registro, assunto, resultadoVotacao);

            const link = document.createElement("a");
            link.href =
                "https://www.camara.leg.br/internet/votacao/";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent =
                "Consultar votações no portal oficial da Câmara";

            cartao.appendChild(link);

            listaVotacoes.appendChild(cartao);
        });

        const totalPaginas = Math.ceil(votos.length / itensPorPagina);

        const paginacao = document.createElement("div");
        paginacao.className = "paginacao-lista";

        const informacao = document.createElement("p");
        informacao.className = "paginacao-contagem";
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ` +
            `${votos.length} votos no total.`;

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

        listaVotacoes.appendChild(paginacao);
    }

    renderizarPagina();
}

async function carregarDetalhesVotacao(registro, assunto, resultado) {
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

        assunto.textContent = descricaoMateria
            ? `O que estava sendo discutido: ${descricaoMateria}`
            : "Descrição da matéria não disponível na fonte.";

        resultado.textContent = descricaoResultado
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
}

filtroVoto.addEventListener("change", aplicarFiltros);
filtroAno.addEventListener("change", aplicarFiltros);
ordenacao.addEventListener("change", aplicarFiltros);

async function carregarNomeDeputado() {
    const elemento = document.getElementById(
        "nome-deputado-votacoes"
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
carregarVotacoes();

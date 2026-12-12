const API_URL = "http://localhost:5084";

const parametros = new URLSearchParams(window.location.search);
const deputadoId = parametros.get("id");

const linkVoltarPerfil = document.getElementById(
    "voltar-perfil-frentes"
);

if (linkVoltarPerfil && deputadoId) {
    linkVoltarPerfil.href = `deputado.html?id=${deputadoId}`;
}

const mensagemFrentes = document.getElementById("mensagem-frentes");
const listaFrentes = document.getElementById("lista-frentes");
const filtroLegislatura = document.getElementById(
    "filtro-legislatura-frente"
);
const ordenacao = document.getElementById("ordenacao-frentes");

const itensPorPagina = 10;

let todasAsFrentes = [];
let paginaAtual = 1;

async function carregarFrentes() {
    if (!deputadoId) {
        mensagemFrentes.textContent =
            "Não foi informado o código do deputado.";
        return;
    }

    mensagemFrentes.textContent =
        "Buscando frentes parlamentares na Câmara dos Deputados...";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/frentes`
        );

        if (!resposta.ok) {
            throw new Error(
                "Não foi possível consultar as frentes parlamentares."
            );
        }

        const resultado = await resposta.json();

        todasAsFrentes = resultado.dados || [];

        if (todasAsFrentes.length === 0) {
            listaFrentes.innerHTML = "";
            mensagemFrentes.textContent =
                "A consulta não retornou frentes parlamentares para este parlamentar.";
            return;
        }

        preencherFiltroLegislaturas();
        aplicarFiltros();

    } catch (erro) {
        console.error(erro);

        mensagemFrentes.textContent =
            "Não foi possível carregar as frentes parlamentares. Tente novamente.";
    }
}

function preencherFiltroLegislaturas() {
    const legislaturas = [...new Set(
        todasAsFrentes
            .map(frente => frente.idLegislatura)
            .filter(Boolean)
    )].sort((a, b) => Number(b) - Number(a));

    legislaturas.forEach(legislatura => {
        const opcao = document.createElement("option");
        opcao.value = legislatura;
        opcao.textContent = legislatura;
        filtroLegislatura.appendChild(opcao);
    });
}

function aplicarFiltros() {
    const legislatura = filtroLegislatura.value;
    const criterio = ordenacao.value;

    let frentesFiltradas = todasAsFrentes.filter(frente => {
        if (
            legislatura &&
            String(frente.idLegislatura) !== legislatura
        ) {
            return false;
        }

        return true;
    });

    frentesFiltradas.sort((a, b) => {
        if (criterio === "titulo") {
            return (a.titulo || "").localeCompare(
                b.titulo || "",
                "pt-BR"
            );
        }

        return Number(b.idLegislatura || 0) -
               Number(a.idLegislatura || 0);
    });

    paginaAtual = 1;

    mensagemFrentes.textContent =
        `${frentesFiltradas.length} frentes parlamentares encontradas. ` +
        `Fonte: Câmara dos Deputados.`;

    renderizarFrentes(frentesFiltradas);
}

function renderizarFrentes(frentes) {
    listaFrentes.innerHTML = "";

    if (frentes.length === 0) {
        mensagemFrentes.textContent =
            "Nenhuma frente encontrada com os filtros selecionados.";
        return;
    }

    function renderizarPagina() {
        listaFrentes.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const frentesDaPagina = frentes.slice(inicio, fim);

        frentesDaPagina.forEach(frente => {
            const cartao = document.createElement("article");
            cartao.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent =
                frente.titulo || "Frente não identificada";

            const legislatura = document.createElement("p");
            legislatura.textContent = frente.idLegislatura
                ? `Legislatura: ${frente.idLegislatura}`
                : "Legislatura não informada.";

            cartao.append(titulo, legislatura);

            listaFrentes.appendChild(cartao);
        });

        const totalPaginas = Math.ceil(frentes.length / itensPorPagina);

        const paginacao = document.createElement("div");
        paginacao.className = "paginacao-lista";

        const informacao = document.createElement("p");
        informacao.className = "paginacao-contagem";
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ` +
            `${frentes.length} frentes no total.`;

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

        listaFrentes.appendChild(paginacao);
    }

    renderizarPagina();
}

filtroLegislatura.addEventListener("change", aplicarFiltros);
ordenacao.addEventListener("change", aplicarFiltros);

async function carregarNomeDeputado() {
    const elemento = document.getElementById(
        "nome-deputado-frentes"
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
carregarFrentes();

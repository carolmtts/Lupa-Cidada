const API_URL = "http://localhost:5084";

const parametros = new URLSearchParams(window.location.search);
const deputadoId = parametros.get("id");

const linkVoltarPerfil = document.getElementById(
    "voltar-perfil-despesas"
);

if (linkVoltarPerfil && deputadoId) {
    linkVoltarPerfil.href = `deputado.html?id=${deputadoId}`;
}

const mensagemDespesas = document.getElementById("mensagem-despesas");
const resumoDespesas = document.getElementById("resumo-despesas");
const listaDespesas = document.getElementById("lista-despesas");
const filtroAno = document.getElementById("filtro-ano-despesa");
const filtroTipo = document.getElementById("filtro-tipo-despesa");

const itensPorPagina = 10;

let todasAsDespesas = [];
let paginaAtual = 1;

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

async function carregarDespesas() {
    if (!deputadoId) {
        mensagemDespesas.textContent =
            "Não foi informado o código do deputado.";
        return;
    }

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

        todasAsDespesas = resultado.dados || [];

        if (todasAsDespesas.length === 0) {
            mensagemDespesas.textContent =
                "A consulta não retornou documentos de despesa para este parlamentar.";
            return;
        }

        exibirResumo(resultado);
        preencherFiltros();
        aplicarFiltros();

    } catch (erro) {
        console.error(erro);

        mensagemDespesas.textContent =
            "Não foi possível carregar as despesas. Tente novamente.";
    }
}

function exibirResumo(resultado) {
    const despesas = todasAsDespesas;

    const periodos = despesas
        .filter(d => d.ano > 0 && d.mes >= 1 && d.mes <= 12)
        .map(d => d.ano * 100 + d.mes)
        .sort((a, b) => a - b);

    const formatarPeriodo = valor =>
        `${String(valor % 100).padStart(2, "0")}/${Math.floor(valor / 100)}`;

    const periodo = periodos.length
        ? `${formatarPeriodo(periodos[0])} a ${formatarPeriodo(periodos[periodos.length - 1])}`
        : "Não disponível";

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

        cartao.append(titulo, valor);

        resumoDespesas.appendChild(cartao);
    });

    const dataConsulta = new Date(resultado.consultadoEm);

    const consulta = document.createElement("p");
    consulta.textContent = !Number.isNaN(dataConsulta.getTime())
        ? `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. Esse horário indica quando o Lupa Cidadã consultou os documentos, não a data de atualização de cada registro. Fonte: ${resultado.fonte}.`
        : "Horário da consulta indisponível.";

    resumoDespesas.appendChild(consulta);
}

function preencherFiltros() {
    const anos = [...new Set(
        todasAsDespesas
            .map(despesa => despesa.ano)
            .filter(ano => ano > 0)
    )].sort((a, b) => Number(b) - Number(a));

    anos.forEach(ano => {
        const opcao = document.createElement("option");
        opcao.value = ano;
        opcao.textContent = ano;
        filtroAno.appendChild(opcao);
    });

    const tipos = [...new Set(
        todasAsDespesas
            .map(despesa => (despesa.tipoDespesa || "").trim())
            .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "pt-BR"));

    tipos.forEach(tipo => {
        const opcao = document.createElement("option");
        opcao.value = tipo;
        opcao.textContent = tipo;
        filtroTipo.appendChild(opcao);
    });
}

function aplicarFiltros() {
    const ano = filtroAno.value;
    const tipo = filtroTipo.value;

    let despesasFiltradas = todasAsDespesas.filter(despesa => {
        if (ano && String(despesa.ano) !== ano) return false;

        if (
            tipo &&
            (despesa.tipoDespesa || "").trim() !== tipo
        ) {
            return false;
        }

        return true;
    });

    despesasFiltradas.sort((a, b) => {
        const periodoA = Number(a.ano) * 100 + Number(a.mes);
        const periodoB = Number(b.ano) * 100 + Number(b.mes);

        return periodoB - periodoA;
    });

    paginaAtual = 1;

    mensagemDespesas.textContent =
        `${despesasFiltradas.length} documentos encontrados. ` +
        `Fonte: Câmara dos Deputados.`;

    renderizarDespesas(despesasFiltradas);
}

function renderizarDespesas(despesas) {
    listaDespesas.innerHTML = "";

    if (despesas.length === 0) {
        mensagemDespesas.textContent =
            "Nenhum documento encontrado com os filtros selecionados.";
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

            const referencia = document.createElement("p");
            referencia.textContent =
                `Mês de referência: ${String(despesa.mes).padStart(2, "0")}/${despesa.ano}`;

            const data = document.createElement("p");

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
                data.textContent =
                    "Data do documento não informada pela fonte.";
            }

            const fornecedor = document.createElement("p");
            fornecedor.textContent =
                `Fornecedor: ${despesa.nomeFornecedor || "Não informado"}`;

            const valor = document.createElement("p");
            valor.textContent =
                `Valor do documento: ${formatarMoeda(despesa.valorDocumento)}`;

            const glosa = document.createElement("p");
            glosa.textContent =
                `Glosa registrada: ${formatarMoeda(despesa.valorGlosa)}`;

            cartao.append(
                titulo,
                data,
                referencia,
                fornecedor,
                valor,
                glosa
            );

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

        const totalPaginas = Math.ceil(despesas.length / itensPorPagina);

        const paginacao = document.createElement("div");
        paginacao.className = "paginacao-lista";

        const informacao = document.createElement("p");
        informacao.className = "paginacao-contagem";
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ` +
            `${despesas.length} documentos no total.`;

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

        listaDespesas.appendChild(paginacao);
    }

    renderizarPagina();
}

filtroAno.addEventListener("change", aplicarFiltros);
filtroTipo.addEventListener("change", aplicarFiltros);

async function carregarNomeDeputado() {
    const elemento = document.getElementById(
        "nome-deputado-despesas"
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
carregarDespesas();

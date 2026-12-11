
const API_URL = "http://localhost:5084";

const seletorEstado = document.getElementById("estado");
const botaoBuscar = document.getElementById("buscar-deputados");
const listaDeputados = document.getElementById("lista-deputados");
const mensagemDeputados = document.getElementById("mensagem-deputados");

const totalDeputados = document.getElementById("total-deputados");
const campoBuscaNome = document.getElementById("busca-nome");
const botaoBuscarNome = document.getElementById("buscar-por-nome");
const botaoVerTodos = document.getElementById("ver-todos-deputados");

const fonteDados = document.getElementById("fonte-dados");
const consultaRealizada = document.getElementById("consulta-realizada");
const indicadorCarregamento = document.getElementById("indicador-carregamento");

// Lista completa armazenada durante o uso da página.
let deputadosDisponiveis = null;

// Mantém a integração com o mapa.
botaoBuscar.addEventListener("click", buscarDeputados);

// Eventos da busca por nome.
botaoBuscarNome.addEventListener("click", buscarPorNome);

campoBuscaNome.addEventListener("keydown", evento => {
    if (evento.key === "Enter") {
        buscarPorNome();
    }
});

// Evento para mostrar todos.
botaoVerTodos.addEventListener("click", verTodosDeputados);

// Carrega o total assim que a página é aberta.
carregarTodosDeputados();


async function carregarTodosDeputados() {

    indicadorCarregamento.hidden = false;

    try {
        const resposta = await fetch(`${API_URL}/api/deputados`);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os deputados.");
        }

        const resultado = await resposta.json();

        if (!Array.isArray(resultado.dados)) {
            throw new Error("Formato de resposta inesperado.");
        }

        deputadosDisponiveis = resultado.dados;

        fonteDados.textContent = `Fonte: ${resultado.fonte}`;

const dataConsulta = new Date(resultado.consultadoEm);

consultaRealizada.textContent =
    `Consulta realizada em: ${dataConsulta.toLocaleString("pt-BR")}`;

        if (Number(resultado.totalDeDeputados) !== resultado.dados.length) {
    console.warn(
        "Atenção: o total informado pela API é diferente da quantidade de registros recebidos.",
        {
            totalInformado: resultado.totalDeDeputados,
            registrosRecebidos: resultado.dados.length
        }
    );
}

        totalDeputados.textContent = Number(
            resultado.totalDeDeputados
        ).toLocaleString("pt-BR");

        return true;

    } catch (erro) {
        console.error(erro);

        totalDeputados.textContent = "Indisponível";

        return false;
    }

    finally {
    indicadorCarregamento.hidden = true;
    }
}


// Consulta os deputados de um estado selecionado no mapa.
async function buscarDeputados() {
    const estado = seletorEstado.value;

    if (!estado) {
        mensagemDeputados.textContent =
            "Selecione um estado para continuar.";

        listaDeputados.innerHTML = "";
        return;
    }

    mensagemDeputados.textContent = "Buscando deputados...";
    listaDeputados.innerHTML = "";

    botaoBuscar.disabled = true;

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/estado/${estado}`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os deputados.");
        }

        const resultado = await resposta.json();

        mensagemDeputados.textContent =
            `${resultado.totalDeDeputados} deputados encontrados de ${nomeEstado(resultado.estado)}.`;

        exibirDeputados(resultado.dados);

    } catch (erro) {
        console.error(erro);

        mensagemDeputados.textContent =
            "Não foi possível carregar os deputados. Tente novamente.";

    } finally {
        botaoBuscar.disabled = false;
    }
}


// Busca deputados pelo nome ou parte do nome.
async function buscarPorNome() {
    const termo = campoBuscaNome.value.trim();

    if (!termo) {
    mensagemDeputados.textContent = "";
    listaDeputados.innerHTML = "";
    return;
}

    mensagemDeputados.textContent = "Pesquisando...";
    listaDeputados.innerHTML = "";

    botaoBuscarNome.disabled = true;

    try {
        if (deputadosDisponiveis === null) {
            const carregou = await carregarTodosDeputados();

            if (!carregou) {
                throw new Error("Não foi possível carregar os dados.");
            }
        }

        const termoNormalizado = normalizarTexto(termo);

        const encontrados = deputadosDisponiveis.filter(deputado =>
            normalizarTexto(deputado.nome).includes(termoNormalizado)
        );

        if (encontrados.length === 0) {
            mensagemDeputados.textContent =
                "Nenhum deputado encontrado com esse nome.";

            return;
        }

        mensagemDeputados.textContent =
            encontrados.length === 1
                ? "1 deputado encontrado."
                : `${encontrados.length} deputados encontrados.`;

        exibirDeputados(encontrados);

    } catch (erro) {
        console.error(erro);

        mensagemDeputados.textContent =
            "Não foi possível realizar a pesquisa. Tente novamente.";

    } finally {
        botaoBuscarNome.disabled = false;
    }
}


// Exibe a lista completa de deputados.
async function verTodosDeputados() {
    mensagemDeputados.textContent = "Carregando lista completa...";
    listaDeputados.innerHTML = "";

    botaoVerTodos.disabled = true;

    try {
        if (deputadosDisponiveis === null) {
            const carregou = await carregarTodosDeputados();

            if (!carregou) {
                throw new Error("Não foi possível carregar os dados.");
            }
        }

        mensagemDeputados.textContent =
            `${deputadosDisponiveis.length} deputados encontrados na consulta.`;

        exibirDeputados(deputadosDisponiveis);

    } catch (erro) {
        console.error(erro);

        mensagemDeputados.textContent =
            "Não foi possível carregar a lista completa.";

    } finally {
        botaoVerTodos.disabled = false;
    }
}


// Normaliza o texto para facilitar a pesquisa.
function normalizarTexto(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}


// Monta os cartões dos deputados.
function exibirDeputados(deputados) {
    listaDeputados.innerHTML = "";

    listaDeputados.scrollIntoView({
    behavior: "smooth",
    block: "start"
});

    deputados.forEach(deputado => {
        const cartao = document.createElement("article");
        cartao.className = "card card-deputado";

        const foto = document.createElement("img");
        foto.className = "foto-deputado";
        foto.src = deputado.urlFoto;
        foto.alt = `Fotografia de ${deputado.nome}`;
        foto.loading = "lazy";

        foto.onerror = () => {
            foto.style.display = "none";
        };

        const informacoes = document.createElement("div");
        informacoes.className = "informacoes-deputado";

        const nome = document.createElement("h3");
        nome.textContent = deputado.nome;

        const partido = document.createElement("p");
        partido.textContent =
            `Partido: ${nomePartido(deputado.siglaPartido)}`;

        const estado = document.createElement("p");
        estado.textContent =
            `Estado: ${nomeEstado(deputado.siglaUf)}`;

        informacoes.appendChild(nome);
        informacoes.appendChild(partido);
        informacoes.appendChild(estado);

        const linkPerfil = document.createElement("a");
        linkPerfil.href = `deputado.html?id=${deputado.id}`;
        linkPerfil.textContent = "Conhecer perfil completo";
        linkPerfil.className = "link-perfil";

        cartao.appendChild(foto);
        cartao.appendChild(informacoes);
        cartao.appendChild(linkPerfil);

        listaDeputados.appendChild(cartao);
    });
}


function nomePartido(sigla) {
    const partidos = {
        PL: "Partido Liberal",
        PT: "Partido dos Trabalhadores",
        MDB: "Movimento Democrático Brasileiro",
        PSOL: "Partido Socialismo e Liberdade",
        PSD: "Partido Social Democrático",
        PP: "Progressistas",
        UNIÃO: "União Brasil",
        REPUBLICANOS: "Republicanos",
        PDT: "Partido Democrático Trabalhista",
        PSB: "Partido Socialista Brasileiro",
        PSDB: "Partido da Social Democracia Brasileira",
        PODE: "Podemos",
        AVANTE: "Avante",
        PCdoB: "Partido Comunista do Brasil",
        PV: "Partido Verde",
        NOVO: "Partido Novo",
        CIDADANIA: "Cidadania",
        SOLIDARIEDADE: "Solidariedade",
        REDE: "Rede Sustentabilidade",
        PRD: "Partido Renovação Democrática"
    };

    return partidos[sigla]
        ? `${partidos[sigla]} (${sigla})`
        : sigla;
}


function nomeEstado(sigla) {
    const estados = {
        AC: "Acre (AC)",
        AL: "Alagoas (AL)",
        AP: "Amapá (AP)",
        AM: "Amazonas (AM)",
        BA: "Bahia (BA)",
        CE: "Ceará (CE)",
        DF: "Distrito Federal (DF)",
        ES: "Espírito Santo (ES)",
        GO: "Goiás (GO)",
        MA: "Maranhão (MA)",
        MT: "Mato Grosso (MT)",
        MS: "Mato Grosso do Sul (MS)",
        MG: "Minas Gerais (MG)",
        PA: "Pará (PA)",
        PB: "Paraíba (PB)",
        PR: "Paraná (PR)",
        PE: "Pernambuco (PE)",
        PI: "Piauí (PI)",
        RJ: "Rio de Janeiro (RJ)",
        RN: "Rio Grande do Norte (RN)",
        RS: "Rio Grande do Sul (RS)",
        RO: "Rondônia (RO)",
        RR: "Roraima (RR)",
        SC: "Santa Catarina (SC)",
        SP: "São Paulo (SP)",
        SE: "Sergipe (SE)",
        TO: "Tocantins (TO)"
    };

    return estados[sigla] || sigla;
}

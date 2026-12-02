
const API_URL = "http://localhost:5084";

const seletorEstado = document.getElementById("estado");
const botaoBuscar = document.getElementById("buscar-deputados");
const listaDeputados = document.getElementById("lista-deputados");
const mensagemDeputados = document.getElementById("mensagem-deputados");

botaoBuscar.addEventListener("click", buscarDeputados);

async function buscarDeputados() {
    const estado = seletorEstado.value;

    if (!estado) {
        mensagemDeputados.textContent = "Selecione um estado para continuar.";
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

function exibirDeputados(deputados) {
    listaDeputados.innerHTML = "";

    deputados.forEach(deputado => {
        const cartao = document.createElement("article");

        cartao.className = "card";

        const nome = document.createElement("h3");
        nome.textContent = deputado.nome;

        const partido = document.createElement("p");
        partido.textContent = `Partido: ${nomePartido(deputado.siglaPartido)}`;

        const estado = document.createElement("p");
        estado.textContent = `Estado que representa: ${nomeEstado(deputado.siglaUf)}`;

        cartao.appendChild(nome);
        cartao.appendChild(partido);
        cartao.appendChild(estado);

        // Cria o link para o perfil individual.
        const linkPerfil = document.createElement("a");

        linkPerfil.href = `deputado.html?id=${deputado.id}`;
        linkPerfil.textContent = "Ver perfil completo";

        cartao.appendChild(linkPerfil);

        listaDeputados.appendChild(cartao);
        });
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
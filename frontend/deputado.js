
const API_URL = "http://localhost:5084";

// Localiza a área onde as informações serão exibidas.
const perfil = document.getElementById("perfil-deputado");

const sobreMandato = document.getElementById(
    "sobre-mandato-conteudo"
);

// Obtém o código do deputado que veio no endereço da página.
const parametros = new URLSearchParams(window.location.search);
const deputadoId = parametros.get("id");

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

        exibirSobreMandato(resultado.dados);

    } catch (erro) {
        console.error(erro);

        perfil.textContent =
            "Não foi possível carregar o perfil. Tente novamente.";
    }
}

function exibirPerfil(resultado) {
    const deputado = resultado.dados;

    perfil.innerHTML = "";

    // Foto oficial.
    const foto = document.createElement("img");
    foto.src = deputado.foto;
    foto.alt = `Foto oficial de ${deputado.nome}`;

    // Nome parlamentar.
    const nome = document.createElement("h1");
    nome.textContent = deputado.nome;

    // Partido.
    const partido = document.createElement("p");
    partido.textContent = `Partido: ${deputado.partido}`;

    // Estado.
    const estado = document.createElement("p");
    estado.textContent = `Estado: ${nomeEstado(deputado.estado)}`;

    // Situação na Câmara.
    const situacao = document.createElement("p");
    situacao.textContent =
        `Situação na Câmara: ${deputado.situacao}`;

    // Condição eleitoral.
    const condicao = document.createElement("p");
    condicao.textContent =
        `Condição eleitoral: ${deputado.condicaoEleitoral}`;

    // Escolaridade.
    const escolaridade = document.createElement("p");
    escolaridade.textContent =
        `Escolaridade: ${deputado.escolaridade}`;

    // Contato do gabinete.
    const contato = document.createElement("div");

    const tituloContato = document.createElement("h3");
    tituloContato.textContent = "Contato do gabinete";

    const telefone = document.createElement("p");
    telefone.textContent =
        `Telefone: ${deputado.gabinete.telefone || "Não informado"}`;

    const email = document.createElement("p");
    email.textContent =
        `E-mail: ${deputado.gabinete.email || "Não informado"}`;

    contato.appendChild(tituloContato);
    contato.appendChild(telefone);
    contato.appendChild(email);

    // Fonte e horário da consulta.
    const fonte = document.createElement("p");
    fonte.textContent = `Fonte: ${resultado.fonte}`;

    const consulta = document.createElement("p");
    consulta.textContent =
        `Última consulta: ${new Date(resultado.consultadoEm).toLocaleString("pt-BR")}`;

    // Organiza todos os elementos na página.
    perfil.appendChild(foto);
    perfil.appendChild(nome);
    perfil.appendChild(partido);
    perfil.appendChild(estado);
    perfil.appendChild(situacao);
    perfil.appendChild(condicao);
    perfil.appendChild(escolaridade);
    perfil.appendChild(contato);
    perfil.appendChild(fonte);
    perfil.appendChild(consulta);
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



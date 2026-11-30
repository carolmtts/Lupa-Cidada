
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
            `${resultado.totalDeDeputados} deputados encontrados em ${resultado.estado}.`;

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
        partido.textContent = `Partido: ${deputado.siglaPartido}`;

        const estado = document.createElement("p");
        estado.textContent = `Estado: ${deputado.siglaUf}`;

        cartao.appendChild(nome);
        cartao.appendChild(partido);
        cartao.appendChild(estado);

        listaDeputados.appendChild(cartao);
    });
}

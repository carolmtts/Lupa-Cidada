const ESTADOS = {
    "11": "RO",
    "12": "AC",
    "13": "AM",
    "14": "RR",
    "15": "PA",
    "16": "AP",
    "17": "TO",
    "21": "MA",
    "22": "PI",
    "23": "CE",
    "24": "RN",
    "25": "PB",
    "26": "PE",
    "27": "AL",
    "28": "SE",
    "29": "BA",
    "31": "MG",
    "32": "ES",
    "33": "RJ",
    "35": "SP",
    "41": "PR",
    "42": "SC",
    "43": "RS",
    "50": "MS",
    "51": "MT",
    "52": "GO",
    "53": "DF"
};

const NOMES_ESTADOS = {
    AC: "Acre", AL: "Alagoas", AP: "Amapá",
    AM: "Amazonas", BA: "Bahia", CE: "Ceará",
    DF: "Distrito Federal", ES: "Espírito Santo",
    GO: "Goiás", MA: "Maranhão", MT: "Mato Grosso",
    MS: "Mato Grosso do Sul", MG: "Minas Gerais",
    PA: "Pará", PB: "Paraíba", PR: "Paraná",
    PE: "Pernambuco", PI: "Piauí", RJ: "Rio de Janeiro",
    RN: "Rio Grande do Norte", RS: "Rio Grande do Sul",
    RO: "Rondônia", RR: "Roraima", SC: "Santa Catarina",
    SP: "São Paulo", SE: "Sergipe", TO: "Tocantins"
};

const QUANTIDADE_DEPUTADOS = {
    AC: 8, AL: 9, AP: 8, AM: 8,
    BA: 39, CE: 22, DF: 8, ES: 10,
    GO: 17, MA: 18, MT: 8, MS: 8,
    MG: 53, PA: 17, PB: 12, PR: 30,
    PE: 25, PI: 10, RJ: 46, RN: 8,
    RS: 31, RO: 8, RR: 8, SC: 16,
    SP: 70, SE: 8, TO: 8
};

const CAMINHO_DADOS = "dados-estados.geojson";

async function carregarEstados() {
    try {
        const resposta = await fetch(CAMINHO_DADOS);

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os dados dos estados.");
        }

        const dados = await resposta.json();

       const siglas = dados.features.map(estado =>
    ESTADOS[estado.properties.codarea]
);

const svg = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg"
);

svg.setAttribute("viewBox", "0 40 600 550");
svg.setAttribute("role", "img");
svg.setAttribute("aria-label", "Mapa interativo do Brasil");

document.getElementById("mapa-brasil").innerHTML = "";
document.getElementById("mapa-brasil").appendChild(svg);

// Reunir todas as coordenadas dos estados
const coordenadas = dados.features.flatMap(estado =>
    estado.geometry.type === "Polygon"
        ? estado.geometry.coordinates.flat()
        : estado.geometry.coordinates.flat(2)
);

// Identificar os limites geográficos do Brasil
const longitudes = coordenadas.map(ponto => ponto[0]);
const latitudes = coordenadas.map(ponto => ponto[1]);

const minLon = Math.min(...longitudes);
const maxLon = Math.max(...longitudes);
const minLat = Math.min(...latitudes);
const maxLat = Math.max(...latitudes);

// Ajustar o mapa ao espaço disponível
const margem = 15;
const escala = Math.min(
    (600 - margem * 2) / (maxLon - minLon),
    (650 - margem * 2) / (maxLat - minLat)
);

const larguraMapa = (maxLon - minLon) * escala;
const alturaMapa = (maxLat - minLat) * escala;

const deslocamentoX = (600 - larguraMapa) / 2;
const deslocamentoY = (650 - alturaMapa) / 2;

// Converter longitude e latitude em posições no SVG
function projetar(lon, lat) {
    return [
        deslocamentoX + (lon - minLon) * escala,
        deslocamentoY + (maxLat - lat) * escala
    ];
}

// Transformar os polígonos em desenhos SVG
function criarCaminho(geometria) {
    const poligonos = geometria.type === "Polygon"
        ? [geometria.coordinates]
        : geometria.coordinates;

    return poligonos.map(poligono =>
        poligono.map(anel =>
            anel.map((ponto, indice) => {
                const [x, y] = projetar(ponto[0], ponto[1]);

                return `${indice === 0 ? "M" : "L"} ${x} ${y}`;
            }).join(" ") + " Z"
        ).join(" ")
    ).join(" ");
}

function mostrarInformacoes(sigla, quantidade, evento, elemento) {
    const etiqueta = document.getElementById("etiqueta-estado");

    etiqueta.textContent =
        `${NOMES_ESTADOS[sigla]} — ${quantidade} deputados`;

    etiqueta.style.display = "block";

    const mapa = document.getElementById("mapa-container");
    const retangulo = mapa.getBoundingClientRect();

    let x;
    let y;

    if (evento && Number.isFinite(evento.clientX)) {
        x = evento.clientX - retangulo.left + 12;
        y = evento.clientY - retangulo.top + 12;
    } else if (elemento) {
        const estado = elemento.getBoundingClientRect();

        x = estado.left - retangulo.left + estado.width / 2;
        y = estado.top - retangulo.top + estado.height / 2;
    }

    etiqueta.style.left = `${x}px`;
    etiqueta.style.top = `${y}px`;
}

// Desenhar cada estado
dados.features.forEach(estado => {
    const codigo = estado.properties.codarea;
    const sigla = ESTADOS[codigo];

    const caminho = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
    );

    caminho.setAttribute("d", criarCaminho(estado.geometry));
    caminho.setAttribute("fill", "#dce8e8");
    caminho.setAttribute("stroke", "#ffffff");
    caminho.setAttribute("stroke-width", "1");
    caminho.setAttribute("data-uf", sigla);
    caminho.setAttribute("tabindex", "0");
    caminho.setAttribute("role", "button");
    caminho.setAttribute("aria-label", `Estado de ${sigla}`);


    const quantidade = QUANTIDADE_DEPUTADOS[sigla];


caminho.addEventListener("mousemove", (evento) => {
    mostrarInformacoes(sigla, quantidade, evento);
});

caminho.addEventListener("mouseleave", () => {
    document.getElementById("etiqueta-estado").style.display = "none";
});

caminho.addEventListener("focus", () => {
    mostrarInformacoes(sigla, quantidade, null, caminho);
});

function selecionarEstado() {
    const seletor = document.getElementById("estado");

    if (!seletor) return;

    seletor.value = sigla;
    seletor.dispatchEvent(new Event("change"));

    const botaoBuscar = document.getElementById("buscar-deputados");

    if (botaoBuscar) {
        botaoBuscar.click();
    }

    const informacoes = document.getElementById("informacoes-estado");

    if (informacoes) {
        informacoes.textContent =
            `${NOMES_ESTADOS[sigla]} selecionado.`;
    }

    const resultados = document.getElementById("explorar-deputados");

    if (resultados) {
        resultados.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

caminho.addEventListener("click", selecionarEstado);

caminho.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
        evento.preventDefault();
        selecionarEstado();
    }
});

svg.appendChild(caminho);
});

    } catch (erro) {
        console.error("Erro ao carregar o mapa:", erro);
    }
}

carregarEstados();

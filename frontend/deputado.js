
const API_URL = "http://localhost:5084";

// Localiza a área onde as informações serão exibidas.
const perfil = document.getElementById("perfil-deputado");

const mensagemProposicoes = document.getElementById(
    "mensagem-proposicoes"
);

const listaProposicoes = document.getElementById(
    "lista-proposicoes"
);

const mensagemVotacoes = document.getElementById(
    "mensagem-votacoes"
);

const listaVotacoes = document.getElementById(
    "lista-votacoes"
);

const sobreMandato = document.getElementById(
    "sobre-mandato-conteudo"
);

const mensagemDespesas = document.getElementById(
    "mensagem-despesas"
);

const resumoDespesas = document.getElementById(
    "resumo-despesas"
);

const listaDespesas = document.getElementById(
    "lista-despesas"
);

const conteudoFormacao =
    document.getElementById("conteudo-formacao");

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

        carregarProposicoes();

        carregarVotacoes();

        carregarDespesas();

        carregarFormacao();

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
    `Última consulta do sistema: ${new Date(resultado.consultadoEm).toLocaleString("pt-BR")}`;

const avisoAtualizacao = document.createElement("p");
avisoAtualizacao.textContent =
    "Este horário indica quando o Lupa Cidadã consultou os dados. A resposta recebida não informa a data específica da última atualização deste cadastro pela Câmara dos Deputados.";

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
    perfil.appendChild(avisoAtualizacao);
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


async function carregarProposicoes() {
    mensagemProposicoes.textContent =
        "Buscando proposições na Câmara dos Deputados...";

    listaProposicoes.innerHTML = "";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/proposicoes`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as proposições.");
        }

        const resultado = await resposta.json();

        exibirProposicoes(resultado.dados);

        const dataConsulta = new Date(resultado.consultadoEm);

mensagemProposicoes.textContent =
    `${resultado.totalNestaConsulta} proposições encontradas. ` +
    `Fonte: ${resultado.fonte}. ` +
    `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. ` +
    "Esse horário indica quando o Lupa Cidadã consultou os registros, não a data de atualização de cada proposição.";

    } catch (erro) {
        console.error(erro);

        listaProposicoes.innerHTML = "";

        mensagemProposicoes.textContent =
            "Não foi possível carregar as proposições. Tente novamente.";
    }
}


function exibirProposicoes(proposicoes) {
    const itensPorPagina = 10;
    let paginaAtual = 1;

    if (!proposicoes || proposicoes.length === 0) {
        listaProposicoes.innerHTML = "";
        mensagemProposicoes.textContent =
            "Nenhuma proposição foi encontrada para este parlamentar.";
        return;
    }

    function renderizarPagina() {
        listaProposicoes.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const proposicoesDaPagina =
            proposicoes.slice(inicio, fim);

        proposicoesDaPagina.forEach(proposicao => {
            const cartao = document.createElement("article");
            cartao.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent =
                `${proposicao.siglaTipo} ${proposicao.numero}/${proposicao.ano}`;

            const ementa = document.createElement("p");
            ementa.textContent =
                proposicao.ementa || "Ementa não informada.";

            const data = document.createElement("p");

            if (proposicao.dataApresentacao) {
                const partes =
                    proposicao.dataApresentacao.substring(0, 10).split("-");

                if (partes.length === 3) {
                    const dataFormatada = new Date(
                        Number(partes[0]),
                        Number(partes[1]) - 1,
                        Number(partes[2])
                    );

                    data.textContent =
                        `Data de apresentação: ${dataFormatada.toLocaleDateString("pt-BR")}`;
                } else {
                    data.textContent =
                        "Data de apresentação não disponível.";
                }
            } else {
                data.textContent =
                    "Data de apresentação não informada.";
            }

            const link = document.createElement("a");

            if (proposicao.siglaTipo === "DOC") {
                link.href =
                    "https://www.camara.leg.br/busca-portal/proposicoes/pesquisa-simplificada";
            } else {
                link.href =
                    `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${proposicao.id}`;
            }

            link.target = "_blank";
            link.rel = "noopener noreferrer";

            link.textContent =
                proposicao.siglaTipo === "DOC"
                    ? "Pesquisar documento na Câmara"
                    : "Consultar na Câmara dos Deputados";

            cartao.appendChild(titulo);
            cartao.appendChild(ementa);
            cartao.appendChild(data);
            cartao.appendChild(link);

            listaProposicoes.appendChild(cartao);
        });

        const totalPaginas =
            Math.ceil(proposicoes.length / itensPorPagina);

        const informacao = document.createElement("p");
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ${proposicoes.length} proposições no total.`;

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

        listaProposicoes.appendChild(informacao);
        listaProposicoes.appendChild(anterior);
        listaProposicoes.appendChild(proxima);
    }

    mensagemProposicoes.textContent =
        `${proposicoes.length} proposições encontradas.`;

    renderizarPagina();
}



async function carregarVotacoes() {
    mensagemVotacoes.textContent =
        "Buscando registros de votação na Câmara dos Deputados...";

    listaVotacoes.innerHTML = "";

    try {
        const resposta = await fetch(
            `${API_URL}/api/deputados/${deputadoId}/votacoes`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as votações.");
        }

        const resultado = await resposta.json();

        exibirVotacoes(resultado.dados);

        const dataConsulta = new Date(resultado.consultadoEm);

mensagemVotacoes.textContent =
    `${resultado.totalDeVotos} registros individuais encontrados. ` +
    `Fonte: ${resultado.fonte}. ` +
    `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. ` +
    "Esse horário indica quando o Lupa Cidadã consultou os registros, não a data em que as votações aconteceram.";

    } catch (erro) {
        console.error(erro);

        listaVotacoes.innerHTML = "";

        mensagemVotacoes.textContent =
            "Não foi possível carregar os registros de votação. Tente novamente.";
    }
}


function exibirVotacoes(votacoes) {
    const itensPorPagina = 10;
    let paginaAtual = 1;

    if (!votacoes || votacoes.length === 0) {
        listaVotacoes.innerHTML = "";
        mensagemVotacoes.textContent =
            "Nenhum registro individual de voto foi encontrado para este parlamentar.";
        return;
    }

    async function renderizarPagina() {
        listaVotacoes.innerHTML = "";

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = inicio + itensPorPagina;

        const votosDaPagina = votacoes.slice(inicio, fim);

        const cartoesProntos = [];

for (const registro of votosDaPagina) {
            const cartao = document.createElement("article");
            cartao.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent =
                `Voto registrado: ${registro.voto || "Não informado"}`;

            const data = document.createElement("p");

            if (registro.dataHoraVoto) {
                const partes =
                    registro.dataHoraVoto.substring(0, 10).split("-");

                if (partes.length === 3) {
                    const dataFormatada = new Date(
                        Number(partes[0]),
                        Number(partes[1]) - 1,
                        Number(partes[2])
                    );

                    data.textContent =
                        `Data da votação: ${dataFormatada.toLocaleDateString("pt-BR")}`;
                } else {
                    data.textContent =
                        "Data da votação não disponível.";
                }
            } else {
                data.textContent =
                    "Data da votação não informada.";
            }

            const assunto = document.createElement("p");
            assunto.textContent = "Carregando assunto da votação...";

            const resultadoVotacao = document.createElement("p");
            resultadoVotacao.textContent = "";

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

                assunto.textContent =
                    descricaoMateria
                        ? `O que estava sendo discutido: ${descricaoMateria}`
                        : "Descrição da matéria não disponível na fonte.";

                resultadoVotacao.textContent =
                    descricaoResultado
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

            const link = document.createElement("a");
            link.href = "https://www.camara.leg.br/internet/votacao/";
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Consultar votações no portal oficial da Câmara";

            cartao.appendChild(titulo);
            cartao.appendChild(data);
            cartao.appendChild(assunto);
            cartao.appendChild(resultadoVotacao);
            cartao.appendChild(link);

            cartoesProntos.push(cartao);
}

        cartoesProntos.forEach(cartao => {
            listaVotacoes.appendChild(cartao);
        });

        const totalPaginas =
            Math.ceil(votacoes.length / itensPorPagina);

        const informacao = document.createElement("p");
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ${votacoes.length} registros no total.`;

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

        listaVotacoes.appendChild(informacao);
        listaVotacoes.appendChild(anterior);
        listaVotacoes.appendChild(proxima);
    }

    mensagemVotacoes.textContent =
        `${votacoes.length} registros individuais encontrados.`;

    renderizarPagina();
}



async function carregarDespesas() {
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

        console.log("Consulta de despesas:", resultado);

        mensagemDespesas.textContent =
    `${resultado.totalDeDespesas} documentos encontrados. ` +
    `Fonte: ${resultado.fonte}.`;

        const consulta = document.createElement("p");
const dataConsulta = new Date(resultado.consultadoEm);

consulta.textContent =
    `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}. ` +
    "Esse horário indica quando o Lupa Cidadã consultou os documentos, não a data de atualização de cada registro.";

resumoDespesas.appendChild(consulta);

        const totalDocumentos = document.createElement("p");
        totalDocumentos.textContent =
            `Valor total dos documentos: ${Number(resultado.totalDocumentos).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })}`;

        const totalGlosas = document.createElement("p");
        totalGlosas.textContent =
            `Total de glosas: ${Number(resultado.totalGlosas).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })}`;

        resumoDespesas.appendChild(totalDocumentos);
        resumoDespesas.appendChild(totalGlosas);

        const explicacao = document.createElement("p");
        explicacao.textContent =
            "Glosa é um valor de despesa questionado ou não reconhecido para reembolso. Esse registro, isoladamente, não comprova irregularidade.";

        resumoDespesas.appendChild(explicacao);

        exibirDespesas(resultado.dados);

    } catch (erro) {
        console.error("Erro ao carregar despesas:", erro);

        resumoDespesas.innerHTML = "";
        listaDespesas.innerHTML = "";

        mensagemDespesas.textContent =
            "Não foi possível carregar as despesas. Tente novamente mais tarde.";
    }
}


function exibirDespesas(despesas) {
    const itensPorPagina = 10;
    let paginaAtual = 1;

    listaDespesas.innerHTML = "";

    if (!despesas || despesas.length === 0) {
        mensagemDespesas.textContent =
            "Nenhum documento de despesa foi encontrado.";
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

            const data = document.createElement("p");

            const referencia = document.createElement("p");

referencia.textContent =
    `Mês de referência: ${String(despesa.mes).padStart(2, "0")}/${despesa.ano}`;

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
    data.textContent = "Data do documento não informada pela fonte.";
}

            const fornecedor = document.createElement("p");
            fornecedor.textContent =
                `Fornecedor: ${despesa.nomeFornecedor || "Não informado"}`;

            const valor = document.createElement("p");
            valor.textContent =
                `Valor do documento: ${Number(despesa.valorDocumento).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}`;

            const glosa = document.createElement("p");
            glosa.textContent =
                `Glosa registrada: ${Number(despesa.valorGlosa).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}`;

            cartao.appendChild(titulo);

            cartao.appendChild(data);

    cartao.appendChild(referencia);
            cartao.appendChild(fornecedor);
            cartao.appendChild(valor);
            cartao.appendChild(glosa);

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

        const totalPaginas =
            Math.ceil(despesas.length / itensPorPagina);

        const informacao = document.createElement("p");
        informacao.textContent =
            `Página ${paginaAtual} de ${totalPaginas} — ${despesas.length} documentos no total.`;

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

        listaDespesas.appendChild(informacao);
        listaDespesas.appendChild(anterior);
        listaDespesas.appendChild(proxima);
    }

    renderizarPagina();
}

        
async function carregarFormacao() {
    conteudoFormacao.innerHTML =
        "<p>Consultando informações profissionais na Câmara dos Deputados...</p>";

    try {
        const [respostaProfissoes, respostaOcupacoes] =
            await Promise.all([
                fetch(`${API_URL}/api/deputados/${deputadoId}/profissoes`),
                fetch(`${API_URL}/api/deputados/${deputadoId}/ocupacoes`)
            ]);

        if (!respostaProfissoes.ok || !respostaOcupacoes.ok) {
            throw new Error("Não foi possível consultar as informações profissionais.");
        }

        const [resultadoProfissoes, resultadoOcupacoes] =
            await Promise.all([
                respostaProfissoes.json(),
                respostaOcupacoes.json()
            ]);

        conteudoFormacao.innerHTML = "";

        const explicacao = document.createElement("p");
explicacao.textContent =
    "As informações abaixo correspondem aos registros profissionais disponíveis no cadastro consultado da Câmara dos Deputados. O preenchimento incompleto não significa necessariamente ausência de experiência profissional.";

conteudoFormacao.appendChild(explicacao);

        // Escolaridade
        const tituloEscolaridade = document.createElement("h3");
        tituloEscolaridade.textContent = "Escolaridade";

        const escolaridade = document.createElement("p");
        const dadosPerfil = await fetch(
    `${API_URL}/api/deputados/${deputadoId}`
);

if (!dadosPerfil.ok) {
    throw new Error("Não foi possível consultar a escolaridade.");
}

const resultadoPerfil = await dadosPerfil.json();

escolaridade.textContent =
    resultadoPerfil.dados.escolaridade || "Não informada pela Câmara.";

        conteudoFormacao.appendChild(tituloEscolaridade);
        conteudoFormacao.appendChild(escolaridade);

        // Profissões declaradas
        const tituloProfissoes = document.createElement("h3");
        tituloProfissoes.textContent = "Profissões declaradas";

        conteudoFormacao.appendChild(tituloProfissoes);

        const profissoes = resultadoProfissoes.dados || [];

        const profissoesValidas = profissoes.filter(
            profissao => profissao.titulo?.trim()
        );

        if (profissoesValidas.length > 0) {
            profissoesValidas.forEach(profissao => {
                const item = document.createElement("p");
                item.textContent = profissao.titulo;

                if (profissao.dataHora) {
                    const data = new Date(profissao.dataHora);

                    item.textContent +=
                        ` — registro em ${data.toLocaleDateString("pt-BR")}`;
                }

                conteudoFormacao.appendChild(item);
            });
        } else {
            const mensagem = document.createElement("p");
            mensagem.textContent =
    "Nenhuma profissão consta nos registros preenchidos consultados na Câmara dos Deputados.";

            conteudoFormacao.appendChild(mensagem);
        }

        // Ocupações
        const tituloOcupacoes = document.createElement("h3");
        tituloOcupacoes.textContent = "Trajetória profissional";

        conteudoFormacao.appendChild(tituloOcupacoes);

        const ocupacoes = resultadoOcupacoes.dados || [];

        const ocupacoesValidas = ocupacoes.filter(ocupacao =>
            ocupacao.titulo?.trim() ||
            ocupacao.entidade?.trim() ||
            ocupacao.entidadeUF?.trim() ||
            ocupacao.entidadePais?.trim() ||
            ocupacao.anoInicio ||
            ocupacao.anoFim
        );

        if (ocupacoesValidas.length > 0) {
            ocupacoesValidas.forEach(ocupacao => {
                const item = document.createElement("p");

                const informacoes = [
                    ocupacao.titulo,
                    ocupacao.entidade,
                    ocupacao.entidadeUF,
                    ocupacao.entidadePais,
                    ocupacao.anoInicio,
                    ocupacao.anoFim
                ].filter(Boolean);

                item.textContent = informacoes.join(" — ");
                conteudoFormacao.appendChild(item);
            });
        } else {
            const mensagem = document.createElement("p");
            mensagem.textContent =
                "Não há informações detalhadas de ocupações profissionais preenchidas no cadastro consultado.";

            conteudoFormacao.appendChild(mensagem);
        }

        // Fonte e horário das consultas
        const fonte = document.createElement("p");
        fonte.textContent =
            `Fonte: ${resultadoProfissoes.fonte}.`;

        const consulta = document.createElement("p");
        const horarioProfissoes =
    new Date(resultadoProfissoes.consultadoEm).getTime();

const horarioOcupacoes =
    new Date(resultadoOcupacoes.consultadoEm).getTime();

const dataConsulta = new Date(
    Math.max(horarioProfissoes, horarioOcupacoes)
);

        consulta.textContent =
            `Última consulta do sistema: ${dataConsulta.toLocaleString("pt-BR")}`;

        conteudoFormacao.appendChild(fonte);
        conteudoFormacao.appendChild(consulta);

        conteudoFormacao.appendChild(fonte);
conteudoFormacao.appendChild(consulta);

const avisoAtualizacao = document.createElement("p");
avisoAtualizacao.textContent =
    "O horário indica quando o Lupa Cidadã consultou as informações. A resposta recebida não informa a data específica da última atualização desses registros pela Câmara dos Deputados.";

conteudoFormacao.appendChild(avisoAtualizacao);

    } catch (erro) {
        console.error("Erro ao carregar formação e trajetória:", erro);

        conteudoFormacao.textContent =
            "Não foi possível consultar as informações de formação e trajetória profissional. Tente novamente mais tarde.";
    }
}

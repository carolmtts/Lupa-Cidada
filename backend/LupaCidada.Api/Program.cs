
using LupaCidada.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins(
                "http://127.0.0.1:5500",
                "http://localhost:5500"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddHttpClient();
builder.Services.AddHttpClient<CamaraService>();

builder.Services.AddOpenApi();

var app = builder.Build();

app.UseCors("FrontendPolicy");

// Status da API
app.MapGet("/api/status", () =>
{
    return Results.Ok(new
    {
        projeto = "Lupa Cidadã",
        mensagem = "Nossa API está funcionando!",
        status = "Online"
    });
});

// Perfil individual do deputado
app.MapGet("/api/deputados/{id:int}", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var deputado =
            await camaraService.BuscarDeputadoPorIdAsync(id);

        var status = deputado.GetProperty("ultimoStatus");
        var gabinete = status.GetProperty("gabinete");

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),

            dados = new
            {
                id = deputado.GetProperty("id").GetInt32(),
                nome = status.GetProperty("nome").GetString(),
                partido = status.GetProperty("siglaPartido").GetString(),
                estado = status.GetProperty("siglaUf").GetString(),
                foto = status.GetProperty("urlFoto").GetString(),
                situacao = status.GetProperty("situacao").GetString(),
                condicaoEleitoral = status.GetProperty("condicaoEleitoral").GetString(),
                escolaridade = deputado.GetProperty("escolaridade").GetString(),

                gabinete = new
                {
                    numero = gabinete.GetProperty("nome").GetString(),
                    telefone = gabinete.GetProperty("telefone").GetString(),
                    email = gabinete.GetProperty("email").GetString()
                }
            }
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os dados do parlamentar na Câmara."
        );
    }
});

// Proposições do deputado
app.MapGet("/api/deputados/{id:int}/proposicoes", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var proposicoes =
            await camaraService.BuscarProposicoesAsync(id);

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            deputadoId = id,
            totalNestaConsulta = proposicoes.GetArrayLength(),
            dados = proposicoes
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar as proposições na Câmara dos Deputados."
        );
    }
});


app.MapGet("/api/proposicoes/{id:int}/temas", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de proposição."
        );
    }

    try
    {
        var temas =
            await camaraService.BuscarTemasProposicaoAsync(id);

        return Results.Ok(temas);
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os temas na Câmara dos Deputados."
        );
    }
});


app.MapGet("/api/proposicoes/temas", async (
    CamaraService camaraService) =>
{
    try
    {
        var temas = await camaraService.BuscarListaTemasAsync();

        return Results.Ok(temas);
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os temas na Câmara dos Deputados."
        );
    }
});


app.MapGet("/api/proposicoes/tipos", async (
    CamaraService camaraService) =>
{
    try
    {
        var tipos = await camaraService.BuscarListaTiposProposicoesAsync();

        return Results.Ok(tipos);
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os tipos de proposições na Câmara dos Deputados."
        );
    }
});


app.MapGet("/api/deputados/{id:int}/proposicoes/temas/{codTema:int}", async (
    int id,
    int codTema,
    CamaraService camaraService) =>
{
    if (id <= 0 || codTema <= 0)
    {
        return Results.BadRequest(
            "Informe códigos válidos de deputado e tema."
        );
    }

    try
    {
        var total =
            await camaraService.ContarProposicoesPorTemaAsync(id, codTema);

        return Results.Ok(new
        {
            deputadoId = id,
            codTema,
            total
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar as proposições na Câmara."
        );
    }
});


// Votos individuais do deputado
app.MapGet("/api/deputados/{id:int}/votacoes", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var resultado =
            await camaraService.BuscarVotosDeputadoAsync(id);

        var consultadoEmBrasil =
            TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                resultado.ConsultadoEm,
                "America/Sao_Paulo"
            );

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = consultadoEmBrasil,
            deputadoId = id,
            totalDeVotos = resultado.Votos.Count,
            observacao = "São exibidos os votos individuais encontrados nos registros oficiais. A ausência de registro não permite concluir que o parlamentar esteve ausente.",
            dados = resultado.Votos
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os votos na Câmara dos Deputados."
        );
    }
});


 // Detalhes de uma votação
app.MapGet("/api/votacoes/{idVotacao}", async (
    string idVotacao,
    CamaraService camaraService) =>
{
    try
    {
        var detalhes =
            await camaraService.BuscarDetalhesVotacaoAsync(idVotacao);

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            dados = detalhes
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os detalhes desta votação na Câmara dos Deputados."
        );
    }
});


 // Despesas parlamentares
app.MapGet("/api/deputados/{id:int}/despesas", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var despesas =
            await camaraService.BuscarDespesasAsync(id);

        var totalDocumentos =
            despesas.Sum(d => d.ValorDocumento);

        var totalGlosas =
            despesas.Sum(d => d.ValorGlosa);

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            deputadoId = id,
            totalDeDespesas = despesas.Count,
            totalDocumentos,
            totalGlosas,
            dados = despesas
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar as despesas na Câmara dos Deputados."
        );
    }
});


 // Profissões declaradas pelo parlamentar
app.MapGet("/api/deputados/{id:int}/profissoes", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var profissoes =
            await camaraService.BuscarProfissoesAsync(id);

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            deputadoId = id,
            totalDeProfissoes = profissoes.Count,
            dados = profissoes
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar as profissões na Câmara dos Deputados."
        );
    }
});

// Ocupações registradas pelo parlamentar
app.MapGet("/api/deputados/{id:int}/ocupacoes", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var ocupacoes =
            await camaraService.BuscarOcupacoesAsync(id);

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            deputadoId = id,
            totalDeOcupacoes = ocupacoes.Count,
            dados = ocupacoes
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar as ocupações na Câmara dos Deputados."
        );
    }
});

// Órgãos dos quais o deputado participa
app.MapGet("/api/deputados/{id:int}/orgaos", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var orgaos =
            await camaraService.BuscarOrgaosAsync(id);

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            deputadoId = id,
            totalDeOrgaos = orgaos.Count,
            dados = orgaos
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os órgãos na Câmara dos Deputados."
        );
    }
});

// Frentes parlamentares das quais o deputado participa
app.MapGet("/api/deputados/{id:int}/frentes", async (
    int id,
    CamaraService camaraService) =>
{
    if (id <= 0)
    {
        return Results.BadRequest(
            "Informe um código válido de parlamentar."
        );
    }

    try
    {
        var frentes =
            await camaraService.BuscarFrentesAsync(id);

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            deputadoId = id,
            totalDeFrentes = frentes.Count,
            dados = frentes
        });
    }
    catch (HttpRequestException ex)
{
    Console.WriteLine("ERRO NA CONSULTA DE FRENTES:");
    Console.WriteLine(ex.ToString());

    return Results.Problem(
        "Não foi possível consultar as frentes parlamentares na Câmara dos Deputados."
    );
}
});

// Lista todos os deputados
app.MapGet("/api/deputados", async (
    CamaraService camaraService) =>
{
    try
    {
        var deputados =
            await camaraService.BuscarDeputadosAsync();

        return Results.Ok(new
        {
            fonte = "Câmara dos Deputados",
            enderecoFonte = "https://dadosabertos.camara.leg.br/",
            consultadoEm = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                DateTimeOffset.UtcNow,
                "America/Sao_Paulo"
            ),
            totalDeDeputados = deputados.Count,
            dados = deputados
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os dados da Câmara dos Deputados."
        );
    }
});

// Deputados por estado
app.MapGet("/api/deputados/estado/{uf}", async (
    string uf,
    CamaraService camaraService) =>
{
    if (uf.Length != 2)
    {
        return Results.BadRequest(
            "Informe uma sigla de estado válida, como RS ou SP."
        );
    }

    try
    {
        var deputados =
            await camaraService.BuscarDeputadosPorEstadoAsync(uf);

        return Results.Ok(new
        {
            estado = uf.ToUpperInvariant(),
            totalDeDeputados = deputados.Count,
            dados = deputados
        });
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "Não foi possível consultar os dados da Câmara dos Deputados."
        );
    }
});

// Documentação OpenAPI
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.Run();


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

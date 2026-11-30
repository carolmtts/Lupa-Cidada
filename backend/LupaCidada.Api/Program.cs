using LupaCidada.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins("http://127.0.0.1:5500", "http://localhost:5500")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddHttpClient();

builder.Services.AddHttpClient<CamaraService>();

builder.Services.AddOpenApi();

var app = builder.Build();

app.UseCors("FrontendPolicy");

app.MapGet("/api/status", () =>
{
    return Results.Ok(new
    {
        projeto = "Lupa Cidadã",
        mensagem = "Nossa API está funcionando!",
        status = "Online"
    });
});

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast");



app.MapGet("/api/deputados", async (CamaraService camaraService) =>
{
    try
    {
        var deputados = await camaraService.BuscarDeputadosAsync();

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


app.MapGet("/api/deputados/estado/{uf}", async (string uf, CamaraService camaraService) =>
{
    if (uf.Length != 2)
    {
        return Results.BadRequest("Informe uma sigla de estado válida, como RS ou SP.");
    }

    try
    {
        var deputados = await camaraService.BuscarDeputadosPorEstadoAsync(uf);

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


app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}

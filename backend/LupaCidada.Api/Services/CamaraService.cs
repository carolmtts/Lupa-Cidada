
using System.Net.Http.Json;
using System.Text.Json;
using System.Collections.Generic;
using System.Globalization;
using Microsoft.VisualBasic.FileIO;
using LupaCidada.Api.Models;

namespace LupaCidada.Api.Services;

public class CamaraService
{
    private readonly HttpClient _httpClient;
    private static readonly SemaphoreSlim _travaArquivoVotos = new(1, 1);

private static readonly Dictionary<int, (string Conteudo, DateTimeOffset ConsultadoEm)>
    _arquivosVotos = new();

    public CamaraService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<List<JsonElement>> BuscarDeputadosAsync()
    {
        var todosDeputados = new List<JsonElement>();

        int pagina = 1;
        int quantidadePorPagina = 100;

        while (true)
        {
            var endereco =
                $"https://dadosabertos.camara.leg.br/api/v2/deputados?pagina={pagina}&itens={quantidadePorPagina}";

            var resposta = await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

            var dados = resposta.GetProperty("dados");

            foreach (var deputado in dados.EnumerateArray())
            {
                todosDeputados.Add(deputado.Clone());
            }

            if (dados.GetArrayLength() < quantidadePorPagina)
            {
                break;
            }

            pagina++;
        }

        return todosDeputados;
    }

        public async Task<List<JsonElement>> BuscarDeputadosPorEstadoAsync(string uf)
        {
         var todosDeputados = await BuscarDeputadosAsync();

        return todosDeputados
        .Where(deputado =>
            deputado.GetProperty("siglaUf").GetString() == uf.ToUpperInvariant()
        )
        .ToList();
    }


        public async Task<JsonElement> BuscarDeputadoPorIdAsync(int deputadoId)
    {
        var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/deputados/{deputadoId}";

        var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

         return resposta.GetProperty("dados").Clone();
    }

public async Task<JsonElement> BuscarHistoricoDeputadoAsync(int deputadoId)
{
    var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/deputados/{deputadoId}/historico";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}



private static DateTime? ObterDataHistorico(JsonElement registro)
{
    if (!registro.TryGetProperty("dataHora", out var data))
    {
        return null;
    }

    var valor = data.GetString();

    if (string.IsNullOrWhiteSpace(valor))
    {
        return null;
    }

    if (DateTime.TryParse(
        valor,
        CultureInfo.InvariantCulture,
        DateTimeStyles.None,
        out var dataConvertida))
    {
        return dataConvertida;
    }

    return null;
}

public TempoExercicioDeputadoDto CalcularTempoExercicioDeputado(
    JsonElement historico)
{
    var resultado = new TempoExercicioDeputadoDto();

    var registros = historico
        .EnumerateArray()
        .Select(registro => new
        {
            Registro = registro,
            Data = ObterDataHistorico(registro)
        })
        .Where(item => item.Data.HasValue)
        .OrderBy(item => item.Data)
        .ToList();

    DateTime? inicioPeriodo = null;
    string? tipoPeriodo = null;

    void AcumularPeriodo(DateTime fim)
    {
        if (!inicioPeriodo.HasValue || tipoPeriodo == null)
        {
            return;
        }

        double dias = Math.Max(
            0,
            (fim - inicioPeriodo.Value).TotalDays
        );

        switch (tipoPeriodo)
        {
            case "exercicio":
                resultado.DiasEmExercicio += dias;
                break;

            case "licenca":
                resultado.DiasEmLicencaOuAfastamento += dias;
                break;

            case "nao_classificado":
                resultado.DiasNaoClassificados += dias;
                break;
        }
    }

    foreach (var item in registros)
    {
        var registro = item.Registro;
        var data = item.Data!.Value;

        string situacao = registro
            .GetProperty("situacao")
            .GetString()?
            .Trim()
            .ToUpperInvariant() ?? "";

        string descricao = registro
            .GetProperty("descricaoStatus")
            .GetString()?
            .Trim()
            .ToUpperInvariant() ?? "";

        string? novoPeriodo = null;

        if (situacao == "EXERCÍCIO")
        {
            if (descricao.Contains("ALTERAÇÃO DE PARTIDO"))
            {
                continue;
            }

            if (
                descricao.Contains("ENTRADA") ||
                descricao.Contains("REASSUNÇÃO") ||
                descricao.Contains("POSSE")
            )
            {
                novoPeriodo = "exercicio";
            }
            else
            {
                continue;
            }
        }
        else if (
            situacao == "LICENÇA" ||
            situacao == "AFASTADO"
        )
        {
            novoPeriodo = "licenca";
        }
        else if (
        situacao == "SUSPENSO" ||
        situacao == "CONVOCADO" ||
        situacao == "SUPLÊNCIA" ||
        situacao == "SUPLENCIA"
        )
        
        {
            novoPeriodo = "nao_classificado";
        }
        else if (
            situacao == "FIM_MANDATO" ||
            situacao == "VACÂNCIA" ||
            situacao == "VACANCIA"
        )
        {
            AcumularPeriodo(data);
            inicioPeriodo = null;
            tipoPeriodo = null;
            continue;
        }
        else
        {
            continue;
        }

        AcumularPeriodo(data);

        inicioPeriodo = data;
        tipoPeriodo = novoPeriodo;
    }

    if (inicioPeriodo.HasValue)
    {
        AcumularPeriodo(DateTime.Now);
    }

    resultado.TempoEmExercicio =
    FormatarDuracao(resultado.DiasEmExercicio);

resultado.TempoEmLicencaOuAfastamento =
    FormatarDuracao(resultado.DiasEmLicencaOuAfastamento);

resultado.TempoNaoClassificado =
    FormatarDuracao(resultado.DiasNaoClassificados);

return resultado;
}

private static string FormatarDuracao(double totalDias)
{
    int diasRestantes = (int)Math.Floor(totalDias);

    int anos = diasRestantes / 365;
    diasRestantes %= 365;

    int meses = diasRestantes / 30;
    diasRestantes %= 30;

    var partes = new List<string>();

    if (anos > 0)
        partes.Add($"{anos} {(anos == 1 ? "ano" : "anos")}");

    if (meses > 0)
        partes.Add($"{meses} {(meses == 1 ? "mês" : "meses")}");

    if (diasRestantes > 0 || partes.Count == 0)
        partes.Add($"{diasRestantes} {(diasRestantes == 1 ? "dia" : "dias")}");

    return string.Join(", ", partes);
}

public async Task<JsonElement> BuscarSituacoesDeputadoAsync()
{
    const string endereco =
        "https://dadosabertos.camara.leg.br/api/v2/referencias/deputados/codSituacao";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}

public async Task<JsonElement> BuscarProposicoesAsync(
    int deputadoId,
    int? codTema = null
)
{
    var todasProposicoes = new List<JsonElement>();

    var endereco =
    $"https://dadosabertos.camara.leg.br/api/v2/proposicoes?idDeputadoAutor={deputadoId}&itens=100";

if (codTema.HasValue)
{
    endereco += $"&codTema={codTema.Value}";
}

Console.WriteLine($"Código do tema recebido: {codTema}");
Console.WriteLine($"Endereço enviado à Câmara: {endereco}");

    while (!string.IsNullOrEmpty(endereco))
    {
        var resposta =
            await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

        var dados = resposta.GetProperty("dados");

        foreach (var proposicao in dados.EnumerateArray())
        {
            todasProposicoes.Add(proposicao.Clone());
        }

        endereco = null;

        if (resposta.TryGetProperty("links", out var links))
        {
            foreach (var link in links.EnumerateArray())
            {
                if (
                    link.TryGetProperty("rel", out var rel) &&
                    rel.GetString() == "next" &&
                    link.TryGetProperty("href", out var href)
                )
                {
                    endereco = href.GetString();
                    break;
                }
            }
        }
    }

    return JsonSerializer.SerializeToElement(todasProposicoes);
}


public async Task<JsonElement> BuscarTemasProposicaoAsync(int proposicaoId)
{
    var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/proposicoes/{proposicaoId}/temas";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}


public async Task<JsonElement> BuscarListaTemasAsync()
{
    const string endereco =
        "https://dadosabertos.camara.leg.br/api/v2/referencias/proposicoes/codTema";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}


public async Task<JsonElement> BuscarListaTiposProposicoesAsync()
{
    const string endereco =
        "https://dadosabertos.camara.leg.br/api/v2/referencias/proposicoes/siglaTipo";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}

public async Task<int> ContarProposicoesPorTemaAsync(
    int deputadoId,
    int codTema)
{
    int total = 0;

    string? endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/proposicoes?idDeputadoAutor={deputadoId}&codTema={codTema}&itens=100";

    while (!string.IsNullOrEmpty(endereco))
    {
        var resposta =
            await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

        var dados = resposta.GetProperty("dados");

        total += dados.GetArrayLength();

        endereco = null;

        if (resposta.TryGetProperty("links", out var links))
        {
            foreach (var link in links.EnumerateArray())
            {
                if (
                    link.TryGetProperty("rel", out var rel) &&
                    rel.GetString() == "next" &&
                    link.TryGetProperty("href", out var href)
                )
                {
                    endereco = href.GetString();
                    break;
                }
            }
        }
    }

    return total;
}


public async Task<(List<VotoDeputadoDto> Votos, DateTimeOffset ConsultadoEm)>
    BuscarVotosDeputadoAsync(int deputadoId)
{
    if (deputadoId <= 0)
    {
        throw new ArgumentException("Código de parlamentar inválido.");
    }

    List<string> conteudosArquivos;
DateTimeOffset consultadoEm;

await _travaArquivoVotos.WaitAsync();

try
{
    conteudosArquivos = new List<string>();

    for (int ano = 2019; ano <= 2026; ano++)
    {
        if (!_arquivosVotos.TryGetValue(ano, out var cache) ||
            DateTimeOffset.UtcNow - cache.ConsultadoEm
                >= TimeSpan.FromHours(6))
        {
            string endereco =
                $"https://dadosabertos.camara.leg.br/arquivos/votacoesVotos/csv/votacoesVotos-{ano}.csv";

            string? novoArquivo = null;

using var memoria = new MemoryStream();

long tamanhoTotal = -1;
long inicio = 0;
const int tamanhoBloco = 1024 * 1024;

while (tamanhoTotal == -1 || inicio < tamanhoTotal)
{
    bool blocoBaixado = false;

    for (int tentativa = 1; tentativa <= 3; tentativa++)
    {
        try
        {
            using var requisicao = new HttpRequestMessage(
                HttpMethod.Get,
                endereco
            );

            requisicao.Headers.Range =
                new System.Net.Http.Headers.RangeHeaderValue(
                    inicio,
                    inicio + tamanhoBloco - 1
                );

            using var resposta = await _httpClient.SendAsync(
                requisicao,
                HttpCompletionOption.ResponseHeadersRead
            );

            resposta.EnsureSuccessStatusCode();

            if (resposta.StatusCode != System.Net.HttpStatusCode.PartialContent)
            {
                throw new HttpRequestException(
                    $"A Câmara não aceitou o download parcial de {ano}."
                );
            }

            tamanhoTotal = resposta.Content.Headers.ContentRange?.Length
                ?? throw new HttpRequestException(
                    "Não foi possível identificar o tamanho do arquivo."
                );

            using var fluxo = await resposta.Content.ReadAsStreamAsync();

            byte[] buffer = new byte[tamanhoBloco];
            int bytesLidos;
            long bytesDoBloco = 0;

            while ((bytesLidos = await fluxo.ReadAsync(buffer, 0, buffer.Length)) > 0)
            {
                await memoria.WriteAsync(buffer, 0, bytesLidos);
                bytesDoBloco += bytesLidos;
            }

            inicio += bytesDoBloco;

            if (inicio < tamanhoTotal &&
                bytesDoBloco != tamanhoBloco)
            {
                throw new IOException("Bloco recebido incompleto.");
            }

            blocoBaixado = true;
            break;
        }
        catch (Exception ex) when (
            ex is HttpRequestException or IOException)
        {
            Console.WriteLine(
                $"Falha no arquivo {ano}, posição {inicio}, tentativa {tentativa}: {ex.Message}"
            );

            if (tentativa == 3)
            {
                throw;
            }

            await Task.Delay(TimeSpan.FromSeconds(2 * tentativa));
        }
    }

    if (!blocoBaixado)
    {
        throw new IOException($"Não foi possível baixar o arquivo de {ano}.");
    }
}

novoArquivo = System.Text.Encoding.UTF8.GetString(memoria.ToArray());

if (novoArquivo == null)
{
    throw new HttpRequestException(
        $"Não foi possível baixar o arquivo de votos de {ano}."
    );
}

cache = (novoArquivo, DateTimeOffset.UtcNow);

            _arquivosVotos[ano] = cache;
        }

        conteudosArquivos.Add(cache.Conteudo);
    }

    consultadoEm = DateTimeOffset.UtcNow;
}
finally
{
    _travaArquivoVotos.Release();
}

    var votos = new List<VotoDeputadoDto>();

foreach (var conteudoArquivo in conteudosArquivos)
{
    using var leitor = new StringReader(conteudoArquivo);
    using var parser = new TextFieldParser(leitor);

    parser.TextFieldType = FieldType.Delimited;
    parser.SetDelimiters(";");
    parser.HasFieldsEnclosedInQuotes = true;
    parser.TrimWhiteSpace = false;

    var cabecalho = parser.ReadFields();

    if (cabecalho == null)
    {
        throw new InvalidOperationException(
            "Um dos arquivos de votos não possui cabeçalho."
        );
    }

    var colunas = cabecalho
        .Select((nome, indice) => new { nome, indice })
        .ToDictionary(
            item => item.nome.Trim(),
            item => item.indice,
            StringComparer.OrdinalIgnoreCase
        );

    while (!parser.EndOfData)
    {
        var campos = parser.ReadFields();

        if (campos == null)
        {
            continue;
        }

        string id = ObterCampo(campos, colunas, "deputado_id");

        if (id != deputadoId.ToString())
        {
            continue;
        }

        string dataTexto =
            ObterCampo(campos, colunas, "dataHoraVoto");

        DateTime? dataVoto = null;

        if (DateTime.TryParse(
            dataTexto,
            CultureInfo.InvariantCulture,
            DateTimeStyles.None,
            out var dataConvertida))
        {
            dataVoto = dataConvertida;
        }

        votos.Add(new VotoDeputadoDto
        {
            IdVotacao = ObterCampo(campos, colunas, "idVotacao"),
            UriVotacao = ObterCampo(campos, colunas, "uriVotacao"),
            DataHoraVoto = dataVoto,
            Voto = ObterCampo(campos, colunas, "voto"),

            Deputado = new DeputadoVotoDto
            {
                Id = id,
                Nome = ObterCampo(campos, colunas, "deputado_nome"),
                SiglaPartido = ObterCampo(
                    campos, colunas, "deputado_siglaPartido"
                ),
                SiglaUf = ObterCampo(
                    campos, colunas, "deputado_siglaUf"
                )
            }
        });
    }
}

    votos = votos
    .OrderByDescending(v => v.DataHoraVoto ?? DateTime.MinValue)
    .ToList();

return (votos, consultadoEm);
}


public async Task<List<DespesaDto>> BuscarDespesasAsync(int deputadoId)
{
    if (deputadoId <= 0)
    {
        throw new ArgumentException("Código de parlamentar inválido.");
    }

    var todasDespesas = new List<DespesaDto>();

    string? endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/deputados/{deputadoId}/despesas?itens=100&pagina=1";

    while (!string.IsNullOrEmpty(endereco))
    {
        var resposta =
            await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

        var dados = resposta.GetProperty("dados");

        var despesas =
            JsonSerializer.Deserialize<List<DespesaDto>>(
                dados.GetRawText()
            );

        if (despesas != null)
        {
            todasDespesas.AddRange(despesas);
        }

        endereco = null;

        if (resposta.TryGetProperty("links", out var links))
        {
            foreach (var link in links.EnumerateArray())
            {
                if (
                    link.TryGetProperty("rel", out var rel) &&
                    rel.GetString() == "next" &&
                    link.TryGetProperty("href", out var href)
                )
                {
                    endereco = href.GetString();
                    break;
                }
            }
        }
    }

    return todasDespesas;
}

public async Task<JsonElement> BuscarDetalhesVotacaoAsync(string idVotacao)
{
    if (string.IsNullOrWhiteSpace(idVotacao))
    {
        throw new ArgumentException("Código da votação inválido.");
    }

    var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/votacoes/{Uri.EscapeDataString(idVotacao)}";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}


private static string ObterCampo(
    string[] campos,
    Dictionary<string, int> colunas,
    string nome
)
{
    if (!colunas.TryGetValue(nome, out int indice))
    {
        return "";
    }

    if (indice >= campos.Length)
    {
        return "";
    }

    return campos[indice]?.Trim() ?? "";
}


public async Task<List<ProfissaoDto>> BuscarProfissoesAsync(int deputadoId)
{
    if (deputadoId <= 0)
    {
        throw new ArgumentException("Código de parlamentar inválido.");
    }

    var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/deputados/{deputadoId}/profissoes";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    if (!resposta.TryGetProperty("dados", out var dados))
    {
        return new List<ProfissaoDto>();
    }

    var profissoes =
        JsonSerializer.Deserialize<List<ProfissaoDto>>(
            dados.GetRawText()
        );

    return profissoes ?? new List<ProfissaoDto>();
}

public async Task<List<OcupacaoDto>> BuscarOcupacoesAsync(int deputadoId)
{
    if (deputadoId <= 0)
    {
        throw new ArgumentException("Código de parlamentar inválido.");
    }

    var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/deputados/{deputadoId}/ocupacoes";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    if (!resposta.TryGetProperty("dados", out var dados))
    {
        return new List<OcupacaoDto>();
    }

    var ocupacoes =
        JsonSerializer.Deserialize<List<OcupacaoDto>>(
            dados.GetRawText()
        );

    return ocupacoes ?? new List<OcupacaoDto>();
}


public async Task<List<JsonElement>> BuscarOrgaosAsync(int deputadoId)
{
    if (deputadoId <= 0)
    {
        throw new ArgumentException("Código de parlamentar inválido.");
    }

    return await BuscarParticipacoesAsync(deputadoId, "orgaos");
}

public async Task<List<JsonElement>> BuscarFrentesAsync(int deputadoId)
{
    if (deputadoId <= 0)
    {
        throw new ArgumentException("Código de parlamentar inválido.");
    }

    return await BuscarParticipacoesAsync(deputadoId, "frentes");
}

private async Task<List<JsonElement>> BuscarParticipacoesAsync(
    int deputadoId,
    string tipo)
{
    var resultados = new List<JsonElement>();

    string? endereco =
    tipo == "frentes"
        ? $"https://dadosabertos.camara.leg.br/api/v2/deputados/{deputadoId}/frentes"
        : $"https://dadosabertos.camara.leg.br/api/v2/deputados/{deputadoId}/orgaos?itens=100&pagina=1";

    while (!string.IsNullOrEmpty(endereco))
    {
        using var requisicao = new HttpRequestMessage(
    HttpMethod.Get,
    endereco
);

requisicao.Headers.Accept.ParseAdd("application/json");

using var respostaHttp =
    await _httpClient.SendAsync(requisicao);

if (!respostaHttp.IsSuccessStatusCode)
{
    var detalhe = await respostaHttp.Content.ReadAsStringAsync();

    throw new HttpRequestException(
        $"Erro da Câmara: {(int)respostaHttp.StatusCode} - {detalhe}"
    );
}

var resposta =
    await respostaHttp.Content.ReadFromJsonAsync<JsonElement>();

        if (!resposta.TryGetProperty("dados", out var dados) ||
            dados.ValueKind != JsonValueKind.Array)
        {
            break;
        }

        foreach (var item in dados.EnumerateArray())
        {
            resultados.Add(item.Clone());
        }

        endereco = null;

        if (resposta.TryGetProperty("links", out var links))
        {

            foreach (var link in links.EnumerateArray())
            {
                if (
                    link.TryGetProperty("rel", out var rel) &&
                    rel.GetString() == "next" &&
                    link.TryGetProperty("href", out var href)
                )
                {
                
                    endereco = href.GetString();
                    break;
                }
            }
        }
    }

    return resultados;
}


public async Task<JsonElement> BuscarTemasProposicoesAsync(int ano)
{
    var endereco =
        $"https://dadosabertos.camara.leg.br/arquivos/proposicoesTemas/json/proposicoesTemas-{ano}.json";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}


}



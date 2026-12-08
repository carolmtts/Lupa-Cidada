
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

private static string? _arquivoVotos2026;

private static DateTimeOffset _arquivoVotos2026ConsultadoEm;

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




public async Task<JsonElement> BuscarProposicoesAsync(int deputadoId)
{
    var todasProposicoes = new List<JsonElement>();

    var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/proposicoes?idDeputadoAutor={deputadoId}&itens=100";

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

    string conteudoArquivo;
    DateTimeOffset consultadoEm;

    await _travaArquivoVotos.WaitAsync();

    try
    {
        bool precisaAtualizar =
            string.IsNullOrEmpty(_arquivoVotos2026) ||
            DateTimeOffset.UtcNow - _arquivoVotos2026ConsultadoEm
                >= TimeSpan.FromHours(6);

        if (precisaAtualizar)
        {
            const string endereco =
                "https://dadosabertos.camara.leg.br/arquivos/votacoesVotos/csv/votacoesVotos-2026.csv";

            var novoArquivo =
                await _httpClient.GetStringAsync(endereco);

            _arquivoVotos2026 = novoArquivo;
            _arquivoVotos2026ConsultadoEm = DateTimeOffset.UtcNow;
        }

        conteudoArquivo = _arquivoVotos2026!;
        consultadoEm = _arquivoVotos2026ConsultadoEm;
    }
    finally
    {
        _travaArquivoVotos.Release();
    }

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
            "O arquivo de votos não possui cabeçalho."
        );
    }

    var colunas = cabecalho
        .Select((nome, indice) => new { nome, indice })
        .ToDictionary(
            item => item.nome.Trim(),
            item => item.indice,
            StringComparer.OrdinalIgnoreCase
        );

    var votos = new List<VotoDeputadoDto>();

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

}




using System.Net.Http.Json;
using System.Text.Json;

namespace LupaCidada.Api.Services;

public class CamaraService
{
    private readonly HttpClient _httpClient;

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
    var endereco =
        $"https://dadosabertos.camara.leg.br/api/v2/proposicoes?idDeputadoAutor={deputadoId}&itens=100";

    var resposta =
        await _httpClient.GetFromJsonAsync<JsonElement>(endereco);

    return resposta.GetProperty("dados").Clone();
}


}

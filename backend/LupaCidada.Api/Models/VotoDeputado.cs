
using System.Text.Json.Serialization;

namespace LupaCidada.Api.Models;

public class VotoDeputadoDto
{
    [JsonPropertyName("idVotacao")]
    public string IdVotacao { get; set; } = "";

    [JsonPropertyName("uriVotacao")]
    public string UriVotacao { get; set; } = "";

    [JsonPropertyName("dataHoraVoto")]
    public DateTime? DataHoraVoto { get; set; }

    [JsonPropertyName("voto")]
    public string Voto { get; set; } = "";

    [JsonPropertyName("deputado_")]
    public DeputadoVotoDto? Deputado { get; set; }
}

public class DeputadoVotoDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = "";

    [JsonPropertyName("nome")]
    public string Nome { get; set; } = "";

    [JsonPropertyName("siglaPartido")]
    public string SiglaPartido { get; set; } = "";

    [JsonPropertyName("siglaUf")]
    public string SiglaUf { get; set; } = "";
}

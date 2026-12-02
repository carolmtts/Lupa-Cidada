
using System.Text.Json.Serialization;

namespace LupaCidada.Api.Models;

public class DespesaDto
{
    [JsonPropertyName("ano")]
    public int Ano { get; set; }

    [JsonPropertyName("mes")]
    public int Mes { get; set; }

    [JsonPropertyName("tipoDespesa")]
    public string TipoDespesa { get; set; } = "";

    [JsonPropertyName("dataDocumento")]
    public DateTime? DataDocumento { get; set; }

    [JsonPropertyName("numDocumento")]
    public string? NumeroDocumento { get; set; }

    [JsonPropertyName("tipoDocumento")]
    public string? TipoDocumento { get; set; }

    [JsonPropertyName("valorDocumento")]
    public decimal ValorDocumento { get; set; }

    [JsonPropertyName("nomeFornecedor")]
    public string? NomeFornecedor { get; set; }

    [JsonPropertyName("urlDocumento")]
    public string? UrlDocumento { get; set; }

    [JsonPropertyName("valorGlosa")]
    public decimal ValorGlosa { get; set; }

    [JsonPropertyName("valorLiquido")]
    public decimal? ValorLiquido { get; set; }
}

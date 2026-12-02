
using System.Text.Json.Serialization;

namespace LupaCidada.Api.Models;

public class OcupacaoDto
{
    [JsonPropertyName("titulo")]
    public string? Titulo { get; set; }

    [JsonPropertyName("entidade")]
    public string? Entidade { get; set; }

    [JsonPropertyName("entidadeUF")]
    public string? EntidadeUF { get; set; }

    [JsonPropertyName("entidadePais")]
    public string? EntidadePais { get; set; }

    [JsonPropertyName("anoInicio")]
    public int? AnoInicio { get; set; }

    [JsonPropertyName("anoFim")]
    public int? AnoFim { get; set; }
}

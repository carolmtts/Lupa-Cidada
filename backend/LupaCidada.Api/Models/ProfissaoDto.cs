
using System.Text.Json.Serialization;

namespace LupaCidada.Api.Models;

public class ProfissaoDto
{
    [JsonPropertyName("dataHora")]
    public DateTime? DataHora { get; set; }

    [JsonPropertyName("codTipoProfissao")]
    public int CodigoTipoProfissao { get; set; }

    [JsonPropertyName("titulo")]
    public string Titulo { get; set; } = "";
}

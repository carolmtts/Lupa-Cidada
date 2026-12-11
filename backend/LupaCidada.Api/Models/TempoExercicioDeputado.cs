namespace LupaCidada.Api.Models;

public class TempoExercicioDeputadoDto
{
    public double DiasEmExercicio { get; set; }

    public double DiasEmLicencaOuAfastamento { get; set; }

    public double DiasNaoClassificados { get; set; }

    public string TempoEmExercicio { get; set; } = "";

    public string TempoEmLicencaOuAfastamento { get; set; } = "";

    public string TempoNaoClassificado { get; set; } = "";

}
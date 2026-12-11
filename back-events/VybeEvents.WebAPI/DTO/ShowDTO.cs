using System.ComponentModel.DataAnnotations;

namespace VybeEvents.WebAPI.DTO;

public class ShowDTO
{
    [Required(ErrorMessage = "O IdArtista é obrigatório.")]
    [Range(1, int.MaxValue, ErrorMessage = "Informe um IdArtista válido.")]
    public int IdArtista { get; set; }

    public int? IdUsuario { get; set; }

    [Required(ErrorMessage = "O título da turnê é obrigatório.")]
    [StringLength(150)]
    public string TituloTurne { get; set; } = string.Empty;

    [Required(ErrorMessage = "A data e hora do show são obrigatórias.")]
    public DateTime DataHora { get; set; }

    [Required(ErrorMessage = "A cidade é obrigatória.")]
    [StringLength(100)]
    public string Cidade { get; set; } = string.Empty;

    [Required(ErrorMessage = "O local do evento é obrigatório.")]
    [StringLength(150)]
    public string LocalEvento { get; set; } = string.Empty;

    [Range(0, double.MaxValue, ErrorMessage = "O preço do ingresso não pode ser negativo.")]
    public decimal? PrecoIngresso { get; set; }

    [StringLength(50)]
    public string? Status { get; set; } = "Ingressos Disponíveis";
}

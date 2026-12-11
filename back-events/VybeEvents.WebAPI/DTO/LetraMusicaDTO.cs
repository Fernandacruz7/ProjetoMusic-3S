using System.ComponentModel.DataAnnotations;

namespace VybeEvents.WebAPI.DTO;

public class LetraMusicaDTO
{
    [Required(ErrorMessage = "O IdMusica é obrigatório.")]
    [Range(1, int.MaxValue, ErrorMessage = "Informe um IdMusica válido.")]
    public int IdMusica { get; set; }

    public int? IdUsuario { get; set; }

    [Required(ErrorMessage = "O conteúdo da letra é obrigatório.")]
    public string Conteudo { get; set; } = string.Empty;

    [StringLength(200)]
    public string? Compositores { get; set; }
}

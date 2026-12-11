using System.ComponentModel.DataAnnotations;

namespace VybeEvents.WebAPI.DTO;

public class UsuarioDTO
{
    [Required(ErrorMessage = "O nome do usuário é obrigatório.")]
    [StringLength(120)]
    public string Nome { get; set; } = string.Empty;

    [Required(ErrorMessage = "O e-mail é obrigatório.")]
    [EmailAddress(ErrorMessage = "Informe um e-mail válido.")]
    [StringLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "A senha é obrigatória.")]
    [MinLength(6, ErrorMessage = "A senha deve ter no mínimo 6 caracteres.")]
    [StringLength(255)]
    public string Senha { get; set; } = string.Empty;

    [StringLength(50)]
    public string? Perfil { get; set; } = "Colaborador";

    public int? IdUsuarioPrincipal { get; set; }
}

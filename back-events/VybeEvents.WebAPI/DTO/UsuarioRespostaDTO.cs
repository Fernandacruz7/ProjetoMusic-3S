using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.DTO;

public record UsuarioRespostaDTO(
    int IdUsuario,
    string Nome,
    string Email,
    string Perfil,
    int? IdUsuarioPrincipal)
{
    public static UsuarioRespostaDTO Converter(Usuario usuario) => new(
        usuario.IdUsuario,
        usuario.Nome,
        usuario.Email,
        string.IsNullOrWhiteSpace(usuario.Perfil) ? "Colaborador" : usuario.Perfil,
        usuario.IdUsuarioPrincipal);
}

using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.Interfaces;

public interface IUsuarioRepository
{
    Task<List<Usuario>> Listar();
    Task<Usuario?> BuscarPorId(int id);
    Task<Usuario?> BuscarPorEmail(string email);
    Task<Usuario?> BuscarPorEmailESenha(string email, string senha);
    Task<bool> PossuiVinculos(int id);
    Task Cadastrar(Usuario usuario);
    Task Atualizar(int id, Usuario usuario);
    Task Excluir(int id);
}

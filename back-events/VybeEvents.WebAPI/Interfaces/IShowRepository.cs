using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.Interfaces;

public interface IShowRepository
{
    Task<List<Show>> Listar();
    Task<Show?> BuscarPorId(int id);
    Task<List<Show>> ListarPorArtista(int idArtista);
    Task Cadastrar(Show show);
    Task Atualizar(int id, Show show);
    Task Excluir(int id);
}

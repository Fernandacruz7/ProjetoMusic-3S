using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.Interfaces;

public interface ILetraMusicaRepository
{
    Task<List<LetraMusica>> Listar();
    Task<LetraMusica?> BuscarPorId(int id);
    Task<LetraMusica?> BuscarPorIdMusica(int idMusica);
    Task Cadastrar(LetraMusica letra);
    Task Atualizar(int id, LetraMusica letra);
    Task Excluir(int id);
}

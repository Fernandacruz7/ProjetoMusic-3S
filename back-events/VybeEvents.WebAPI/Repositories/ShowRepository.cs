using Microsoft.EntityFrameworkCore;
using VybeEvents.WebAPI.Context;
using VybeEvents.WebAPI.Interfaces;
using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.Repositories;

public class ShowRepository : IShowRepository
{
    private readonly VybeEventsDbContext _context;

    public ShowRepository(VybeEventsDbContext context)
    {
        _context = context;
    }

    public async Task<List<Show>> Listar()
    {
        return await _context.Show
            .AsNoTracking()
            .Include(s => s.Usuario)
            .OrderBy(s => s.DataHora)
            .ThenBy(s => s.IdShow)
            .ToListAsync();
    }

    public async Task<Show?> BuscarPorId(int id)
    {
        return await _context.Show
            .AsNoTracking()
            .Include(s => s.Usuario)
            .FirstOrDefaultAsync(s => s.IdShow == id);
    }

    public async Task<List<Show>> ListarPorArtista(int idArtista)
    {
        return await _context.Show
            .AsNoTracking()
            .Include(s => s.Usuario)
            .Where(s => s.IdArtista == idArtista)
            .OrderBy(s => s.DataHora)
            .ThenBy(s => s.IdShow)
            .ToListAsync();
    }

    public async Task Cadastrar(Show show)
    {
        if (string.IsNullOrWhiteSpace(show.Status))
            show.Status = "Ingressos Disponíveis";

        await _context.Show.AddAsync(show);
        await _context.SaveChangesAsync();
    }

    public async Task Atualizar(int id, Show show)
    {
        var existente = await _context.Show.FindAsync(id);
        if (existente is null) return;

        existente.IdArtista = show.IdArtista;
        existente.IdUsuario = show.IdUsuario;
        existente.TituloTurne = show.TituloTurne;
        existente.DataHora = show.DataHora;
        existente.Cidade = show.Cidade;
        existente.LocalEvento = show.LocalEvento;
        existente.PrecoIngresso = show.PrecoIngresso;
        existente.Status = string.IsNullOrWhiteSpace(show.Status)
            ? existente.Status
            : show.Status;

        await _context.SaveChangesAsync();
    }

    public async Task Excluir(int id)
    {
        var existente = await _context.Show.FindAsync(id);
        if (existente is null) return;

        _context.Show.Remove(existente);
        await _context.SaveChangesAsync();
    }
}

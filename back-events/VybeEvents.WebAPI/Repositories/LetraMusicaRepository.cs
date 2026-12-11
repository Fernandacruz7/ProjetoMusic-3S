using Microsoft.EntityFrameworkCore;
using VybeEvents.WebAPI.Context;
using VybeEvents.WebAPI.Interfaces;
using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.Repositories;

public class LetraMusicaRepository : ILetraMusicaRepository
{
    private readonly VybeEventsDbContext _context;

    public LetraMusicaRepository(VybeEventsDbContext context)
    {
        _context = context;
    }

    public async Task<List<LetraMusica>> Listar()
    {
        return await _context.LetraMusica
            .AsNoTracking()
            .Include(l => l.Usuario)
            .OrderBy(l => l.IdLetra)
            .ToListAsync();
    }

    public async Task<LetraMusica?> BuscarPorId(int id)
    {
        return await _context.LetraMusica
            .AsNoTracking()
            .Include(l => l.Usuario)
            .FirstOrDefaultAsync(l => l.IdLetra == id);
    }

    public async Task<LetraMusica?> BuscarPorIdMusica(int idMusica)
    {
        return await _context.LetraMusica
            .AsNoTracking()
            .Include(l => l.Usuario)
            .FirstOrDefaultAsync(l => l.IdMusica == idMusica);
    }

    public async Task Cadastrar(LetraMusica letra)
    {
        await _context.LetraMusica.AddAsync(letra);
        await _context.SaveChangesAsync();
    }

    public async Task Atualizar(int id, LetraMusica letra)
    {
        var existente = await _context.LetraMusica.FindAsync(id);
        if (existente is null) return;

        existente.IdMusica = letra.IdMusica;
        existente.IdUsuario = letra.IdUsuario;
        existente.Conteudo = letra.Conteudo;
        existente.Compositores = letra.Compositores;

        await _context.SaveChangesAsync();
    }

    public async Task Excluir(int id)
    {
        var existente = await _context.LetraMusica.FindAsync(id);
        if (existente is null) return;

        _context.LetraMusica.Remove(existente);
        await _context.SaveChangesAsync();
    }
}

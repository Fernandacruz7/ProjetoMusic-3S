using Microsoft.EntityFrameworkCore;
using VybeEvents.WebAPI.Context;
using VybeEvents.WebAPI.Interfaces;
using VybeEvents.WebAPI.Models;
using VybeEvents.WebAPI.Utils;

namespace VybeEvents.WebAPI.Repositories;

public class UsuarioRepository : IUsuarioRepository
{
    private readonly VybeEventsDbContext _context;

    public UsuarioRepository(VybeEventsDbContext context)
    {
        _context = context;
    }

    public async Task<List<Usuario>> Listar()
    {
        return await _context.Usuario
            .AsNoTracking()
            .OrderBy(u => u.Nome)
            .ThenBy(u => u.IdUsuario)
            .ToListAsync();
    }

    public async Task<Usuario?> BuscarPorId(int id)
    {
        return await _context.Usuario
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.IdUsuario == id);
    }

    public async Task<Usuario?> BuscarPorEmail(string email)
    {
        return await _context.Usuario
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == email);
    }

    public async Task<Usuario?> BuscarPorEmailESenha(string email, string senha)
    {
        var usuario = await _context.Usuario
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == email);

        if (usuario is null) return null;

        return Criptografia.CompararHash(senha, usuario.Senha) ? usuario : null;
    }

    public async Task<bool> PossuiVinculos(int id)
    {
        return await _context.LetraMusica.AnyAsync(l => l.IdUsuario == id)
            || await _context.Show.AnyAsync(s => s.IdUsuario == id);
    }

    public async Task Cadastrar(Usuario usuario)
    {
        usuario.Senha = Criptografia.GerarHash(usuario.Senha);
        if (string.IsNullOrWhiteSpace(usuario.Perfil))
            usuario.Perfil = "Colaborador";

        await _context.Usuario.AddAsync(usuario);
        await _context.SaveChangesAsync();
    }

    public async Task Atualizar(int id, Usuario usuario)
    {
        var existente = await _context.Usuario.FindAsync(id);
        if (existente is null) return;

        existente.Nome = usuario.Nome;
        existente.Email = usuario.Email;
        existente.IdUsuarioPrincipal = usuario.IdUsuarioPrincipal;

        if (!string.IsNullOrWhiteSpace(usuario.Perfil))
            existente.Perfil = usuario.Perfil;

        if (!string.IsNullOrWhiteSpace(usuario.Senha))
            existente.Senha = Criptografia.GerarHash(usuario.Senha);

        await _context.SaveChangesAsync();
    }

    public async Task Excluir(int id)
    {
        var existente = await _context.Usuario.FindAsync(id);
        if (existente is null) return;

        _context.Usuario.Remove(existente);
        await _context.SaveChangesAsync();
    }
}

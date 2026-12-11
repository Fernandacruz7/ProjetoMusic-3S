using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VybeEvents.WebAPI.DTO;
using VybeEvents.WebAPI.Interfaces;
using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class UsuarioController : ControllerBase
{
    private readonly IUsuarioRepository _usuarioRepository;

    public UsuarioController(IUsuarioRepository usuarioRepository)
    {
        _usuarioRepository = usuarioRepository;
    }

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var usuarios = await _usuarioRepository.Listar();
        return Ok(usuarios.Select(UsuarioRespostaDTO.Converter));
    }

    [HttpGet("{id:int}")]
    [Authorize]
    public async Task<IActionResult> BuscarPorId(int id)
    {
        if (!PodeAcessar(id)) return Forbid();

        var usuario = await _usuarioRepository.BuscarPorId(id);
        return usuario is null ? NotFound() : Ok(UsuarioRespostaDTO.Converter(usuario));
    }

    [HttpPost]
    [AllowAnonymous]
    public async Task<IActionResult> Cadastrar([FromBody] UsuarioDTO dto)
    {
        if (await _usuarioRepository.BuscarPorEmail(dto.Email) is not null)
            return BadRequest("Já existe um usuário cadastrado com este e-mail.");

        var usuario = new Usuario
        {
            Nome = dto.Nome,
            Email = dto.Email,
            Senha = dto.Senha,
            Perfil = string.IsNullOrWhiteSpace(dto.Perfil) ? "Colaborador" : dto.Perfil,
            IdUsuarioPrincipal = dto.IdUsuarioPrincipal
        };

        await _usuarioRepository.Cadastrar(usuario);
        var criado = await _usuarioRepository.BuscarPorId(usuario.IdUsuario);
        return CreatedAtAction(nameof(BuscarPorId), new { id = usuario.IdUsuario }, UsuarioRespostaDTO.Converter(criado!));
    }

    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Atualizar(int id, [FromBody] UsuarioAtualizacaoDTO dto)
    {
        if (!PodeAcessar(id)) return Forbid();

        var atual = await _usuarioRepository.BuscarPorId(id);
        if (atual is null) return NotFound();

        var usuarioPorEmail = await _usuarioRepository.BuscarPorEmail(dto.Email);
        if (usuarioPorEmail is not null && usuarioPorEmail.IdUsuario != id)
            return BadRequest("Já existe outro usuário cadastrado com este e-mail.");

        await _usuarioRepository.Atualizar(id, new Usuario
        {
            Nome = dto.Nome,
            Email = dto.Email,
            Senha = dto.Senha ?? string.Empty,
            Perfil = string.IsNullOrWhiteSpace(dto.Perfil) ? atual.Perfil : dto.Perfil,
            IdUsuarioPrincipal = dto.IdUsuarioPrincipal ?? atual.IdUsuarioPrincipal
        });

        var atualizado = await _usuarioRepository.BuscarPorId(id);
        return Ok(UsuarioRespostaDTO.Converter(atualizado!));
    }

    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Excluir(int id)
    {
        if (!PodeAcessar(id)) return Forbid();

        if (await _usuarioRepository.BuscarPorId(id) is null)
            return NotFound();

        if (await _usuarioRepository.PossuiVinculos(id))
            return BadRequest("Não é possível excluir um usuário que possui letras ou shows vinculados.");

        await _usuarioRepository.Excluir(id);
        return Ok(new { mensagem = "Usuário excluído com sucesso." });
    }

    private bool PodeAcessar(int id) =>
        User.IsInRole("Admin")
        || User.IsInRole("Administrador")
        || (int.TryParse(User.FindFirstValue(JwtRegisteredClaimNames.Sub), out var usuarioId) && usuarioId == id);
}

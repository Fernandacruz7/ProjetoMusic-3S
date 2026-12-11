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
public class LetraMusicaController : ControllerBase
{
    private readonly ILetraMusicaRepository _letraRepository;
    private readonly IUsuarioRepository _usuarioRepository;

    public LetraMusicaController(
        ILetraMusicaRepository letraRepository,
        IUsuarioRepository usuarioRepository)
    {
        _letraRepository = letraRepository;
        _usuarioRepository = usuarioRepository;
    }

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var letras = await _letraRepository.Listar();
        return Ok(letras);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> BuscarPorId(int id)
    {
        var letra = await _letraRepository.BuscarPorId(id);
        return letra is null ? NotFound() : Ok(letra);
    }

    [HttpGet("musica/{idMusica:int}")]
    public async Task<IActionResult> BuscarPorIdMusica(int idMusica)
    {
        var letra = await _letraRepository.BuscarPorIdMusica(idMusica);
        return letra is null
            ? NotFound(new { mensagem = "Nenhuma letra cadastrada para esta música." })
            : Ok(letra);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Cadastrar([FromBody] LetraMusicaDTO dto)
    {
        if (await _letraRepository.BuscarPorIdMusica(dto.IdMusica) is not null)
            return BadRequest("Já existe uma letra cadastrada para esta música.");

        var idUsuario = ResolverIdUsuario(dto.IdUsuario);
        if (idUsuario is null || await _usuarioRepository.BuscarPorId(idUsuario.Value) is null)
        {
            var usuarioPadrao = await _usuarioRepository.BuscarPorId(1);
            if (usuarioPadrao is null)
                return BadRequest("Usuário informado não existe.");

            idUsuario = usuarioPadrao.IdUsuario;
        }

        var letra = new LetraMusica
        {
            IdMusica = dto.IdMusica,
            IdUsuario = idUsuario.Value,
            Conteudo = dto.Conteudo,
            Compositores = string.IsNullOrWhiteSpace(dto.Compositores) ? null : dto.Compositores
        };

        await _letraRepository.Cadastrar(letra);
        var criada = await _letraRepository.BuscarPorId(letra.IdLetra);
        return CreatedAtAction(nameof(BuscarPorId), new { id = letra.IdLetra }, criada);
    }                                       

    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Atualizar(int id, [FromBody] LetraMusicaDTO dto)
    {
        var atual = await _letraRepository.BuscarPorId(id);
        if (atual is null) return NotFound();

        if (dto.IdMusica != atual.IdMusica && await _letraRepository.BuscarPorIdMusica(dto.IdMusica) is not null)
            return BadRequest("Já existe outra letra cadastrada para esta música.");

        var idUsuario = dto.IdUsuario is > 0 ? dto.IdUsuario.Value : atual.IdUsuario;
        if (await _usuarioRepository.BuscarPorId(idUsuario) is null)
            return BadRequest("Usuário informado não existe.");

        await _letraRepository.Atualizar(id, new LetraMusica
        {
            IdMusica = dto.IdMusica,
            IdUsuario = idUsuario,
            Conteudo = dto.Conteudo,
            Compositores = string.IsNullOrWhiteSpace(dto.Compositores) ? null : dto.Compositores
        });

        var atualizada = await _letraRepository.BuscarPorId(id);
        return Ok(atualizada);
    }

    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Excluir(int id)
    {
        if (await _letraRepository.BuscarPorId(id) is null)
            return NotFound();

        await _letraRepository.Excluir(id);
        return Ok(new { mensagem = "Letra excluída com sucesso." });
    }

    private int? ResolverIdUsuario(int? idInformado)
    {
        if (idInformado is > 0) return idInformado.Value;

        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return int.TryParse(sub, out var idToken) ? idToken : null;
    }
}

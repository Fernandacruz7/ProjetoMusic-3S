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
public class ShowController : ControllerBase
{
    private readonly IShowRepository _showRepository;
    private readonly IUsuarioRepository _usuarioRepository;

    public ShowController(
        IShowRepository showRepository,
        IUsuarioRepository usuarioRepository)
    {
        _showRepository = showRepository;
        _usuarioRepository = usuarioRepository;
    }

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var shows = await _showRepository.Listar();
        return Ok(shows);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> BuscarPorId(int id)
    {
        var show = await _showRepository.BuscarPorId(id);
        return show is null ? NotFound() : Ok(show);
    }

    [HttpGet("artista/{idArtista:int}")]
    public async Task<IActionResult> ListarPorArtista(int idArtista)
    {
        var shows = await _showRepository.ListarPorArtista(idArtista);
        return Ok(shows);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Cadastrar([FromBody] ShowDTO dto)
    {
        var idUsuario = ResolverIdUsuario(dto.IdUsuario);
        if (idUsuario is null || await _usuarioRepository.BuscarPorId(idUsuario.Value) is null)
        {
            var usuarioPadrao = await _usuarioRepository.BuscarPorId(1);
            if (usuarioPadrao is null)
                return BadRequest("Usuário informado não existe.");

            idUsuario = usuarioPadrao.IdUsuario;
        }

        var show = new Show
        {
            IdArtista = dto.IdArtista,
            IdUsuario = idUsuario.Value,
            TituloTurne = dto.TituloTurne,
            DataHora = dto.DataHora,
            Cidade = dto.Cidade,
            LocalEvento = dto.LocalEvento,
            PrecoIngresso = dto.PrecoIngresso,
            Status = string.IsNullOrWhiteSpace(dto.Status) ? "Ingressos Disponíveis" : dto.Status
        };

        await _showRepository.Cadastrar(show);
        var criado = await _showRepository.BuscarPorId(show.IdShow);
        return CreatedAtAction(nameof(BuscarPorId), new { id = show.IdShow }, criado);
    }
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Atualizar(int id, [FromBody] ShowDTO dto)
    {
        var atual = await _showRepository.BuscarPorId(id);
        if (atual is null) return NotFound();

        var idUsuario = dto.IdUsuario is > 0 ? dto.IdUsuario.Value : atual.IdUsuario;
        if (await _usuarioRepository.BuscarPorId(idUsuario) is null)
            return BadRequest("Usuário informado não existe.");

        await _showRepository.Atualizar(id, new Show
        {
            IdArtista = dto.IdArtista,
            IdUsuario = idUsuario,
            TituloTurne = dto.TituloTurne,
            DataHora = dto.DataHora,
            Cidade = dto.Cidade,
            LocalEvento = dto.LocalEvento,
            PrecoIngresso = dto.PrecoIngresso,
            Status = string.IsNullOrWhiteSpace(dto.Status) ? atual.Status : dto.Status
        });

        var atualizado = await _showRepository.BuscarPorId(id);
        return Ok(atualizado);
    }

    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Excluir(int id)
    {
        if (await _showRepository.BuscarPorId(id) is null)
            return NotFound();

        await _showRepository.Excluir(id);
        return Ok(new { mensagem = "Show excluído com sucesso." });
    }

    private int? ResolverIdUsuario(int? idInformado)
    {
        if (idInformado is > 0) return idInformado.Value;

        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return int.TryParse(sub, out var idToken) ? idToken : null;
    }
}

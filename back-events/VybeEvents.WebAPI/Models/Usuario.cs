using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;

namespace VybeEvents.WebAPI.Models;

[Table("Usuario")]
[Index(nameof(Email), Name = "UQ_Usuario_Email", IsUnique = true)]
public class Usuario
{
    [Key]
    [Column("IdUsuario")]
    public int IdUsuario { get; set; }

    [Required]
    [Column("Nome")]
    [StringLength(120)]
    [Unicode(false)]
    public string Nome { get; set; } = null!;

    [Required]
    [Column("Email")]
    [StringLength(150)]
    [Unicode(false)]
    public string Email { get; set; } = null!;

    [Required]
    [JsonIgnore]
    [Column("Senha")]
    [StringLength(255)]
    [Unicode(false)]
    public string Senha { get; set; } = null!;

    [Column("Perfil")]
    [StringLength(50)]
    [Unicode(false)]
    public string? Perfil { get; set; } = "Colaborador";

    [Column("IdUsuarioPrincipal")]
    public int? IdUsuarioPrincipal { get; set; }

    [JsonIgnore]
    [InverseProperty(nameof(LetraMusica.Usuario))]
    public virtual ICollection<LetraMusica> LetrasMusicas { get; set; } = new List<LetraMusica>();

    [JsonIgnore]
    [InverseProperty(nameof(Show.Usuario))]
    public virtual ICollection<Show> Shows { get; set; } = new List<Show>();
}

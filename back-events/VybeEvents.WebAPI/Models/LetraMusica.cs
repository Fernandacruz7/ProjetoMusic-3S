using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace VybeEvents.WebAPI.Models;

[Table("LetraMusica")]
[Index(nameof(IdMusica), Name = "UQ_LetraMusica_IdMusica", IsUnique = true)]
public class LetraMusica
{
    [Key]
    [Column("IdLetra")]
    public int IdLetra { get; set; }

    [Column("IdMusica")]
    public int IdMusica { get; set; }

    [Column("IdUsuario")]
    public int IdUsuario { get; set; }

    [Required]
    [Column("Conteudo")]
    public string Conteudo { get; set; } = null!;

    [Column("Compositores")]
    [StringLength(200)]
    [Unicode(false)]
    public string? Compositores { get; set; }

    [ForeignKey(nameof(IdUsuario))]
    [InverseProperty(nameof(Models.Usuario.LetrasMusicas))]
    public virtual Usuario? Usuario { get; set; }
}

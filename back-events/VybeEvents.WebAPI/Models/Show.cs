using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace VybeEvents.WebAPI.Models;

[Table("Show")]
public class Show
{
    [Key]
    [Column("IdShow")]
    public int IdShow { get; set; }

    [Column("IdArtista")]
    public int IdArtista { get; set; }

    [Column("IdUsuario")]
    public int IdUsuario { get; set; }

    [Required]
    [Column("TituloTurne")]
    [StringLength(150)]
    [Unicode(false)]
    public string TituloTurne { get; set; } = null!;

    [Column("DataHora", TypeName = "datetime")]
    public DateTime DataHora { get; set; }

    [Required]
    [Column("Cidade")]
    [StringLength(100)]
    [Unicode(false)]
    public string Cidade { get; set; } = null!;

    [Required]
    [Column("LocalEvento")]
    [StringLength(150)]
    [Unicode(false)]
    public string LocalEvento { get; set; } = null!;

    [Column("PrecoIngresso", TypeName = "decimal(10, 2)")]
    public decimal? PrecoIngresso { get; set; }

    [Column("Status")]
    [StringLength(50)]
    [Unicode(false)]
    public string? Status { get; set; } = "Ingressos Disponíveis";

    [ForeignKey(nameof(IdUsuario))]
    [InverseProperty(nameof(Models.Usuario.Shows))]
    public virtual Usuario? Usuario { get; set; }
}

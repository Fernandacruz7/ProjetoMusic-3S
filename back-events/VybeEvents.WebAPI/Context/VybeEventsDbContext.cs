using Microsoft.EntityFrameworkCore;
using VybeEvents.WebAPI.Models;

namespace VybeEvents.WebAPI.Context;

public partial class VybeEventsDbContext : DbContext
{
    public VybeEventsDbContext()
    {
    }

    public VybeEventsDbContext(DbContextOptions<VybeEventsDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Usuario> Usuario { get; set; }
    public virtual DbSet<LetraMusica> LetraMusica { get; set; }
    public virtual DbSet<Show> Show { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.ToTable("Usuario");
            entity.HasKey(e => e.IdUsuario);
            entity.HasIndex(e => e.Email).IsUnique();

            entity.Property(e => e.Nome).IsRequired().HasMaxLength(120).IsUnicode(false);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(150).IsUnicode(false);
            entity.Property(e => e.Senha).IsRequired().HasMaxLength(255).IsUnicode(false);
            entity.Property(e => e.Perfil).HasMaxLength(50).IsUnicode(false).HasDefaultValue("Colaborador");
        });

        modelBuilder.Entity<LetraMusica>(entity =>
        {
            entity.ToTable("LetraMusica");
            entity.HasKey(e => e.IdLetra);
            entity.HasIndex(e => e.IdMusica).IsUnique();

            entity.Property(e => e.Conteudo).IsRequired();
            entity.Property(e => e.Compositores).HasMaxLength(200).IsUnicode(false);

            entity.HasOne(e => e.Usuario)
                .WithMany(u => u.LetrasMusicas)
                .HasForeignKey(e => e.IdUsuario)
                .OnDelete(DeleteBehavior.Restrict)
                .HasConstraintName("FK_LetraMusica_Usuario");
        });

        modelBuilder.Entity<Show>(entity =>
        {
            entity.ToTable("Show");
            entity.HasKey(e => e.IdShow);

            entity.Property(e => e.TituloTurne).IsRequired().HasMaxLength(150).IsUnicode(false);
            entity.Property(e => e.DataHora).HasColumnType("datetime");
            entity.Property(e => e.Cidade).IsRequired().HasMaxLength(100).IsUnicode(false);
            entity.Property(e => e.LocalEvento).IsRequired().HasMaxLength(150).IsUnicode(false);
            entity.Property(e => e.PrecoIngresso).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.Status).HasMaxLength(50).IsUnicode(false).HasDefaultValue("Ingressos Disponíveis");

            entity.HasOne(e => e.Usuario)
                .WithMany(u => u.Shows)
                .HasForeignKey(e => e.IdUsuario)
                .OnDelete(DeleteBehavior.Restrict)
                .HasConstraintName("FK_Show_Usuario");
        });
    }
}

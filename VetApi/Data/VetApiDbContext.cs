using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using VetApi.Models;

namespace VetApi.Data;

public class VetApiDbContext : IdentityDbContext
{
    public VetApiDbContext(DbContextOptions<VetApiDbContext> options) : base(options) { }

    public DbSet<Propietario> Propietarios => Set<Propietario>();
    public DbSet<Paciente> Pacientes => Set<Paciente>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Paciente>()
            .HasOne(p => p.Propietario)
            .WithMany(o => o.Pacientes)
            .HasForeignKey(p => p.PropietarioId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Entity<Paciente>()
            .Property(x => x.PesoKg)
            .HasColumnType("decimal(5,2)");
    }
}
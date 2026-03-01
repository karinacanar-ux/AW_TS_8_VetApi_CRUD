using System.ComponentModel.DataAnnotations;

namespace VetApi.Models;

public class Paciente
{
    public int PacienteId { get; set; }

    [Required]
    public int PropietarioId { get; set; }

    [Required, MaxLength(80)]
    public string NombreMascota { get; set; } = default!;

    [Required, MaxLength(40)]
    public string Especie { get; set; } = default!;

    [MaxLength(60)]
    public string? Raza { get; set; }

    [Required, MaxLength(10)]
    public string Sexo { get; set; } = "Macho";

    public DateOnly? FechaNacimiento { get; set; }

    [MaxLength(40)]
    public string? Color { get; set; }

    [Range(0, 999)]
    public decimal? PesoKg { get; set; }

    [MaxLength(30)]
    public string? NumeroChip { get; set; }

    public bool Esterilizado { get; set; }

    [MaxLength(250)]
    public string? Alergias { get; set; }

    public bool VacunasAlDia { get; set; }

    [MaxLength(500)]
    public string? Observaciones { get; set; }

    public DateTime FechaRegistro { get; set; } = DateTime.UtcNow;

    public bool Activo { get; set; } = true;

    public Propietario? Propietario { get; set; }
}
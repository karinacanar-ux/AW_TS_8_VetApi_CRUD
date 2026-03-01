using System.ComponentModel.DataAnnotations;

namespace VetApi.Models;

public class Propietario
{
    public int PropietarioId { get; set; }

    [Required, MaxLength(80)]
    public string Nombres { get; set; } = default!;

    [Required, MaxLength(80)]
    public string Apellidos { get; set; } = default!;

    // Exactamente 10 dígitos, solo números
    [Required, RegularExpression(@"^\d{10}$", ErrorMessage = "Teléfono debe tener exactamente 10 dígitos.")]
    public string Telefono { get; set; } = default!;

    // CEDULA | RUC | PASAPORTE
    [Required, MaxLength(10)]
    public string IdentificacionTipo { get; set; } = "CEDULA";

    // Exactamente 10 dígitos
    [RegularExpression(@"^\d{10}$", ErrorMessage = "Cédula debe tener exactamente 10 dígitos.")]
    public string? Cedula { get; set; }

    // Exactamente 13 dígitos
    [RegularExpression(@"^\d{13}$", ErrorMessage = "RUC debe tener exactamente 13 dígitos.")]
    public string? Ruc { get; set; }

    // Exactamente 10 caracteres (puede incluir letras)
    [StringLength(10, MinimumLength = 10, ErrorMessage = "Pasaporte debe tener exactamente 10 caracteres.")]
    public string? Pasaporte { get; set; }

    [EmailAddress, MaxLength(120)]
    public string? Email { get; set; }

    [MaxLength(200)]
    public string? Direccion { get; set; }

    public DateTime FechaRegistro { get; set; } = DateTime.UtcNow;

    public bool Activo { get; set; } = true;

    public List<Paciente> Pacientes { get; set; } = new();
}
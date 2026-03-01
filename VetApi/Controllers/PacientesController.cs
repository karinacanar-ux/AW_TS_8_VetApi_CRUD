using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VetApi.Data;
using VetApi.Models;

namespace VetApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PacientesController : ControllerBase
{
    private readonly VetApiDbContext _db;

    public PacientesController(VetApiDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<Paciente>>> GetAll()
        => await _db.Pacientes
            .Include(x => x.Propietario)
            .OrderByDescending(x => x.PacienteId)
            .ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Paciente>> GetById(int id)
    {
        var item = await _db.Pacientes
            .Include(x => x.Propietario)
            .FirstOrDefaultAsync(x => x.PacienteId == id);

        return item is null ? NotFound() : item;
    }

    [HttpGet("por-propietario/{propietarioId:int}")]
    public async Task<ActionResult<List<Paciente>>> GetByPropietario(int propietarioId)
        => await _db.Pacientes
            .Where(x => x.PropietarioId == propietarioId)
            .OrderByDescending(x => x.PacienteId)
            .ToListAsync();

    [HttpPost]
    public async Task<ActionResult<Paciente>> Create(Paciente dto)
    {
        var ownerExists = await _db.Propietarios.AnyAsync(x => x.PropietarioId == dto.PropietarioId);
        if (!ownerExists) return BadRequest("PropietarioId no existe.");

        dto.PacienteId = 0;
        dto.FechaRegistro = DateTime.UtcNow;

        _db.Pacientes.Add(dto);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = dto.PacienteId }, dto);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, Paciente dto)
    {
        if (id != dto.PacienteId) return BadRequest("PacienteId no coincide.");

        var item = await _db.Pacientes.FindAsync(id);
        if (item is null) return NotFound();

        var ownerExists = await _db.Propietarios.AnyAsync(x => x.PropietarioId == dto.PropietarioId);
        if (!ownerExists) return BadRequest("PropietarioId no existe.");

        item.PropietarioId = dto.PropietarioId;
        item.NombreMascota = dto.NombreMascota;
        item.Especie = dto.Especie;
        item.Raza = dto.Raza;
        item.Sexo = dto.Sexo;
        item.FechaNacimiento = dto.FechaNacimiento;
        item.Color = dto.Color;
        item.PesoKg = dto.PesoKg;
        item.NumeroChip = dto.NumeroChip;
        item.Esterilizado = dto.Esterilizado;
        item.Alergias = dto.Alergias;
        item.VacunasAlDia = dto.VacunasAlDia;
        item.Observaciones = dto.Observaciones;
        item.Activo = dto.Activo;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await _db.Pacientes.FindAsync(id);
        if (item is null) return NotFound();

        _db.Pacientes.Remove(item);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
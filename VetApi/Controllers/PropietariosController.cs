using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VetApi.Data;
using VetApi.Models;

namespace VetApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PropietariosController : ControllerBase
{
    private readonly VetApiDbContext _db;

    public PropietariosController(VetApiDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<Propietario>>> GetAll()
        => await _db.Propietarios
            .OrderByDescending(x => x.PropietarioId)
            .ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Propietario>> GetById(int id)
    {
        var item = await _db.Propietarios
            .Include(x => x.Pacientes)
            .FirstOrDefaultAsync(x => x.PropietarioId == id);

        return item is null ? NotFound() : item;
    }

    [HttpPost]
    public async Task<ActionResult<Propietario>> Create(Propietario dto)
    {
        var error = ValidarIdentificacionOpcionA(dto);
        if (error is not null) return BadRequest(error);

        dto.PropietarioId = 0;
        dto.FechaRegistro = DateTime.UtcNow;

        _db.Propietarios.Add(dto);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = dto.PropietarioId }, dto);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, Propietario dto)
    {
        if (id != dto.PropietarioId) return BadRequest("PropietarioId no coincide.");

        var item = await _db.Propietarios.FindAsync(id);
        if (item is null) return NotFound();

        var error = ValidarIdentificacionOpcionA(dto);
        if (error is not null) return BadRequest(error);

        item.Nombres = dto.Nombres;
        item.Apellidos = dto.Apellidos;
        item.Telefono = dto.Telefono;
        item.IdentificacionTipo = dto.IdentificacionTipo;
        item.Cedula = dto.Cedula;
        item.Ruc = dto.Ruc;
        item.Pasaporte = dto.Pasaporte;
        item.Email = dto.Email;
        item.Direccion = dto.Direccion;
        item.Activo = dto.Activo;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await _db.Propietarios.FindAsync(id);
        if (item is null) return NotFound();

        _db.Propietarios.Remove(item);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    private static string? ValidarIdentificacionOpcionA(Propietario p)
    {
        var tipo = (p.IdentificacionTipo ?? "").Trim().ToUpperInvariant();

        bool hasCed = !string.IsNullOrWhiteSpace(p.Cedula);
        bool hasRuc = !string.IsNullOrWhiteSpace(p.Ruc);
        bool hasPas = !string.IsNullOrWhiteSpace(p.Pasaporte);

        // Solo 1 debe estar lleno
        var count = (hasCed ? 1 : 0) + (hasRuc ? 1 : 0) + (hasPas ? 1 : 0);
        if (count != 1)
            return "Debe ingresar exactamente UNA identificación: Cédula (10 dígitos) o RUC (13 dígitos) o Pasaporte (10 caracteres).";

        if (tipo is not ("CEDULA" or "RUC" or "PASAPORTE"))
            return "IdentificacionTipo debe ser: CEDULA, RUC o PASAPORTE.";

        if (tipo == "CEDULA")
        {
            if (!hasCed) return "Para tipo CEDULA, el campo Cedula es obligatorio.";
            if (hasRuc || hasPas) return "Para tipo CEDULA, Ruc y Pasaporte deben estar vacíos.";
        }

        if (tipo == "RUC")
        {
            if (!hasRuc) return "Para tipo RUC, el campo Ruc es obligatorio.";
            if (hasCed || hasPas) return "Para tipo RUC, Cedula y Pasaporte deben estar vacíos.";
        }

        if (tipo == "PASAPORTE")
        {
            if (!hasPas) return "Para tipo PASAPORTE, el campo Pasaporte es obligatorio.";
            if (hasCed || hasRuc) return "Para tipo PASAPORTE, Cedula y Ruc deben estar vacíos.";
        }

        return null;
    }
}
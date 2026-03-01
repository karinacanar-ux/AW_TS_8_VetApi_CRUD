import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PropietarioService } from '../services/propietario.service';
import { PacienteService } from '../services/paciente.service';
import { Paciente } from '../models/paciente.model';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Título -->
    <div class="page-header">
      <h2>
        <span class="header-icon"><i class="bi bi-house-door-fill"></i></span>
        Inicio
      </h2>
    </div>

    <!-- ========== STAT CARDS ========== -->
    <div class="row g-3 mb-4">
      <div class="col-md-3 col-sm-6">
        <div class="stat-card">
          <div class="stat-icon green"><i class="bi bi-people-fill"></i></div>
          <div class="stat-info">
            <h4>{{ totalPropietarios }}</h4>
            <span>Propietarios</span>
          </div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="stat-card">
          <div class="stat-icon blue"><i class="bi bi-heart-pulse-fill"></i></div>
          <div class="stat-info">
            <h4>{{ totalPacientes }}</h4>
            <span>Pacientes</span>
          </div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="stat-card">
          <div class="stat-icon amber"><i class="bi bi-shield-check"></i></div>
          <div class="stat-info">
            <h4>{{ esterilizados }}</h4>
            <span>Esterilizados</span>
          </div>
        </div>
      </div>
      <div class="col-md-3 col-sm-6">
        <div class="stat-card">
          <div class="stat-icon red"><i class="bi bi-clipboard2-pulse"></i></div>
          <div class="stat-info">
            <h4>{{ vacunados }}</h4>
            <span>Vacunas al Día</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== ACCESOS RÁPIDOS ========== -->
    <div class="row g-3">
      <div class="col-md-4">
        <div class="table-card p-4 text-center">
          <i class="bi bi-people-fill" style="font-size: 2.5rem; color: var(--primary); opacity: 0.7;"></i>
          <h5 class="mt-2 mb-1" style="font-weight: 700;">Propietarios</h5>
          <p style="color: var(--gray-500); font-size: 0.85rem;">Gestiona los dueños de mascotas</p>
          <a routerLink="/propietarios" class="btn btn-add btn-sm mx-auto">
            <i class="bi bi-arrow-right"></i> Ir a Propietarios
          </a>
        </div>
      </div>
      <div class="col-md-4">
        <div class="table-card p-4 text-center">
          <i class="bi bi-heart-pulse-fill" style="font-size: 2.5rem; color: var(--info); opacity: 0.7;"></i>
          <h5 class="mt-2 mb-1" style="font-weight: 700;">Pacientes</h5>
          <p style="color: var(--gray-500); font-size: 0.85rem;">Gestiona las mascotas registradas</p>
          <a routerLink="/pacientes" class="btn btn-add btn-sm mx-auto">
            <i class="bi bi-arrow-right"></i> Ir a Pacientes
          </a>
        </div>
      </div>
      <div class="col-md-4">
        <div class="table-card p-4 text-center">
          <i class="bi bi-file-earmark-pdf-fill" style="font-size: 2.5rem; color: var(--accent); opacity: 0.7;"></i>
          <h5 class="mt-2 mb-1" style="font-weight: 700;">Reportes PDF</h5>
          <p style="color: var(--gray-500); font-size: 0.85rem;">Genera y descarga reportes</p>
          <a routerLink="/reportes" class="btn btn-pdf btn-sm mx-auto">
            <i class="bi bi-arrow-right"></i> Ir a Reportes
          </a>
        </div>
      </div>
    </div>

    <!-- ========== ÚLTIMOS PACIENTES ========== -->
    @if (ultimosPacientes.length > 0) {
      <div class="table-card mt-4">
        <div class="table-header">
          <h6 style="font-weight: 700; margin: 0;">
            <i class="bi bi-clock-history me-2"></i>Últimos Pacientes Registrados
          </h6>
        </div>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Mascota</th>
                <th>Especie</th>
                <th>Raza</th>
                <th>Propietario</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              @for (p of ultimosPacientes; track p.pacienteId) {
                <tr>
                  <td style="font-weight: 600;">{{ p.nombreMascota }}</td>
                  <td><span class="badge-species">{{ p.especie }}</span></td>
                  <td>{{ p.raza || '-' }}</td>
                  <td>
                    @if (p.propietario) {
                      {{ p.propietario.nombres }} {{ p.propietario.apellidos }}
                    } @else {
                      -
                    }
                  </td>
                  <td>
                    <span [class]="p.activo ? 'badge-active' : 'badge-inactive'">
                      {{ p.activo ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- Loading -->
    @if (loading) {
      <div class="loading-spinner mt-4">
        <div class="spinner-border"></div>
      </div>
    }
  `
})
export class InicioComponent implements OnInit {

  totalPropietarios = 0;
  totalPacientes = 0;
  esterilizados = 0;
  vacunados = 0;
  ultimosPacientes: Paciente[] = [];
  loading = true;

  constructor(
    private propietarioService: PropietarioService,
    private pacienteService: PacienteService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const propietarios = await this.propietarioService.getAll();
      this.totalPropietarios = propietarios.length;

      const pacientes = await this.pacienteService.getAll();
      this.totalPacientes = pacientes.length;
      this.esterilizados = pacientes.filter(p => p.esterilizado).length;
      this.vacunados = pacientes.filter(p => p.vacunasAlDia).length;
      this.ultimosPacientes = pacientes.slice(0, 5);
    } catch (err) {
      console.error('Error cargando inicio:', err);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}

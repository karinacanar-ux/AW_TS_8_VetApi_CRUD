import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PropietarioService } from '../services/propietario.service';
import { PacienteService } from '../services/paciente.service';
import { PdfService } from '../services/pdf.service';
import { Propietario } from '../models/propietario.model';
import { Paciente } from '../models/paciente.model';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- ========== ALERTA ========== -->
    @if (message) {
      <div class="alert-custom mb-3"
           [class.alert-success-custom]="!isError"
           [class.alert-error-custom]="isError">
        @if (isError) {
          <i class="bi bi-exclamation-circle"></i>
        } @else {
          <i class="bi bi-check-circle"></i>
        }
        {{ message }}
      </div>
    }

    <!-- ========== PAGE HEADER ========== -->
    <div class="page-header">
      <h2>
        <span class="header-icon"><i class="bi bi-file-earmark-pdf-fill"></i></span>
        Reportes PDF
      </h2>
    </div>

    <!-- Loading -->
    @if (loading) {
      <div class="loading-spinner">
        <div class="spinner-border"></div>
      </div>
    }

    @if (!loading) {
      <!-- ========== RESUMEN DE DATOS ========== -->
      <div class="row g-3 mb-4">
        <div class="col-md-3 col-sm-6">
          <div class="stat-card">
            <div class="stat-icon green"><i class="bi bi-people-fill"></i></div>
            <div class="stat-info">
              <h4>{{ propietarios.length }}</h4>
              <span>Propietarios</span>
            </div>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="stat-card">
            <div class="stat-icon blue"><i class="bi bi-heart-pulse-fill"></i></div>
            <div class="stat-info">
              <h4>{{ pacientes.length }}</h4>
              <span>Pacientes</span>
            </div>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="stat-card">
            <div class="stat-icon amber"><i class="bi bi-shield-check"></i></div>
            <div class="stat-info">
              <h4>{{ pacientes.length > 0 ? especiesCount : 0 }}</h4>
              <span>Especies</span>
            </div>
          </div>
        </div>
        <div class="col-md-3 col-sm-6">
          <div class="stat-card">
            <div class="stat-icon red"><i class="bi bi-file-earmark-pdf"></i></div>
            <div class="stat-info">
              <h4>4</h4>
              <span>Tipos de Reporte</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ========== CARDS DE REPORTES ========== -->
      <div class="row g-4">

        <!-- Reporte Propietarios -->
        <div class="col-md-6">
          <div class="table-card p-4" style="height: 100%;">
            <div class="d-flex align-items-start gap-3">
              <div style="
                width: 56px; height: 56px; border-radius: var(--radius);
                background: var(--primary-subtle); color: var(--primary);
                display: flex; align-items: center; justify-content: center;
                font-size: 1.6rem; flex-shrink: 0;">
                <i class="bi bi-people-fill"></i>
              </div>
              <div class="flex-grow-1">
                <h5 style="font-weight: 700; margin-bottom: 0.25rem;">Reporte de Propietarios</h5>
                <p style="color: var(--gray-500); font-size: 0.85rem; margin-bottom: 1rem;">
                  Lista completa de todos los propietarios registrados con su información de contacto,
                  tipo de identificación y estado. Formato horizontal (landscape).
                </p>
                <div class="d-flex align-items-center gap-3">
                  <button class="btn btn-pdf" (click)="generarPropietarios()" [disabled]="generating">
                    @if (generating) {
                      <span class="spinner-border spinner-border-sm"></span>
                    } @else {
                      <i class="bi bi-download"></i>
                    }
                    Generar PDF
                  </button>
                  <span style="font-size: 0.8rem; color: var(--gray-400);">
                    {{ propietarios.length }} registros
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Reporte Pacientes -->
        <div class="col-md-6">
          <div class="table-card p-4" style="height: 100%;">
            <div class="d-flex align-items-start gap-3">
              <div style="
                width: 56px; height: 56px; border-radius: var(--radius);
                background: #dbeafe; color: var(--info);
                display: flex; align-items: center; justify-content: center;
                font-size: 1.6rem; flex-shrink: 0;">
                <i class="bi bi-heart-pulse-fill"></i>
              </div>
              <div class="flex-grow-1">
                <h5 style="font-weight: 700; margin-bottom: 0.25rem;">Reporte de Pacientes</h5>
                <p style="color: var(--gray-500); font-size: 0.85rem; margin-bottom: 1rem;">
                  Lista completa de todas las mascotas registradas con especie, raza, peso,
                  estado de esterilización, vacunas y propietario. Formato horizontal.
                </p>
                <div class="d-flex align-items-center gap-3">
                  <button class="btn btn-pdf" (click)="generarPacientes()" [disabled]="generating">
                    @if (generating) {
                      <span class="spinner-border spinner-border-sm"></span>
                    } @else {
                      <i class="bi bi-download"></i>
                    }
                    Generar PDF
                  </button>
                  <span style="font-size: 0.8rem; color: var(--gray-400);">
                    {{ pacientes.length }} registros
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Reporte General -->
        <div class="col-md-6">
          <div class="table-card p-4" style="height: 100%;">
            <div class="d-flex align-items-start gap-3">
              <div style="
                width: 56px; height: 56px; border-radius: var(--radius);
                background: #fef3c7; color: var(--accent-dark);
                display: flex; align-items: center; justify-content: center;
                font-size: 1.6rem; flex-shrink: 0;">
                <i class="bi bi-bar-chart-fill"></i>
              </div>
              <div class="flex-grow-1">
                <h5 style="font-weight: 700; margin-bottom: 0.25rem;">Reporte General</h5>
                <p style="color: var(--gray-500); font-size: 0.85rem; margin-bottom: 1rem;">
                  Resumen estadístico de la clínica: totales de propietarios y pacientes,
                  activos/inactivos, esterilizados, vacunados y distribución por especie.
                </p>
                <div class="d-flex align-items-center gap-3">
                  <button class="btn btn-pdf" (click)="generarGeneral()" [disabled]="generating">
                    @if (generating) {
                      <span class="spinner-border spinner-border-sm"></span>
                    } @else {
                      <i class="bi bi-download"></i>
                    }
                    Generar PDF
                  </button>
                  <span style="font-size: 0.8rem; color: var(--gray-400);">
                    Resumen completo
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Ficha Individual -->
        <div class="col-md-6">
          <div class="table-card p-4" style="height: 100%;">
            <div class="d-flex align-items-start gap-3">
              <div style="
                width: 56px; height: 56px; border-radius: var(--radius);
                background: #ede9fe; color: #7c3aed;
                display: flex; align-items: center; justify-content: center;
                font-size: 1.6rem; flex-shrink: 0;">
                <i class="bi bi-file-medical-fill"></i>
              </div>
              <div class="flex-grow-1">
                <h5 style="font-weight: 700; margin-bottom: 0.25rem;">Ficha Individual</h5>
                <p style="color: var(--gray-500); font-size: 0.85rem; margin-bottom: 1rem;">
                  Genera la ficha clínica completa de un paciente específico con todos sus datos,
                  alergias, observaciones e información del propietario.
                </p>
                <!-- Select de paciente -->
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <select
                    class="form-select"
                    style="max-width: 280px; border: 2px solid var(--gray-200); border-radius: var(--radius); font-size: 0.85rem;"
                    [(ngModel)]="selectedPacienteId">
                    <option [ngValue]="0">-- Seleccione un paciente --</option>
                    @for (p of pacientes; track p.pacienteId) {
                      <option [ngValue]="p.pacienteId">
                        {{ p.nombreMascota }} ({{ p.especie }})
                      </option>
                    }
                  </select>
                  <button
                    class="btn btn-pdf"
                    (click)="generarFicha()"
                    [disabled]="generating || selectedPacienteId === 0">
                    @if (generating) {
                      <span class="spinner-border spinner-border-sm"></span>
                    } @else {
                      <i class="bi bi-download"></i>
                    }
                    Generar Ficha
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    }
  `
})
export class ReportesComponent implements OnInit {

  propietarios: Propietario[] = [];
  pacientes: Paciente[] = [];
  especiesCount = 0;
  selectedPacienteId = 0;
  loading = true;
  generating = false;
  message = '';
  isError = false;

  constructor(
    private propietarioService: PropietarioService,
    private pacienteService: PacienteService,
    private pdfService: PdfService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      this.propietarios = await this.propietarioService.getAll();
      this.pacientes = await this.pacienteService.getAll();
      this.especiesCount = new Set(this.pacientes.map(p => p.especie)).size;
    } catch (err: any) {
      this.showMessage('Error cargando datos: ' + err, true);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  /** Generar reporte de propietarios */
  generarPropietarios(): void {
    if (this.propietarios.length === 0) {
      this.showMessage('No hay propietarios registrados para generar el reporte', true);
      return;
    }
    this.generating = true;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.pdfService.generarReportePropietarios(this.propietarios);
      this.generating = false;
      this.showMessage('Reporte de propietarios generado exitosamente', false);
    }, 300);
  }

  /** Generar reporte de pacientes */
  generarPacientes(): void {
    if (this.pacientes.length === 0) {
      this.showMessage('No hay pacientes registrados para generar el reporte', true);
      return;
    }
    this.generating = true;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.pdfService.generarReportePacientes(this.pacientes);
      this.generating = false;
      this.showMessage('Reporte de pacientes generado exitosamente', false);
    }, 300);
  }

  /** Generar reporte general */
  generarGeneral(): void {
    if (this.propietarios.length === 0 && this.pacientes.length === 0) {
      this.showMessage('No hay datos registrados para generar el reporte', true);
      return;
    }
    this.generating = true;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.pdfService.generarReporteGeneral(this.propietarios, this.pacientes);
      this.generating = false;
      this.showMessage('Reporte general generado exitosamente', false);
    }, 300);
  }

  /** Generar ficha individual */
  generarFicha(): void {
    if (this.selectedPacienteId === 0) {
      this.showMessage('Selecciona un paciente para generar la ficha', true);
      return;
    }

    const paciente = this.pacientes.find(p => p.pacienteId === this.selectedPacienteId);
    if (!paciente) {
      this.showMessage('Paciente no encontrado', true);
      return;
    }

    this.generating = true;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.pdfService.generarFichaPaciente(paciente);
      this.generating = false;
      this.showMessage(`Ficha de "${paciente.nombreMascota}" generada exitosamente`, false);
    }, 300);
  }

  /** Mostrar mensaje temporal */
  private showMessage(msg: string, isError: boolean): void {
    this.message = msg;
    this.isError = isError;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.message = '';
      this.cdr.detectChanges();
    }, 5000);
  }
}

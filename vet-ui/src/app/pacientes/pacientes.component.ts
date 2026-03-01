import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PacienteService } from '../services/paciente.service';
import { PropietarioService } from '../services/propietario.service';
import { PdfService } from '../services/pdf.service';
import { Paciente } from '../models/paciente.model';
import { Propietario } from '../models/propietario.model';

declare var bootstrap: any;

@Component({
  selector: 'app-pacientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- ========== ALERTA PÁGINA ========== -->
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
        <span class="header-icon"><i class="bi bi-heart-pulse-fill"></i></span>
        Pacientes
      </h2>
      <div class="d-flex gap-2">
        <button class="btn btn-pdf" (click)="exportarPdf()">
          <i class="bi bi-file-earmark-pdf"></i> Exportar PDF
        </button>
        <button class="btn btn-add" (click)="openModal()">
          <i class="bi bi-plus-lg"></i> Nuevo Paciente
        </button>
      </div>
    </div>

    <!-- ========== TABLA ========== -->
    <div class="table-card">
      <div class="table-header">
        <div class="d-flex gap-2 flex-wrap">
          <div class="search-box">
            <i class="bi bi-search"></i>
            <input type="text" class="form-control" placeholder="Buscar paciente..."
                   [(ngModel)]="searchTerm" (input)="filtrar()" />
          </div>
          <select class="form-select"
                  style="width: auto; border: 2px solid var(--gray-200); border-radius: var(--radius); font-size: 0.9rem;"
                  [(ngModel)]="filterEspecie" (change)="filtrar()">
            <option value="">Todas las especies</option>
            @for (e of especiesList; track e) {
              <option [value]="e">{{ e }}</option>
            }
          </select>
        </div>
        <span style="font-size: 0.85rem; color: var(--gray-500);">
          {{ filteredList.length }} registros
        </span>
      </div>

      @if (loading) {
        <div class="loading-spinner"><div class="spinner-border"></div></div>
      }

      @if (!loading && filteredList.length === 0) {
        <div class="empty-state">
          <i class="bi bi-heart-pulse"></i>
          <p>No se encontraron pacientes</p>
        </div>
      }

      @if (!loading && filteredList.length > 0) {
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Mascota</th>
                <th>Especie</th>
                <th>Raza</th>
                <th>Sexo</th>
                <th>Peso</th>
                <th>Esteril.</th>
                <th>Vacunas</th>
                <th>Propietario</th>
                <th>Estado</th>
                <th style="text-align: center;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (item of paginatedList; track item.pacienteId; let i = $index) {
                <tr>
                  <td>{{ (currentPage - 1) * pageSize + i + 1 }}</td>
                  <td style="font-weight: 600;">{{ item.nombreMascota }}</td>
                  <td><span class="badge-species">{{ item.especie }}</span></td>
                  <td>{{ item.raza || '-' }}</td>
                  <td>{{ item.sexo }}</td>
                  <td>{{ item.pesoKg ? item.pesoKg + ' kg' : '-' }}</td>
                  <td>
                    <span [class]="item.esterilizado ? 'badge-yes' : 'badge-no'">
                      {{ item.esterilizado ? 'Sí' : 'No' }}
                    </span>
                  </td>
                  <td>
                    <span [class]="item.vacunasAlDia ? 'badge-yes' : 'badge-no'">
                      {{ item.vacunasAlDia ? 'Sí' : 'No' }}
                    </span>
                  </td>
                  <td>
                    @if (item.propietario) {
                      {{ item.propietario.nombres }} {{ item.propietario.apellidos }}
                    } @else { - }
                  </td>
                  <td>
                    <span [class]="item.activo ? 'badge-active' : 'badge-inactive'">
                      {{ item.activo ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td style="text-align: center;">
                    <div class="d-flex gap-1 justify-content-center">
                      <button class="btn-action view" title="Ficha PDF" (click)="exportarFicha(item)">
                        <i class="bi bi-file-pdf-fill"></i>
                      </button>
                      <button class="btn-action edit" title="Editar" (click)="openModal(item)">
                        <i class="bi bi-pencil-fill"></i>
                      </button>
                      <button class="btn-action delete" title="Eliminar" (click)="confirmDelete(item)">
                        <i class="bi bi-trash-fill"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (filteredList.length > pageSize) {
          <div class="table-footer">
            <span>Página {{ currentPage }} de {{ totalPages }}</span>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-cancel" [disabled]="currentPage === 1"
                      (click)="changePage(currentPage - 1)">
                <i class="bi bi-chevron-left"></i>
              </button>
              <button class="btn btn-sm btn-cancel" [disabled]="currentPage === totalPages"
                      (click)="changePage(currentPage + 1)">
                <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        }
      }
    </div>

    <!-- ========== MODAL CREAR / EDITAR ========== -->
    <div class="modal fade" id="modalPaciente" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-heart-pulse-fill"></i>
              {{ isEdit ? 'Editar Paciente' : 'Nuevo Paciente' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">

            <!-- ALERTA DENTRO DEL MODAL -->
            @if (modalMessage) {
              <div class="alert-custom mb-3"
                   [class.alert-success-custom]="!modalIsError"
                   [class.alert-error-custom]="modalIsError">
                @if (modalIsError) {
                  <i class="bi bi-exclamation-circle"></i>
                } @else {
                  <i class="bi bi-check-circle"></i>
                }
                {{ modalMessage }}
              </div>
            }

            <form>
              <div class="row g-3">
                <div class="col-md-12">
                  <label class="form-label">Propietario *</label>
                  <select class="form-select"
                          [(ngModel)]="form.propietarioId" name="propietarioId" required>
                    <option [ngValue]="0" disabled>-- Seleccione un propietario --</option>
                    @for (p of propietariosList; track p.propietarioId) {
                      <option [ngValue]="p.propietarioId">
                        {{ p.nombres }} {{ p.apellidos }} - {{ p.cedula || p.ruc || p.pasaporte }}
                      </option>
                    }
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Nombre de la Mascota *</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.nombreMascota" name="nombreMascota"
                         required maxlength="80" placeholder="Ej: Milo">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Especie *</label>
                  <select class="form-select"
                          [(ngModel)]="form.especie" name="especie" required>
                    <option value="">-- Seleccione --</option>
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                    <option value="Ave">Ave</option>
                    <option value="Conejo">Conejo</option>
                    <option value="Hámster">Hámster</option>
                    <option value="Tortuga">Tortuga</option>
                    <option value="Pez">Pez</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Raza</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.raza" name="raza"
                         maxlength="60" placeholder="Ej: Mestizo, Labrador">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Sexo *</label>
                  <select class="form-select" [(ngModel)]="form.sexo" name="sexo" required>
                    <option value="Macho">Macho</option>
                    <option value="Hembra">Hembra</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Fecha de Nacimiento</label>
                  <input type="date" class="form-control"
                         [(ngModel)]="form.fechaNacimiento" name="fechaNacimiento">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Color</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.color" name="color"
                         maxlength="40" placeholder="Ej: Negro, Blanco">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Peso (kg)</label>
                  <input type="number" class="form-control"
                         [(ngModel)]="form.pesoKg" name="pesoKg"
                         min="0" max="999" step="0.01" placeholder="Ej: 4.5">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Número de Chip</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.numeroChip" name="numeroChip"
                         maxlength="30" placeholder="Ej: 1234567890">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Esterilizado</label>
                  <select class="form-select" [(ngModel)]="form.esterilizado" name="esterilizado">
                    <option [ngValue]="false">No</option>
                    <option [ngValue]="true">Sí</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Vacunas al Día</label>
                  <select class="form-select" [(ngModel)]="form.vacunasAlDia" name="vacunasAlDia">
                    <option [ngValue]="false">No</option>
                    <option [ngValue]="true">Sí</option>
                  </select>
                </div>
                @if (isEdit) {
                  <div class="col-md-4">
                    <label class="form-label">Estado</label>
                    <select class="form-select" [(ngModel)]="form.activo" name="activo">
                      <option [ngValue]="true">Activo</option>
                      <option [ngValue]="false">Inactivo</option>
                    </select>
                  </div>
                }
                <div class="col-md-12">
                  <label class="form-label">Alergias</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.alergias" name="alergias"
                         maxlength="250" placeholder="Ej: Ninguna, Alergia al pollo">
                </div>
                <div class="col-md-12">
                  <label class="form-label">Observaciones</label>
                  <textarea class="form-control"
                            [(ngModel)]="form.observaciones" name="observaciones"
                            maxlength="500" rows="3"
                            placeholder="Observaciones adicionales..."></textarea>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-cancel" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" class="btn btn-save" (click)="save()" [disabled]="saving">
              @if (saving) {
                <span class="spinner-border spinner-border-sm me-1"></span>
              }
              {{ isEdit ? 'Actualizar' : 'Guardar' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== MODAL CONFIRMAR ELIMINACIÓN ========== -->
    <div class="modal fade" id="modalDeletePaciente" tabindex="-1">
      <div class="modal-dialog modal-sm">
        <div class="modal-content">
          <div class="modal-header" style="background: var(--danger);">
            <h5 class="modal-title">
              <i class="bi bi-exclamation-triangle-fill"></i> Confirmar
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body text-center">
            <p style="font-weight: 500;">
              ¿Eliminar a <strong>{{ deleteTarget?.nombreMascota }}</strong>?
            </p>
            <p style="font-size: 0.85rem; color: var(--gray-500);">
              Esta acción no se puede deshacer.
            </p>
          </div>
          <div class="modal-footer justify-content-center">
            <button type="button" class="btn btn-cancel" data-bs-dismiss="modal">No</button>
            <button type="button" class="btn btn-save"
                    style="background: var(--danger);"
                    (click)="deleteItem()"
                    [disabled]="saving">
              @if (saving) {
                <span class="spinner-border spinner-border-sm me-1"></span>
              }
              Sí, Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PacientesComponent implements OnInit {

  list: Paciente[] = [];
  filteredList: Paciente[] = [];
  paginatedList: Paciente[] = [];
  propietariosList: Propietario[] = [];
  especiesList: string[] = [];
  searchTerm = '';
  filterEspecie = '';
  loading = true;
  saving = false;

  message = '';
  isError = false;
  modalMessage = '';
  modalIsError = false;

  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  isEdit = false;
  form: any = this.emptyForm();
  deleteTarget: Paciente | null = null;

  private modal: any;
  private deleteModal: any;

  constructor(
    private pacienteService: PacienteService,
    private propietarioService: PropietarioService,
    private pdfService: PdfService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async loadData(): Promise<void> {
    this.loading = true;
    try {
      this.list = await this.pacienteService.getAll();
      this.propietariosList = await this.propietarioService.getAll();
      this.especiesList = [...new Set(this.list.map(p => p.especie))].sort();
      this.filtrar();
    } catch (err: any) {
      this.showPageMessage(err, true);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  filtrar(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredList = this.list.filter(p => {
      const matchSearch =
        p.nombreMascota.toLowerCase().includes(term) ||
        p.especie.toLowerCase().includes(term) ||
        (p.raza && p.raza.toLowerCase().includes(term)) ||
        (p.propietario &&
          (p.propietario.nombres.toLowerCase().includes(term) ||
           p.propietario.apellidos.toLowerCase().includes(term)));
      const matchEspecie = this.filterEspecie === '' || p.especie === this.filterEspecie;
      return matchSearch && matchEspecie;
    });
    this.currentPage = 1;
    this.paginar();
    this.cdr.detectChanges();
  }

  paginar(): void {
    this.totalPages = Math.ceil(this.filteredList.length / this.pageSize) || 1;
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedList = this.filteredList.slice(start, start + this.pageSize);
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.paginar();
    this.cdr.detectChanges();
  }

  emptyForm(): any {
    return {
      pacienteId: 0, propietarioId: 0, nombreMascota: '', especie: '',
      raza: '', sexo: 'Macho', fechaNacimiento: null, color: '',
      pesoKg: null, numeroChip: '', esterilizado: false, alergias: '',
      vacunasAlDia: false, observaciones: '', activo: true, propietario: null
    };
  }

  openModal(item?: Paciente): void {
    this.modalMessage = '';
    this.message = '';
    if (item) {
      this.isEdit = true;
      this.form = { ...item };
    } else {
      this.isEdit = false;
      this.form = this.emptyForm();
    }
    this.modal = new bootstrap.Modal(document.getElementById('modalPaciente'));
    this.modal.show();
  }

  async save(): Promise<void> {
    this.modalMessage = '';

    if (!this.form.propietarioId || this.form.propietarioId === 0) {
      this.showModalMessage('Selecciona un propietario', true);
      return;
    }
    if (!this.form.nombreMascota) {
      this.showModalMessage('Ingresa el nombre de la mascota', true);
      return;
    }
    if (!this.form.especie) {
      this.showModalMessage('Selecciona la especie', true);
      return;
    }

    this.saving = true;
    this.cdr.detectChanges();

    try {
      const payload = { ...this.form };
      delete payload.propietario;

      if (this.isEdit) {
        await this.pacienteService.update(payload.pacienteId, payload);
        this.modal.hide();
        this.showPageMessage('Paciente actualizado exitosamente', false);
      } else {
        await this.pacienteService.create(payload);
        this.modal.hide();
        this.showPageMessage('Paciente creado exitosamente', false);
      }
      await this.loadData();
    } catch (err: any) {
      this.showModalMessage(err, true);
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  confirmDelete(item: Paciente): void {
    this.deleteTarget = item;
    this.deleteModal = new bootstrap.Modal(document.getElementById('modalDeletePaciente'));
    this.deleteModal.show();
  }

  async deleteItem(): Promise<void> {
    if (!this.deleteTarget) return;
    this.saving = true;
    this.cdr.detectChanges();
    try {
      await this.pacienteService.delete(this.deleteTarget.pacienteId);
      this.deleteModal.hide();
      this.showPageMessage('Paciente eliminado exitosamente', false);
      await this.loadData();
    } catch (err: any) {
      this.showPageMessage(err, true);
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  exportarPdf(): void {
    if (this.list.length === 0) {
      this.showPageMessage('No hay datos para exportar', true);
      return;
    }
    this.pdfService.generarReportePacientes(this.list);
    this.showPageMessage('PDF generado exitosamente', false);
  }

  exportarFicha(paciente: Paciente): void {
    this.pdfService.generarFichaPaciente(paciente);
    this.showPageMessage('Ficha PDF generada exitosamente', false);
  }

  private showPageMessage(msg: string, isError: boolean): void {
    this.message = msg;
    this.isError = isError;
    this.cdr.detectChanges();
    setTimeout(() => { this.message = ''; this.cdr.detectChanges(); }, 5000);
  }

  private showModalMessage(msg: string, isError: boolean): void {
    this.modalMessage = msg;
    this.modalIsError = isError;
    this.cdr.detectChanges();
    setTimeout(() => { this.modalMessage = ''; this.cdr.detectChanges(); }, 6000);
  }
}

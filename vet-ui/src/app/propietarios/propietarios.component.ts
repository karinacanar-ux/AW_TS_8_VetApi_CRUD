import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PropietarioService } from '../services/propietario.service';
import { PdfService } from '../services/pdf.service';
import { Propietario } from '../models/propietario.model';

declare var bootstrap: any;

@Component({
  selector: 'app-propietarios',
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
        <span class="header-icon"><i class="bi bi-people-fill"></i></span>
        Propietarios
      </h2>
      <div class="d-flex gap-2">
        <button class="btn btn-pdf" (click)="exportarPdf()">
          <i class="bi bi-file-earmark-pdf"></i> Exportar PDF
        </button>
        <button class="btn btn-add" (click)="openModal()">
          <i class="bi bi-plus-lg"></i> Nuevo Propietario
        </button>
      </div>
    </div>

    <!-- ========== TABLA ========== -->
    <div class="table-card">
      <div class="table-header">
        <div class="search-box">
          <i class="bi bi-search"></i>
          <input
            type="text"
            class="form-control"
            placeholder="Buscar propietario..."
            [(ngModel)]="searchTerm"
            (input)="filtrar()"
          />
        </div>
        <span style="font-size: 0.85rem; color: var(--gray-500);">
          {{ filteredList.length }} registros
        </span>
      </div>

      @if (loading) {
        <div class="loading-spinner">
          <div class="spinner-border"></div>
        </div>
      }

      @if (!loading && filteredList.length === 0) {
        <div class="empty-state">
          <i class="bi bi-people"></i>
          <p>No se encontraron propietarios</p>
        </div>
      }

      @if (!loading && filteredList.length > 0) {
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombres</th>
                <th>Apellidos</th>
                <th>Tipo ID</th>
                <th>Identificación</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Estado</th>
                <th style="text-align: center;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (item of paginatedList; track item.propietarioId; let i = $index) {
                <tr>
                  <td>{{ (currentPage - 1) * pageSize + i + 1 }}</td>
                  <td style="font-weight: 600;">{{ item.nombres }}</td>
                  <td>{{ item.apellidos }}</td>
                  <td><span class="badge-species">{{ item.identificacionTipo }}</span></td>
                  <td>{{ item.cedula || item.ruc || item.pasaporte }}</td>
                  <td>{{ item.telefono }}</td>
                  <td class="text-truncate-custom">{{ item.email || '-' }}</td>
                  <td>
                    <span [class]="item.activo ? 'badge-active' : 'badge-inactive'">
                      {{ item.activo ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td style="text-align: center;">
                    <div class="d-flex gap-1 justify-content-center">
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
              <button
                class="btn btn-sm btn-cancel"
                [disabled]="currentPage === 1"
                (click)="changePage(currentPage - 1)">
                <i class="bi bi-chevron-left"></i>
              </button>
              <button
                class="btn btn-sm btn-cancel"
                [disabled]="currentPage === totalPages"
                (click)="changePage(currentPage + 1)">
                <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        }
      }
    </div>

    <!-- ========== MODAL CREAR / EDITAR ========== -->
    <div class="modal fade" id="modalPropietario" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-person-plus-fill"></i>
              {{ isEdit ? 'Editar Propietario' : 'Nuevo Propietario' }}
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
                <div class="col-md-6">
                  <label class="form-label">Nombres *</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.nombres" name="nombres"
                         required maxlength="80" placeholder="Ej: Juan Carlos">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Apellidos *</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.apellidos" name="apellidos"
                         required maxlength="80" placeholder="Ej: Pérez López">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Teléfono * (10 dígitos)</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.telefono" name="telefono"
                         required maxlength="10" placeholder="0991234567">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Tipo de Identificación *</label>
                  <select class="form-select"
                          [(ngModel)]="form.identificacionTipo" name="identificacionTipo"
                          (change)="onTipoIdChange()">
                    <option value="CEDULA">Cédula</option>
                    <option value="RUC">RUC</option>
                    <option value="PASAPORTE">Pasaporte</option>
                  </select>
                </div>
                @if (form.identificacionTipo === 'CEDULA') {
                  <div class="col-md-6">
                    <label class="form-label">Cédula * (10 dígitos)</label>
                    <input type="text" class="form-control"
                           [(ngModel)]="form.cedula" name="cedula"
                           maxlength="10" placeholder="1712345678">
                  </div>
                }
                @if (form.identificacionTipo === 'RUC') {
                  <div class="col-md-6">
                    <label class="form-label">RUC * (13 dígitos)</label>
                    <input type="text" class="form-control"
                           [(ngModel)]="form.ruc" name="ruc"
                           maxlength="13" placeholder="1712345678001">
                  </div>
                }
                @if (form.identificacionTipo === 'PASAPORTE') {
                  <div class="col-md-6">
                    <label class="form-label">Pasaporte * (10 caracteres)</label>
                    <input type="text" class="form-control"
                           [(ngModel)]="form.pasaporte" name="pasaporte"
                           maxlength="10" placeholder="AB12345678">
                  </div>
                }
                <div class="col-md-6">
                  <label class="form-label">Email</label>
                  <input type="email" class="form-control"
                         [(ngModel)]="form.email" name="email"
                         maxlength="120" placeholder="correo&#64;ejemplo.com">
                </div>
                <div class="col-md-12">
                  <label class="form-label">Dirección</label>
                  <input type="text" class="form-control"
                         [(ngModel)]="form.direccion" name="direccion"
                         maxlength="200" placeholder="Dirección completa">
                </div>
                @if (isEdit) {
                  <div class="col-md-6">
                    <label class="form-label">Estado</label>
                    <select class="form-select" [(ngModel)]="form.activo" name="activo">
                      <option [ngValue]="true">Activo</option>
                      <option [ngValue]="false">Inactivo</option>
                    </select>
                  </div>
                }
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
    <div class="modal fade" id="modalDeletePropietario" tabindex="-1">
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
              ¿Eliminar a
              <strong>{{ deleteTarget?.nombres }} {{ deleteTarget?.apellidos }}</strong>?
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
export class PropietariosComponent implements OnInit {

  list: Propietario[] = [];
  filteredList: Propietario[] = [];
  paginatedList: Propietario[] = [];
  searchTerm = '';
  loading = true;
  saving = false;

  // Mensaje de la página (éxito al crear/editar/eliminar)
  message = '';
  isError = false;

  // Mensaje dentro del modal (errores de validación)
  modalMessage = '';
  modalIsError = false;

  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  isEdit = false;
  form: any = this.emptyForm();
  deleteTarget: Propietario | null = null;

  private modal: any;
  private deleteModal: any;

  constructor(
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
      this.list = await this.propietarioService.getAll();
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
    this.filteredList = this.list.filter(p =>
      p.nombres.toLowerCase().includes(term) ||
      p.apellidos.toLowerCase().includes(term) ||
      p.telefono.includes(term) ||
      (p.cedula && p.cedula.includes(term)) ||
      (p.ruc && p.ruc.includes(term)) ||
      (p.pasaporte && p.pasaporte.toLowerCase().includes(term)) ||
      (p.email && p.email.toLowerCase().includes(term))
    );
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
      propietarioId: 0,
      nombres: '',
      apellidos: '',
      telefono: '',
      identificacionTipo: 'CEDULA',
      cedula: '',
      ruc: null,
      pasaporte: null,
      email: '',
      direccion: '',
      activo: true,
      pacientes: []
    };
  }

  onTipoIdChange(): void {
    this.form.cedula = null;
    this.form.ruc = null;
    this.form.pasaporte = null;
  }

  openModal(item?: Propietario): void {
    // Limpiar mensajes
    this.modalMessage = '';
    this.message = '';

    if (item) {
      this.isEdit = true;
      this.form = { ...item, pacientes: item.pacientes || [] };
    } else {
      this.isEdit = false;
      this.form = this.emptyForm();
    }
    this.modal = new bootstrap.Modal(document.getElementById('modalPropietario'));
    this.modal.show();
  }

  async save(): Promise<void> {
    // Limpiar mensaje del modal
    this.modalMessage = '';

    // Validación frontend
    if (!this.form.nombres || !this.form.apellidos || !this.form.telefono) {
      this.showModalMessage('Completa los campos obligatorios: Nombres, Apellidos y Teléfono', true);
      return;
    }
    if (this.form.identificacionTipo === 'CEDULA' && !this.form.cedula) {
      this.showModalMessage('Ingresa el número de Cédula', true);
      return;
    }
    if (this.form.identificacionTipo === 'RUC' && !this.form.ruc) {
      this.showModalMessage('Ingresa el número de RUC', true);
      return;
    }
    if (this.form.identificacionTipo === 'PASAPORTE' && !this.form.pasaporte) {
      this.showModalMessage('Ingresa el número de Pasaporte', true);
      return;
    }

    this.saving = true;
    this.cdr.detectChanges();

    try {
      if (this.isEdit) {
        await this.propietarioService.update(this.form.propietarioId, this.form);
        this.modal.hide();
        this.showPageMessage('Propietario actualizado exitosamente', false);
      } else {
        await this.propietarioService.create(this.form);
        this.modal.hide();
        this.showPageMessage('Propietario creado exitosamente', false);
      }
      await this.loadData();
    } catch (err: any) {
      // Error del backend se muestra DENTRO del modal
      this.showModalMessage(err, true);
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  confirmDelete(item: Propietario): void {
    this.deleteTarget = item;
    this.deleteModal = new bootstrap.Modal(document.getElementById('modalDeletePropietario'));
    this.deleteModal.show();
  }

  async deleteItem(): Promise<void> {
    if (!this.deleteTarget) return;
    this.saving = true;
    this.cdr.detectChanges();

    try {
      await this.propietarioService.delete(this.deleteTarget.propietarioId);
      this.deleteModal.hide();
      this.showPageMessage('Propietario eliminado exitosamente', false);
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
    this.pdfService.generarReportePropietarios(this.list);
    this.showPageMessage('PDF generado exitosamente', false);
  }

  /** Mensaje en la página principal (éxito) */
  private showPageMessage(msg: string, isError: boolean): void {
    this.message = msg;
    this.isError = isError;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.message = '';
      this.cdr.detectChanges();
    }, 5000);
  }

  /** Mensaje DENTRO del modal (errores de validación) */
  private showModalMessage(msg: string, isError: boolean): void {
    this.modalMessage = msg;
    this.modalIsError = isError;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.modalMessage = '';
      this.cdr.detectChanges();
    }, 6000);
  }
}

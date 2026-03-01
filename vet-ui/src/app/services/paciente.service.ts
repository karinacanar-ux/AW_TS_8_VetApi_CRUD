import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { Paciente } from '../models/paciente.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PacienteService {

  private apiUrl = `${environment.apiUrl}/Pacientes`;

  constructor(private auth: AuthService) {}

  /** Headers con JWT para cada petición */
  private getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.auth.getToken()}`
    };
  }

  /** Método genérico XMLHttpRequest */
  private request<T>(method: string, url: string, body?: any): Promise<T> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, url, true);

      const headers = this.getHeaders();
      for (const key of Object.keys(headers)) {
        xhr.setRequestHeader(key, headers[key]);
      }

      xhr.onreadystatechange = () => {
        if (xhr.readyState === XMLHttpRequest.DONE) {
          if (xhr.status >= 200 && xhr.status < 300) {
            if (xhr.responseText) {
              resolve(JSON.parse(xhr.responseText));
            } else {
              resolve(null as any);
            }
          } else if (xhr.status === 401) {
            this.auth.logout();
            window.location.href = '/login';
            reject('Sesión expirada. Inicia sesión nuevamente.');
          } else {
            reject(this.parseError(xhr));
          }
        }
      };

      xhr.onerror = () => reject('Error de conexión con el servidor');
      xhr.send(body ? JSON.stringify(body) : null);
    });
  }

  /** Obtener todos los pacientes */
  getAll(): Promise<Paciente[]> {
    return this.request<Paciente[]>('GET', this.apiUrl);
  }

  /** Obtener paciente por ID */
  getById(id: number): Promise<Paciente> {
    return this.request<Paciente>('GET', `${this.apiUrl}/${id}`);
  }

  /** Obtener pacientes por propietario */
  getByPropietario(propietarioId: number): Promise<Paciente[]> {
    return this.request<Paciente[]>('GET', `${this.apiUrl}/por-propietario/${propietarioId}`);
  }

  /** Crear nuevo paciente */
  create(paciente: Paciente): Promise<Paciente> {
    return this.request<Paciente>('POST', this.apiUrl, paciente);
  }

  /** Actualizar paciente */
  update(id: number, paciente: Paciente): Promise<void> {
    return this.request<void>('PUT', `${this.apiUrl}/${id}`, paciente);
  }

  /** Eliminar paciente */
  delete(id: number): Promise<void> {
    return this.request<void>('DELETE', `${this.apiUrl}/${id}`);
  }

  /** Parsear errores del backend */
  private parseError(xhr: XMLHttpRequest): string {
    try {
      const body = JSON.parse(xhr.responseText);
      if (typeof body === 'string') return body;
      if (body.message) return body.message;
      if (body.errors) {
        const msgs: string[] = [];
        for (const key of Object.keys(body.errors)) {
          msgs.push(...body.errors[key]);
        }
        return msgs.join(', ');
      }
      return 'Error en la operación';
    } catch {
      return xhr.responseText || 'Error en la operación';
    }
  }
}

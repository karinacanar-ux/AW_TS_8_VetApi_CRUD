import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl = environment.apiUrl;

  /** Registro de usuario con XMLHttpRequest */
  register(email: string, password: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${this.apiUrl}/Auth/register`, true);
      xhr.setRequestHeader('Content-Type', 'application/json');

      xhr.onreadystatechange = () => {
        if (xhr.readyState === XMLHttpRequest.DONE) {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            reject(this.parseError(xhr));
          }
        }
      };

      xhr.onerror = () => reject('Error de conexión con el servidor');
      xhr.send(JSON.stringify({ email, password }));
    });
  }

  /** Login con XMLHttpRequest */
  login(email: string, password: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${this.apiUrl}/Auth/login`, true);
      xhr.setRequestHeader('Content-Type', 'application/json');

      xhr.onreadystatechange = () => {
        if (xhr.readyState === XMLHttpRequest.DONE) {
          if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            this.saveToken(data.token);
            this.saveEmail(email);
            resolve(data);
          } else {
            reject(this.parseError(xhr));
          }
        }
      };

      xhr.onerror = () => reject('Error de conexión con el servidor');
      xhr.send(JSON.stringify({ email, password }));
    });
  }

  /** Guardar token en sessionStorage */
  saveToken(token: string): void {
    sessionStorage.setItem('jwt_token', token);
  }

  /** Obtener token */
  getToken(): string | null {
    return sessionStorage.getItem('jwt_token');
  }

  /** Guardar email del usuario */
  saveEmail(email: string): void {
    sessionStorage.setItem('user_email', email);
  }

  /** Obtener email del usuario */
  getEmail(): string {
    return sessionStorage.getItem('user_email') || '';
  }

  /** Verificar si el token es válido y no ha expirado */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  /** Cerrar sesión */
  logout(): void {
    sessionStorage.removeItem('jwt_token');
    sessionStorage.removeItem('user_email');
  }

  /** Parsear errores del backend */
  private parseError(xhr: XMLHttpRequest): string {
    try {
      const body = JSON.parse(xhr.responseText);
      if (Array.isArray(body)) return body.join(', ');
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

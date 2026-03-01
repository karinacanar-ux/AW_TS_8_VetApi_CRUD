import { Component, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">

      <!-- ========== LADO IZQUIERDO: Branding ========== -->
      <div class="login-left">
        <div class="login-brand">
          <span class="logo-icon">🐾</span>
          <h1>PetClinic Pro</h1>
          <p>Sistema de Gestión Veterinaria</p>
          <div style="margin-top: 2rem; opacity: 0.7; font-size: 0.9rem;">
            <p>Administra tu clínica de forma<br>profesional y eficiente</p>
          </div>
        </div>
      </div>

      <!-- ========== LADO DERECHO: Formulario ========== -->
      <div class="login-right">
        <div class="login-form-wrapper">

          @if (!isRegister) {
            <h2>Bienvenido</h2>
            <p class="subtitle">Ingresa tus credenciales para acceder</p>
          } @else {
            <h2>Crear Cuenta</h2>
            <p class="subtitle">Registra una nueva cuenta de usuario</p>
          }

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

          <form (ngSubmit)="onSubmit()">

            <div class="form-floating-custom">
              <label>Correo electrónico</label>
              <div class="input-icon">
                <i class="bi bi-envelope"></i>
                <input
                  type="email"
                  class="form-control"
                  [(ngModel)]="email"
                  name="email"
                  placeholder="correo&#64;ejemplo.com"
                  required
                />
              </div>
            </div>

            <div class="form-floating-custom">
              <label>Contraseña</label>
              <div class="input-icon">
                <i class="bi bi-lock"></i>
                <input
                  type="password"
                  class="form-control"
                  [(ngModel)]="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  minlength="6"
                />
              </div>
            </div>

            @if (isRegister) {
              <div class="form-floating-custom">
                <label>Confirmar Contraseña</label>
                <div class="input-icon">
                  <i class="bi bi-lock-fill"></i>
                  <input
                    type="password"
                    class="form-control"
                    [(ngModel)]="confirmPassword"
                    name="confirmPassword"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            }

            <button
              type="submit"
              class="btn btn-primary-custom mt-2"
              [disabled]="loading">
              @if (loading) {
                <span class="spinner-border spinner-border-sm me-2"></span>
              }
              {{ isRegister ? 'Registrarse' : 'Iniciar Sesión' }}
            </button>
          </form>

          <div class="text-center mt-3">
            <a
              href="javascript:void(0)"
              (click)="toggleMode()"
              style="color: var(--primary); font-weight: 500; font-size: 0.9rem; text-decoration: none;">
              {{ isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate' }}
            </a>
          </div>

        </div>
      </div>

    </div>
  `
})
export class LoginComponent {

  email = '';
  password = '';
  confirmPassword = '';
  isRegister = false;
  loading = false;
  message = '';
  isError = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/inicio']);
    }
  }

  toggleMode(): void {
    this.isRegister = !this.isRegister;
    this.message = '';
    this.confirmPassword = '';
    this.cdr.detectChanges();
  }

  async onSubmit(): Promise<void> {
    this.message = '';
    this.cdr.detectChanges();

    if (!this.email || !this.password) {
      this.message = 'Completa todos los campos';
      this.isError = true;
      this.cdr.detectChanges();
      return;
    }

    if (this.isRegister) {
      if (this.password !== this.confirmPassword) {
        this.message = 'Las contraseñas no coinciden';
        this.isError = true;
        this.cdr.detectChanges();
        return;
      }

      this.loading = true;
      this.cdr.detectChanges();
      try {
        await this.auth.register(this.email, this.password);
        this.message = 'Cuenta creada exitosamente. Ahora inicia sesión.';
        this.isError = false;
        this.isRegister = false;
        this.password = '';
        this.confirmPassword = '';
      } catch (err: any) {
        this.message = err;
        this.isError = true;
      } finally {
        this.loading = false;
        this.cdr.detectChanges();
      }
      return;
    }

    // Login
    this.loading = true;
    this.cdr.detectChanges();
    try {
      await this.auth.login(this.email, this.password);
      console.log('Login exitoso, token:', this.auth.getToken());
      // Usar NgZone.run para asegurar que la navegación funcione en zoneless
      this.ngZone.run(() => {
        this.router.navigate(['/inicio']);
      });
    } catch (err: any) {
      console.error('Error login:', err);
      this.message = err;
      this.isError = true;
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <!-- ========== NAVBAR SUPERIOR ========== -->
    <nav class="navbar navbar-expand-lg navbar-petclinic">
      <div class="container-fluid">

        <!-- Brand -->
        <a class="navbar-brand" routerLink="/inicio">
          <span class="brand-icon">🐾</span>
          PetClinic Pro
        </a>

        <!-- Toggler móvil -->
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
          style="border-color: rgba(255,255,255,0.3);">
          <i class="bi bi-list" style="color: white; font-size: 1.5rem;"></i>
        </button>

        <!-- Menú colapsable -->
        <div class="collapse navbar-collapse" id="navbarMain">

          <!-- Links de navegación -->
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-3">
            <li class="nav-item">
              <a class="nav-link"
                 routerLink="/inicio"
                 routerLinkActive="active"
                 [routerLinkActiveOptions]="{exact: true}">
                <i class="bi bi-house-door-fill"></i> Inicio
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link"
                 routerLink="/propietarios"
                 routerLinkActive="active">
                <i class="bi bi-people-fill"></i> Propietarios
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link"
                 routerLink="/pacientes"
                 routerLinkActive="active">
                <i class="bi bi-heart-pulse-fill"></i> Pacientes
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link"
                 routerLink="/reportes"
                 routerLinkActive="active">
                <i class="bi bi-file-earmark-pdf-fill"></i> Reportes PDF
              </a>
            </li>
          </ul>

          <!-- Dropdown usuario -->
          <div class="dropdown">
            <a class="nav-link dropdown-toggle d-flex align-items-center gap-2"
               href="#"
               role="button"
               data-bs-toggle="dropdown"
               aria-expanded="false"
               style="color: white !important;">
              <span class="user-avatar">{{ getUserInitial() }}</span>
              <span style="font-size: 0.85rem; font-weight: 500;">{{ getUserEmail() }}</span>
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <span class="dropdown-item" style="cursor: default; color: var(--gray-500); font-size: 0.8rem;">
                  <i class="bi bi-person-circle"></i> {{ getUserEmail() }}
                </span>
              </li>
              <li><hr class="dropdown-divider"></li>
              <li>
                <a class="dropdown-item text-danger"
                   href="javascript:void(0)"
                   (click)="logout()">
                  <i class="bi bi-box-arrow-right"></i> Cerrar Sesión
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </nav>

    <!-- ========== CONTENIDO PRINCIPAL ========== -->
    <div class="main-content">
      <router-outlet />
    </div>
  `
})
export class LayoutComponent {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  getUserEmail(): string {
    return this.auth.getEmail();
  }

  getUserInitial(): string {
    const email = this.auth.getEmail();
    return email ? email.charAt(0).toUpperCase() : 'U';
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm mb-4">
      <div class="container">
        <a class="navbar-brand fw-bold" routerLink="/catalogo">
          <i class="bi bi-book-half me-2"></i>BiblioTech
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="menuPrincipal">
          <ul class="navbar-nav ms-auto gap-1">
            <li class="nav-item">
              <a class="nav-link" routerLink="/catalogo" routerLinkActive="active fw-semibold">
                <i class="bi bi-grid me-1"></i>Catálogo
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/registrar" routerLinkActive="active fw-semibold">
                <i class="bi bi-plus-circle me-1"></i>Nuevo Préstamo
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/historial" routerLinkActive="active fw-semibold">
                <i class="bi bi-clock-history me-1"></i>Historial
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {}
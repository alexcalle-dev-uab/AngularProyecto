import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Libro } from '../../models/biblioteca.models';

@Component({
  selector: 'app-libro-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card h-100 shadow-sm border-0">
      <div class="card-body d-flex flex-column">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <span class="badge bg-secondary">{{ libro().categoria }}</span>
          <span class="badge"
                [ngClass]="libro().copiasDisponibles > 0 ? 'bg-success' : 'bg-danger'">
            {{ libro().copiasDisponibles > 0 ? 'Disponible' : 'Agotado' }}
          </span>
        </div>

        <h5 class="card-title fw-bold mb-1">{{ libro().titulo }}</h5>
        <p class="text-muted small mb-2">
          <i class="bi bi-person me-1"></i>{{ libro().autor | titlecase }}
        </p>
        <p class="small text-secondary mb-3">ISBN: {{ libro().isbn }}</p>

        <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
          <span class="small fw-semibold">
            Stock: {{ libro().copiasDisponibles | number }} / {{ libro().copiasTotales | number }}
          </span>
          <button
            class="btn btn-sm btn-primary"
            [disabled]="libro().copiasDisponibles === 0"
            (click)="seleccionarLibro.emit(libro())">
            Prestar <i class="bi bi-arrow-right-short"></i>
          </button>
        </div>
      </div>
    </div>
  `
})
export class LibroCardComponent {
  libro = input.required<Libro>();
  seleccionarLibro = output<Libro>();
}
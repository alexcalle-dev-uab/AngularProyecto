import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BibliotecaDbService } from '../../services/biblioteca-db.service';
import { Prestamo } from '../../models/biblioteca.models';

@Component({
  selector: 'app-historial-prestamos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container pb-5">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 class="fw-bold mb-0">Historial de Préstamos</h2>
          <p class="text-muted mb-0">Consulta el estado y gestiona las devoluciones</p>
        </div>

        <div class="d-flex align-items-center gap-2">
          <label class="fw-semibold text-nowrap">Estado:</label>
          <select class="form-select" [(ngModel)]="filtroEstado">
            <option value="Todos">Todos ({{ prestamos.length }})</option>
            <option value="Activo">Activos</option>
            <option value="Devuelto">Devueltos</option>
          </select>
        </div>
      </div>

      @if (cargando) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Cargando préstamos...</span>
          </div>
        </div>
      } @else if (errorCarga) {
        <div class="alert alert-danger text-center">
          <i class="bi bi-exclamation-octagon me-2"></i>{{ errorCarga }}
        </div>
      } @else if (prestamosFiltrados.length === 0) {
        <div class="alert alert-info text-center py-4">
          No hay préstamos registrados con el filtro seleccionado.
          <div class="mt-2">
            <a routerLink="/registrar" class="btn btn-sm btn-primary">Registrar primer préstamo</a>
          </div>
        </div>
      } @else {
        <div class="card shadow-sm border-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>#</th>
                  <th>Libro</th>
                  <th>Estudiante</th>
                  <th>Cant.</th>
                  <th>Fecha Préstamo</th>
                  <th>Estado</th>
                  <th class="text-end">Acción</th>
                </tr>
              </thead>
              <tbody>
                @for (p of prestamosFiltrados; track p.id) {
                  <tr>
                    <td class="fw-bold">#{{ p.id }}</td>
                    <td>{{ p.libroTitulo }}</td>
                    <td>
                      <div>{{ p.nombreEstudiante | titlecase }}</div>
                      <small class="text-muted">{{ p.matricula }}</small>
                    </td>
                    <td>{{ p.cantidad }}</td>
                    <td>{{ p.fechaPrestamo | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td>
                      <span class="badge"
                            [ngClass]="p.estado === 'Activo' ? 'bg-warning text-dark' : 'bg-success'">
                        {{ p.estado }}
                      </span>
                    </td>
                    <td class="text-end">
                      <a [routerLink]="['/prestamos', p.id]" class="btn btn-sm btn-outline-primary">
                        Ver Detalle
                      </a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `
})
export class HistorialPrestamosComponent implements OnInit {
  private dbService = inject(BibliotecaDbService);
  private cdr = inject(ChangeDetectorRef);

  prestamos: Prestamo[] = [];
  filtroEstado: 'Todos' | 'Activo' | 'Devuelto' = 'Todos';
  cargando = true;
  errorCarga = '';

  async ngOnInit() {
    try {
      this.prestamos = await this.dbService.obtenerPrestamos();
    } catch (error) {
      this.errorCarga = error instanceof Error
        ? error.message
        : 'Ocurrió un error inesperado al consultar los préstamos.';
    } finally {
      this.cargando = false;
      this.cdr.markForCheck();
    }
  }

  get prestamosFiltrados(): Prestamo[] {
    if (this.filtroEstado === 'Todos') return this.prestamos;
    return this.prestamos.filter(p => p.estado === this.filtroEstado);
  }
}
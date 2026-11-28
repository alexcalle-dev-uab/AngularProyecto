import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BibliotecaDbService } from '../../services/biblioteca-db.service';
import { Libro } from '../../models/biblioteca.models';
import { LibroCardComponent } from '../libro-card/libro-card.component';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, LibroCardComponent],
  template: `
    <div class="container pb-5">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h2 class="fw-bold mb-0">Catálogo de Biblioteca</h2>
          <p class="text-muted mb-0">Consulta disponibilidad y solicita un préstamo</p>
        </div>
      </div>

      <!-- Filtros combinados (Búsqueda + Categoría) -->
      <div class="card shadow-sm border-0 mb-4">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-12 col-md-7">
              <label class="form-label fw-semibold">Buscar libro o autor</label>
              <div class="input-group">
                <span class="input-group-text"><i class="bi bi-search"></i></span>
                <input
                  type="text"
                  class="form-control"
                  placeholder="Ej. Clean Code, Harari..."
                  [(ngModel)]="textoBusqueda">
              </div>
            </div>
            <div class="col-12 col-md-5">
              <label class="form-label fw-semibold">Filtrar por categoría</label>
              <select class="form-select" [(ngModel)]="categoriaSeleccionada">
                <option value="">Todas las categorías</option>
                <option value="Programación">Programación</option>
                <option value="Ciencia Ficción">Ciencia Ficción</option>
                <option value="Historia">Historia</option>
                <option value="Ciencias">Ciencias</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Listado de tarjetas -->
      @if (cargando) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
        </div>
      } @else if (errorCarga) {
        <div class="alert alert-danger text-center">
          <i class="bi bi-exclamation-octagon me-2"></i>{{ errorCarga }}
        </div>
      } @else if (librosFiltrados.length === 0) {
        <div class="alert alert-warning text-center">
          <i class="bi bi-exclamation-triangle me-2"></i>
          No se encontraron libros que coincidan con tu búsqueda y filtro.
        </div>
      } @else {
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          @for (libro of librosFiltrados; track libro.id) {
            <div class="col">
              <app-libro-card
                [libro]="libro"
                (seleccionarLibro)="irARegistro($event)">
              </app-libro-card>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class CatalogoComponent implements OnInit {
  private dbService = inject(BibliotecaDbService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  libros: Libro[] = [];
  textoBusqueda = '';
  categoriaSeleccionada = '';
  cargando = true;
  errorCarga = '';

  async ngOnInit() {
    try {
      this.libros = await this.dbService.obtenerLibros();
    } catch (error) {
      this.errorCarga = error instanceof Error
        ? error.message
        : 'Ocurrió un error inesperado al consultar los libros.';
    } finally {
      this.cargando = false;
      this.cdr.markForCheck();
    }
  }

  get librosFiltrados(): Libro[] {
    return this.libros.filter(libro => {
      const coincideTexto =
        libro.titulo.toLowerCase().includes(this.textoBusqueda.toLowerCase()) ||
        libro.autor.toLowerCase().includes(this.textoBusqueda.toLowerCase());
      const coincideCategoria =
        this.categoriaSeleccionada === '' || libro.categoria === this.categoriaSeleccionada;
      return coincideTexto && coincideCategoria;
    });
  }

  irARegistro(libro: Libro) {
    this.router.navigate(['/registrar'], { queryParams: { libroId: libro.id } });
  }
}
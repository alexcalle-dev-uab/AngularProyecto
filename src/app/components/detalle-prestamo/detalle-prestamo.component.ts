import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BibliotecaDbService } from '../../services/biblioteca-db.service';
import { Libro, Prestamo } from '../../models/biblioteca.models';

@Component({
  selector: 'app-detalle-prestamo',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container pb-5">
      @if (cargando) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary"></div>
        </div>
      } @else if (errorCarga) {
        <div class="alert alert-danger shadow-sm text-center py-5">
          <h4>No se pudo cargar el préstamo</h4>
          <p>{{ errorCarga }}</p>
          <a routerLink="/historial" class="btn btn-primary mt-2">
            <i class="bi bi-arrow-left me-1"></i>Volver al Historial
          </a>
        </div>
      } @else if (!prestamo) {
        <!-- Manejo de identificador inexistente -->
        <div class="alert alert-danger shadow-sm text-center py-5">
          <i class="bi bi-exclamation-octagon fs-1 d-block mb-2"></i>
          <h4>Préstamo no encontrado</h4>
          <p>El identificador solicitado no existe en los registros de la biblioteca.</p>
          <a routerLink="/historial" class="btn btn-primary mt-2">
            <i class="bi bi-arrow-left me-1"></i>Volver al Historial
          </a>
        </div>
      } @else {
        <div class="row justify-content-center">
          <div class="col-12 col-lg-8">
            <div class="mb-3">
              <a routerLink="/historial" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-arrow-left me-1"></i>Volver al Historial
              </a>
            </div>

            @if (mensajeExito) {
              <div class="alert alert-success">
                <i class="bi bi-check-circle-fill me-2"></i>{{ mensajeExito }}
              </div>
            }

            @if (mensajeError) {
              <div class="alert alert-danger">{{ mensajeError }}</div>
            }

            <div class="card shadow-sm border-0">
              <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                <h4 class="fw-bold mb-0">Detalle del Préstamo #{{ prestamo.id }}</h4>
                <span class="badge fs-6"
                      [ngClass]="prestamo.estado === 'Activo' ? 'bg-warning text-dark' : 'bg-success'">
                  {{ prestamo.estado }}
                </span>
              </div>

              <div class="card-body p-4">
                <div class="row g-3 mb-4">
                  <div class="col-12 col-md-6">
                    <small class="text-muted d-block">Libro Prestado</small>
                    <span class="fs-5 fw-bold">{{ prestamo.libroTitulo }}</span>
                    @if (libroAsociado) {
                      <div class="small text-primary mt-1">
                        Stock actual en biblioteca: <strong>{{ libroAsociado.copiasDisponibles }} / {{ libroAsociado.copiasTotales }}</strong>
                      </div>
                    }
                  </div>
                  <div class="col-12 col-md-6">
                    <small class="text-muted d-block">Cantidad Prestada</small>
                    <span class="fs-5 fw-semibold">{{ prestamo.cantidad }} ejemplar(es)</span>
                  </div>
                  <div class="col-12 col-md-6">
                    <small class="text-muted d-block">Estudiante</small>
                    <span class="fw-semibold">{{ prestamo.nombreEstudiante | titlecase }}</span>
                    <div class="small text-muted">Matrícula: {{ prestamo.matricula }}</div>
                  </div>
                  <div class="col-12 col-md-6">
                    <small class="text-muted d-block">Fecha de Registro</small>
                    <span>{{ prestamo.fechaPrestamo | date:'dd/MM/yyyy HH:mm' }}</span>
                    <div class="small text-muted">
                      Devolución estimada: {{ prestamo.fechaDevolucionEstimada | date:'dd/MM/yyyy' }}
                    </div>
                  </div>

                  @if (prestamo.fechaDevolucionReal) {
                    <div class="col-12">
                      <div class="p-3 bg-light rounded border">
                        <small class="text-success fw-bold d-block">Devolución Procesada el:</small>
                        <span>{{ prestamo.fechaDevolucionReal | date:'dd/MM/yyyy HH:mm:ss' }}</span>
                      </div>
                    </div>
                  }
                </div>

                <!-- Acción de cambio de estado (Devolución) -->
                <div class="border-top pt-3 d-flex justify-content-end">
                  @if (prestamo.estado === 'Activo') {
                    <button class="btn btn-success btn-lg" (click)="registrarDevolucion()" [disabled]="procesando">
                      <i class="bi bi-box-arrow-in-down me-2"></i>Registrar Devolución
                    </button>
                  } @else {
                    <button class="btn btn-secondary" disabled>
                      <i class="bi bi-check2-all me-2"></i>Libro ya devuelto
                    </button>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class DetallePrestamoComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private dbService = inject(BibliotecaDbService);
  private cdr = inject(ChangeDetectorRef);

  prestamo?: Prestamo;
  libroAsociado?: Libro;
  cargando = true;
  procesando = false;
  mensajeExito = '';
  mensajeError = '';
  errorCarga = '';

  async ngOnInit() {
    try {
      const id = Number(this.route.snapshot.paramMap.get('id'));
      if (!isNaN(id) && id > 0) {
        this.prestamo = await this.dbService.obtenerPrestamoPorId(id);
        if (this.prestamo) {
          this.libroAsociado = await this.dbService.obtenerLibroPorId(this.prestamo.libroId);
        }
      }
    } catch (error) {
      this.errorCarga = error instanceof Error
        ? error.message
        : 'Ocurrió un error inesperado al consultar la base de datos.';
    } finally {
      this.cargando = false;
      this.cdr.markForCheck();
    }
  }

  async registrarDevolucion() {
    if (!this.prestamo?.id) return;
    this.mensajeError = '';
    this.procesando = true;

    try {
      this.prestamo = await this.dbService.procesarDevolucion(this.prestamo.id);
      this.libroAsociado = await this.dbService.obtenerLibroPorId(this.prestamo.libroId);
      this.mensajeExito = `Devolución registrada con éxito. Se recuperaron ${this.prestamo.cantidad} ejemplar(es) al inventario.`;
    } catch (error: any) {
      this.mensajeError = error.message || 'No se pudo procesar la devolución.';
    } finally {
      this.procesando = false;
      this.cdr.markForCheck();
    }
  }
}
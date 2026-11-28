import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BibliotecaDbService } from '../../services/biblioteca-db.service';
import { Libro } from '../../models/biblioteca.models';

@Component({
  selector: 'app-registro-prestamo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container pb-5">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-8">
          <div class="card shadow-sm border-0">
            <div class="card-header bg-white py-3">
              <h4 class="fw-bold mb-0"><i class="bi bi-journal-plus me-2 text-primary"></i>Registrar Nuevo Préstamo</h4>
            </div>
            <div class="card-body p-4">

              @if (mensajeError) {
                <div class="alert alert-danger alert-dismissible fade show">
                  <i class="bi bi-x-circle me-2"></i>{{ mensajeError }}
                </div>
              }
              @if (errorCarga) {
                <div class="alert alert-danger">
                  <i class="bi bi-exclamation-octagon me-2"></i>{{ errorCarga }}
                </div>
              }

              <form [formGroup]="prestamoForm" (ngSubmit)="guardarPrestamo()">
                <!-- Selección de Libro -->
                <div class="mb-3">
                  <label class="form-label fw-semibold">Libro a prestar *</label>
                  <select
                    class="form-select"
                    formControlName="libroId"
                    (change)="alCambiarLibro()">
                    <option [ngValue]="null">
                      {{ cargandoLibros ? 'Cargando libros...' : '-- Seleccione un libro disponible --' }}
                    </option>
                    @for (libro of libros; track libro.id) {
                      <option [ngValue]="libro.id" [disabled]="libro.copiasDisponibles === 0">
                        {{ libro.titulo }} ({{ libro.copiasDisponibles }} disponibles)
                      </option>
                    }
                  </select>
                  @if (campoInvalido('libroId')) {
                    <div class="text-danger small mt-1">Debe seleccionar un libro del catálogo.</div>
                  }
                </div>

                <!-- Datos del Estudiante -->
                <div class="row g-3 mb-3">
                  <div class="col-12 col-md-7">
                    <label class="form-label fw-semibold">Nombre completo del estudiante *</label>
                    <input type="text" class="form-control" formControlName="nombreEstudiante" placeholder="Ej. Ana María López">
                    @if (campoInvalido('nombreEstudiante')) {
                      <div class="text-danger small mt-1">Ingrese un nombre válido (mínimo 3 caracteres).</div>
                    }
                  </div>
                  <div class="col-12 col-md-5">
                    <label class="form-label fw-semibold">Matrícula / Código *</label>
                    <input type="text" class="form-control" formControlName="matricula" placeholder="Ej. EST-2026-01">
                    @if (campoInvalido('matricula')) {
                      <div class="text-danger small mt-1">La matrícula es obligatoria (mínimo 4 caracteres).</div>
                    }
                  </div>
                </div>

                <!-- Cantidad y Fecha de devolución -->
                <div class="row g-3 mb-4">
                  <div class="col-12 col-md-6">
                    <label class="form-label fw-semibold">Cantidad de ejemplares *</label>
                    <input type="number" class="form-control" formControlName="cantidad" min="1" [max]="maxCopiasPermitidas">
                    <div class="form-text">
                      @if (libroSeleccionado) {
                        Disponibles: {{ libroSeleccionado.copiasDisponibles }} (Máx. 2 por préstamo)
                      }
                    </div>
                    @if (prestamoForm.get('cantidad')?.errors?.['min'] && prestamoForm.get('cantidad')?.touched) {
                      <div class="text-danger small mt-1">Debe solicitar al menos 1 ejemplar.</div>
                    }
                    @if (prestamoForm.get('cantidad')?.errors?.['max']) {
                      <div class="text-danger small mt-1">
                        La cantidad excede las copias disponibles o el límite de 2 por persona.
                      </div>
                    }
                  </div>

                  <div class="col-12 col-md-6">
                    <label class="form-label fw-semibold">Fecha estimada de devolución *</label>
                    <input type="date" class="form-control" formControlName="fechaDevolucionEstimada" [min]="fechaMinima">
                    @if (campoInvalido('fechaDevolucionEstimada')) {
                      <div class="text-danger small mt-1">Seleccione una fecha de devolución válida.</div>
                    }
                  </div>
                </div>

                <div class="d-flex justify-content-end gap-2">
                  <a routerLink="/catalogo" class="btn btn-outline-secondary">Cancelar</a>
                  <button type="submit" class="btn btn-primary" [disabled]="guardando">
                    @if (guardando) {
                      <span class="spinner-border spinner-border-sm me-1"></span>
                    }
                    Confirmar Préstamo
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegistroPrestamoComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dbService = inject(BibliotecaDbService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  libros: Libro[] = [];
  libroSeleccionado?: Libro;
  mensajeError = '';
  guardando = false;
  cargandoLibros = true;
  errorCarga = '';
  fechaMinima = new Date().toISOString().split('T')[0];

  prestamoForm: FormGroup = this.fb.group({
    libroId: [{ value: null, disabled: true }, Validators.required],
    nombreEstudiante: ['', [Validators.required, Validators.minLength(3)]],
    matricula: ['', [Validators.required, Validators.minLength(4)]],
    cantidad: [1, [Validators.required, Validators.min(1), Validators.max(2)]],
    fechaDevolucionEstimada: ['', Validators.required]
  });

  async ngOnInit() {
    try {
      this.libros = await this.dbService.obtenerLibros();

      // Si viene preseleccionado desde el catálogo
      const libroIdParam = Number(this.route.snapshot.queryParamMap.get('libroId'));
      if (libroIdParam) {
        this.prestamoForm.patchValue({ libroId: libroIdParam });
        this.alCambiarLibro();
      }
    } catch (error) {
      this.errorCarga = error instanceof Error
        ? error.message
        : 'Ocurrió un error inesperado al consultar los libros.';
    } finally {
      this.cargandoLibros = false;
      if (!this.errorCarga) {
        this.prestamoForm.get('libroId')?.enable();
      }
      this.cdr.markForCheck();
    }
  }

  get maxCopiasPermitidas(): number {
    if (!this.libroSeleccionado) return 2;
    return Math.min(2, this.libroSeleccionado.copiasDisponibles);
  }

  alCambiarLibro() {
    const id = Number(this.prestamoForm.get('libroId')?.value);
    this.libroSeleccionado = this.libros.find(l => l.id === id);
    const cantidadCtrl = this.prestamoForm.get('cantidad');

    if (this.libroSeleccionado) {
      cantidadCtrl?.setValidators([
        Validators.required,
        Validators.min(1),
        Validators.max(this.maxCopiasPermitidas)
      ]);
      cantidadCtrl?.updateValueAndValidity();
    }
  }

  campoInvalido(campo: string): boolean {
    const control = this.prestamoForm.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  async guardarPrestamo() {
    this.mensajeError = '';
    if (this.prestamoForm.invalid) {
      this.prestamoForm.markAllAsTouched();
      return;
    }

    const valores = this.prestamoForm.value;
    const libro = this.libros.find(l => l.id === Number(valores.libroId));
    if (!libro) return;

    // Regla adicional: evitar que el mismo estudiante tenga un préstamo activo del mismo libro
    const prestamosExistentes = await this.dbService.obtenerPrestamos();
    const duplicadoActivo = prestamosExistentes.some(
      p => p.libroId === libro.id &&
           p.matricula.trim().toLowerCase() === valores.matricula.trim().toLowerCase() &&
           p.estado === 'Activo'
    );

    if (duplicadoActivo) {
      this.mensajeError = 'Este estudiante ya tiene un préstamo activo de este mismo libro. Debe devolverlo primero.';
      return;
    }

    try {
      this.guardando = true;
      const nuevoId = await this.dbService.registrarPrestamo({
        libroId: libro.id,
        libroTitulo: libro.titulo,
        nombreEstudiante: valores.nombreEstudiante.trim(),
        matricula: valores.matricula.trim().toUpperCase(),
        cantidad: Number(valores.cantidad),
        fechaDevolucionEstimada: valores.fechaDevolucionEstimada
      });

      this.router.navigate(['/prestamos', nuevoId]);
    } catch (error: any) {
      this.mensajeError = error.message || 'Ocurrió un error al registrar el préstamo.';
    } finally {
      this.guardando = false;
    }
  }
}

import { Routes } from '@angular/router';
import { CatalogoComponent } from './components/catalogo/catalogo.component';
import { RegistroPrestamoComponent } from './components/registro-prestamo/registro-prestamo.component';
import { HistorialPrestamosComponent } from './components/historial-prestamos/historial-prestamos.component';
import { DetallePrestamoComponent } from './components/detalle-prestamo/detalle-prestamo.component';

export const routes: Routes = [
  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'catalogo', component: CatalogoComponent },
  { path: 'registrar', component: RegistroPrestamoComponent },
  { path: 'historial', component: HistorialPrestamosComponent },
  { path: 'prestamos/:id', component: DetallePrestamoComponent },
  { path: '**', redirectTo: 'catalogo' }
];

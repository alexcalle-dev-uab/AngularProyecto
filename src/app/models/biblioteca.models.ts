export interface Libro {
  id: number;
  titulo: string;
  autor: string;
  categoria: 'Programación' | 'Ciencia Ficción' | 'Historia' | 'Ciencias';
  isbn: string;
  copiasTotales: number;
  copiasDisponibles: number;
}

export interface Prestamo {
  id?: number; // Autoincremental en IndexedDB
  libroId: number;
  libroTitulo: string;
  nombreEstudiante: string;
  matricula: string;
  cantidad: number;
  fechaPrestamo: string; // ISO string
  fechaDevolucionEstimada: string;
  fechaDevolucionReal?: string;
  estado: 'Activo' | 'Devuelto';
}
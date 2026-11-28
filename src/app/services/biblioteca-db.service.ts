import { Injectable } from '@angular/core';
import { Libro, Prestamo } from '../models/biblioteca.models';

@Injectable({
  providedIn: 'root'
})
export class BibliotecaDbService {
  private dbName = 'BibliotecaDB';
  private dbVersion = 1;
  private dbReady: Promise<IDBDatabase>;

  private readonly librosIniciales: Libro[] = [
    { id: 1, titulo: 'Clean Code', autor: 'robert c. martin', categoria: 'Programación', isbn: '978-0132350884', copiasTotales: 4, copiasDisponibles: 4 },
    { id: 2, titulo: 'Dune', autor: 'frank herbert', categoria: 'Ciencia Ficción', isbn: '978-0441172719', copiasTotales: 3, copiasDisponibles: 3 },
    { id: 3, titulo: 'Sapiens: De animales a dioses', autor: 'yuval noah harari', categoria: 'Historia', isbn: '978-8499926223', copiasTotales: 5, copiasDisponibles: 5 },
    { id: 4, titulo: 'El Pragmatic Programmer', autor: 'andrew hunt', categoria: 'Programación', isbn: '978-0135957059', copiasTotales: 2, copiasDisponibles: 2 },
    { id: 5, titulo: 'Breves respuestas a las grandes preguntas', autor: 'stephen hawking', categoria: 'Ciencias', isbn: '978-8491990437', copiasTotales: 3, copiasDisponibles: 0 }
  ];

  constructor() {
    this.dbReady = this.initDB();
  }

  private initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      // Se ejecuta UNA SOLA VEZ cuando la BD se crea por primera vez
      request.onupgradeneeded = (event: any) => {
        const db: IDBDatabase = event.target.result;

        if (!db.objectStoreNames.contains('libros')) {
          const librosStore = db.createObjectStore('libros', { keyPath: 'id' });
          this.librosIniciales.forEach(libro => librosStore.add(libro));
        }

        if (!db.objectStoreNames.contains('prestamos')) {
          db.createObjectStore('prestamos', { keyPath: 'id', autoIncrement: true });
        }
      };

      request.onsuccess = (event: any) => resolve(event.target.result);
      request.onerror = (event: any) => reject(event.target.error);
    });
  }

  async obtenerLibros(): Promise<Libro[]> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('libros', 'readonly');
      const store = tx.objectStore('libros');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async obtenerLibroPorId(id: number): Promise<Libro | undefined> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('libros', 'readonly');
      const req = tx.objectStore('libros').get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async registrarPrestamo(prestamo: Omit<Prestamo, 'id' | 'estado' | 'fechaPrestamo'>): Promise<number> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['libros', 'prestamos'], 'readwrite');
      const librosStore = tx.objectStore('libros');
      const prestamosStore = tx.objectStore('prestamos');

      const libroReq = librosStore.get(prestamo.libroId);

      libroReq.onsuccess = () => {
        const libro: Libro = libroReq.result;
        if (!libro) {
          reject(new Error('El libro seleccionado no existe.'));
          return;
        }
        if (libro.copiasDisponibles < prestamo.cantidad) {
          reject(new Error(`Stock insuficiente. Solo quedan ${libro.copiasDisponibles} copias.`));
          return;
        }

        // Descontar unidades disponibles
        libro.copiasDisponibles -= prestamo.cantidad;
        librosStore.put(libro);

        // Guardar préstamo
        const nuevoPrestamo: Prestamo = {
          ...prestamo,
          fechaPrestamo: new Date().toISOString(),
          estado: 'Activo'
        };
        const addReq = prestamosStore.add(nuevoPrestamo);
        addReq.onsuccess = () => resolve(addReq.result as number);
      };

      tx.onerror = () => reject(tx.error);
    });
  }

  async obtenerPrestamos(): Promise<Prestamo[]> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('prestamos', 'readonly');
      const req = tx.objectStore('prestamos').getAll();
      req.onsuccess = () => {
        // Ordenar del más reciente al más antiguo
        const lista: Prestamo[] = req.result;
        resolve(lista.sort((a, b) => (b.id || 0) - (a.id || 0)));
      };
      req.onerror = () => reject(req.error);
    });
  }

  async obtenerPrestamoPorId(id: number): Promise<Prestamo | undefined> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('prestamos', 'readonly');
      const req = tx.objectStore('prestamos').get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async procesarDevolucion(prestamoId: number): Promise<Prestamo> {
    const db = await this.dbReady;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['libros', 'prestamos'], 'readwrite');
      const librosStore = tx.objectStore('libros');
      const prestamosStore = tx.objectStore('prestamos');

      const prestamoReq = prestamosStore.get(prestamoId);

      prestamoReq.onsuccess = () => {
        const prestamo: Prestamo = prestamoReq.result;
        if (!prestamo) {
          reject(new Error('Préstamo no encontrado.'));
          return;
        }
        // Regla de negocio: solo puede devolverse una vez
        if (prestamo.estado === 'Devuelto') {
          reject(new Error('Este préstamo ya fue devuelto anteriormente.'));
          return;
        }

        const libroReq = librosStore.get(prestamo.libroId);
        libroReq.onsuccess = () => {
          const libro: Libro = libroReq.result;
          if (libro) {
            // Recuperar unidades prestadas
            libro.copiasDisponibles = Math.min(libro.copiasTotales, libro.copiasDisponibles + prestamo.cantidad);
            librosStore.put(libro);
          }

          prestamo.estado = 'Devuelto';
          prestamo.fechaDevolucionReal = new Date().toISOString();
          prestamosStore.put(prestamo);
          resolve(prestamo);
        };
      };

      tx.onerror = () => reject(tx.error);
    });
  }
}
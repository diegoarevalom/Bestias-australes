// =====================================================
// Bestias Australes — Motor de input
// Abstrae el teclado en acciones del juego.
// =====================================================

const MAPEO = {
  ArrowUp: 'ARRIBA',
  ArrowDown: 'ABAJO',
  ArrowLeft: 'IZQUIERDA',
  ArrowRight: 'DERECHA',
  KeyZ: 'CONFIRMAR',
  Enter: 'CONFIRMAR',
  KeyX: 'CANCELAR',
  Escape: 'CANCELAR',
};

export class Input {
  constructor() {
    this.presionadas = new Set();
    this.recienPresionadas = new Set();

    window.addEventListener('keydown', (e) => {
      const accion = MAPEO[e.code];
      if (!accion) return;
      e.preventDefault();
      if (!this.presionadas.has(accion)) {
        this.recienPresionadas.add(accion);
      }
      this.presionadas.add(accion);
    });

    window.addEventListener('keyup', (e) => {
      const accion = MAPEO[e.code];
      if (accion) this.presionadas.delete(accion);
    });
  }

  // true solo en el frame en que se presionó (para menús)
  fuePresionada(accion) {
    return this.recienPresionadas.has(accion);
  }

  // true mientras se mantiene (para caminar)
  estaPresionada(accion) {
    return this.presionadas.has(accion);
  }

  // llamar al final de cada frame
  limpiarFrame() {
    this.recienPresionadas.clear();
  }
}

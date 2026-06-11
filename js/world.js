// =====================================================
// Bestias Australes — Mundo (overworld)
// Movimiento por grilla, colisiones y encuentros.
// =====================================================

import { MAPA, TILE, SOLIDOS, PASTO_ALTO, POSICION_INICIAL,
         PROBABILIDAD_ENCUENTRO, ENCUENTROS_ZONA } from './data/map.js';
import { crearCriatura } from './data/creatures.js';

const COLORES_TILE = {
  0: '#5a8f3c', // pasto
  1: '#3f7030', // pasto alto
  2: '#2a4a22', // árbol
  3: '#2c5d8f', // agua
  4: '#b09058', // camino
  5: '#7d7d72', // roca
  6: '#5a8f3c', // base de flor
};

export class Mundo {
  constructor() {
    this.jugador = {
      x: POSICION_INICIAL.x,
      y: POSICION_INICIAL.y,
      // posición visual interpolada (en píxeles)
      px: POSICION_INICIAL.x * TILE,
      py: POSICION_INICIAL.y * TILE,
      moviendo: false,
      direccion: 'ABAJO',
    };
    this.cooldownPaso = 0;
    this.animTick = 0;
  }

  actualizar(input, dt) {
    this.animTick += dt;
    const j = this.jugador;

    // Interpolación suave hacia la celda destino
    if (j.moviendo) {
      const destinoX = j.x * TILE;
      const destinoY = j.y * TILE;
      const VEL = 0.14 * dt; // px por ms
      j.px += Math.sign(destinoX - j.px) * Math.min(VEL, Math.abs(destinoX - j.px));
      j.py += Math.sign(destinoY - j.py) * Math.min(VEL, Math.abs(destinoY - j.py));

      if (j.px === destinoX && j.py === destinoY) {
        j.moviendo = false;
        // Al completar un paso: ¿encuentro en pasto alto?
        if (MAPA[j.y][j.x] === PASTO_ALTO && Math.random() < PROBABILIDAD_ENCUENTRO) {
          return { tipo: 'ENCUENTRO', criatura: this.generarSalvaje() };
        }
      }
      return null;
    }

    // Leer dirección
    let dx = 0, dy = 0;
    if (input.estaPresionada('ARRIBA')) { dy = -1; j.direccion = 'ARRIBA'; }
    else if (input.estaPresionada('ABAJO')) { dy = 1; j.direccion = 'ABAJO'; }
    else if (input.estaPresionada('IZQUIERDA')) { dx = -1; j.direccion = 'IZQUIERDA'; }
    else if (input.estaPresionada('DERECHA')) { dx = 1; j.direccion = 'DERECHA'; }

    if (dx !== 0 || dy !== 0) {
      const nx = j.x + dx;
      const ny = j.y + dy;
      const dentro = ny >= 0 && ny < MAPA.length && nx >= 0 && nx < MAPA[0].length;
      if (dentro && !SOLIDOS.has(MAPA[ny][nx])) {
        j.x = nx;
        j.y = ny;
        j.moviendo = true;
      }
    }
    return null;
  }

  generarSalvaje() {
    const total = ENCUENTROS_ZONA.reduce((s, e) => s + e.peso, 0);
    let r = Math.random() * total;
    for (const enc of ENCUENTROS_ZONA) {
      r -= enc.peso;
      if (r <= 0) {
        const nivel = enc.nivelMin +
          Math.floor(Math.random() * (enc.nivelMax - enc.nivelMin + 1));
        return crearCriatura(enc.especie, nivel);
      }
    }
    return crearCriatura('PUDINI', 3);
  }

  dibujar(ctx) {
    // Tiles
    for (let y = 0; y < MAPA.length; y++) {
      for (let x = 0; x < MAPA[0].length; x++) {
        const t = MAPA[y][x];
        ctx.fillStyle = COLORES_TILE[t];
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
        this.decorarTile(ctx, t, x, y);
      }
    }
    this.dibujarJugador(ctx);
  }

  decorarTile(ctx, t, x, y) {
    const px = x * TILE, py = y * TILE;
    switch (t) {
      case 1: { // pasto alto: briznas que se mecen
        ctx.fillStyle = '#2f5a24';
        const sway = Math.sin(this.animTick / 400 + x + y) > 0 ? 1 : 0;
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(px + 4 + i * 7 + sway, py + 6, 3, 14);
        }
        break;
      }
      case 2: // árbol: copa y tronco
        ctx.fillStyle = '#5a3a22';
        ctx.fillRect(px + 9, py + 14, 6, 8);
        ctx.fillStyle = '#356b2a';
        ctx.beginPath();
        ctx.arc(px + 12, py + 9, 9, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 3: { // agua: ondas animadas
        ctx.fillStyle = '#3d72a8';
        const fase = Math.floor(this.animTick / 500 + x) % 2;
        ctx.fillRect(px + 3 + fase * 4, py + 8, 10, 2);
        ctx.fillRect(px + 8 - fase * 4, py + 16, 10, 2);
        break;
      }
      case 5: // roca
        ctx.fillStyle = '#9a9a8c';
        ctx.fillRect(px + 4, py + 8, 16, 12);
        ctx.fillStyle = '#6b6b60';
        ctx.fillRect(px + 6, py + 16, 12, 4);
        break;
      case 6: // flor (copihue estilizado)
        ctx.fillStyle = '#c43a4b';
        ctx.fillRect(px + 9, py + 8, 6, 6);
        ctx.fillStyle = '#356b2a';
        ctx.fillRect(px + 11, py + 14, 2, 6);
        break;
    }
  }

  dibujarJugador(ctx) {
    const { px, py, direccion, moviendo } = this.jugador;
    const paso = moviendo && Math.floor(this.animTick / 130) % 2 === 0 ? 1 : 0;

    // sombra
    ctx.fillStyle = '#00000040';
    ctx.beginPath();
    ctx.ellipse(px + 12, py + 21, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // cuerpo (poncho)
    ctx.fillStyle = '#8a3030';
    ctx.fillRect(px + 6, py + 10, 12, 9);
    ctx.fillStyle = '#d9a05a';
    ctx.fillRect(px + 6, py + 13, 12, 2); // franja del poncho

    // cabeza
    ctx.fillStyle = '#e8b88a';
    ctx.fillRect(px + 7, py + 3, 10, 8);
    // gorro de lana
    ctx.fillStyle = '#3c5c8f';
    ctx.fillRect(px + 6, py + 1, 12, 4);

    // ojos según dirección
    ctx.fillStyle = '#1c1c1c';
    if (direccion === 'ABAJO') {
      ctx.fillRect(px + 9, py + 7, 2, 2);
      ctx.fillRect(px + 13, py + 7, 2, 2);
    } else if (direccion === 'IZQUIERDA') {
      ctx.fillRect(px + 8, py + 7, 2, 2);
    } else if (direccion === 'DERECHA') {
      ctx.fillRect(px + 14, py + 7, 2, 2);
    }
    // (de espaldas no se dibujan ojos)

    // piernas con animación de paso
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(px + 7, py + 19 + paso, 4, 3 - paso);
    ctx.fillRect(px + 13, py + 19 + (1 - paso), 4, 2 + paso);
  }
}

// =====================================================
// Bestias Australes — Punto de entrada
// Game loop con requestAnimationFrame y máquina de
// estados global: TITULO -> MUNDO <-> BATALLA
// =====================================================

import { Input } from './engine/input.js';
import { Mundo } from './world.js';
import { Batalla } from './battle.js';
import { crearCriatura, ESPECIES } from './data/creatures.js';
import { POSICION_INICIAL } from './data/map.js';
import { TILE } from './data/map.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const ANCHO = canvas.width;
const ALTO = canvas.height;

const ESTADOS = { TITULO: 'TITULO', MUNDO: 'MUNDO', BATALLA: 'BATALLA' };

const juego = {
  estado: ESTADOS.TITULO,
  input: new Input(),
  mundo: new Mundo(),
  batalla: null,
  equipo: [crearCriatura('FUMAROL', 5)],
  inventario: { redes: 5 },
  capturas: 0,
  animTick: 0,
};

let ultimoTiempo = performance.now();

function loop(ahora) {
  const dt = Math.min(ahora - ultimoTiempo, 50); // limitar saltos grandes
  ultimoTiempo = ahora;
  juego.animTick += dt;

  actualizar(dt);
  dibujar();

  juego.input.limpiarFrame();
  requestAnimationFrame(loop);
}

function actualizar(dt) {
  switch (juego.estado) {
    case ESTADOS.TITULO:
      if (juego.input.fuePresionada('CONFIRMAR')) {
        juego.estado = ESTADOS.MUNDO;
      }
      break;

    case ESTADOS.MUNDO: {
      const evento = juego.mundo.actualizar(juego.input, dt);
      if (evento?.tipo === 'ENCUENTRO') {
        juego.batalla = new Batalla(juego.equipo, evento.criatura, juego.inventario);
        juego.estado = ESTADOS.BATALLA;
      }
      break;
    }

    case ESTADOS.BATALLA: {
      const fin = juego.batalla.actualizar(juego.input, dt);
      if (fin?.terminada) {
        manejarFinBatalla(fin.resultado);
      }
      break;
    }
  }
}

function manejarFinBatalla(resultado) {
  if (resultado === 'CAPTURA' && juego.equipo.length < 6) {
    juego.equipo.push(juego.batalla.rival);
    juego.capturas++;
  }
  if (resultado === 'VICTORIA') {
    // recompensa simple: curación parcial y una red extra
    juego.batalla.activa.hp = Math.min(
      juego.batalla.activa.hpMax,
      juego.batalla.activa.hp + 8
    );
    juego.inventario.redes++;
  }
  if (resultado === 'DERROTA') {
    // reaparecer curado en el punto inicial
    juego.equipo.forEach((c) => { c.hp = c.hpMax; });
    juego.mundo.jugador.x = POSICION_INICIAL.x;
    juego.mundo.jugador.y = POSICION_INICIAL.y;
    juego.mundo.jugador.px = POSICION_INICIAL.x * TILE;
    juego.mundo.jugador.py = POSICION_INICIAL.y * TILE;
  }
  juego.batalla = null;
  juego.estado = ESTADOS.MUNDO;
}

function dibujar() {
  ctx.clearRect(0, 0, ANCHO, ALTO);

  switch (juego.estado) {
    case ESTADOS.TITULO:
      dibujarTitulo();
      break;
    case ESTADOS.MUNDO:
      juego.mundo.dibujar(ctx);
      dibujarHudMundo();
      break;
    case ESTADOS.BATALLA:
      juego.batalla.dibujar(ctx, ANCHO, ALTO);
      break;
  }
}

function dibujarTitulo() {
  const grad = ctx.createLinearGradient(0, 0, 0, ALTO);
  grad.addColorStop(0, '#10221b');
  grad.addColorStop(1, '#1b3a2d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  // silueta de cordillera
  ctx.fillStyle = '#0c1a14';
  ctx.beginPath();
  ctx.moveTo(0, 260);
  ctx.lineTo(90, 170);
  ctx.lineTo(160, 240);
  ctx.lineTo(250, 140);
  ctx.lineTo(340, 230);
  ctx.lineTo(420, 180);
  ctx.lineTo(ANCHO, 250);
  ctx.lineTo(ANCHO, ALTO);
  ctx.lineTo(0, ALTO);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d97f4a';
  ctx.font = 'bold 34px "Courier New", monospace';
  ctx.fillText('BESTIAS AUSTRALES', ANCHO / 2, 110);

  ctx.fillStyle = '#9fb6a3';
  ctx.font = '14px "Courier New", monospace';
  ctx.fillText('Un RPG de captura de criaturas del sur', ANCHO / 2, 140);

  if (Math.floor(juego.animTick / 500) % 2 === 0) {
    ctx.fillStyle = '#eef3e6';
    ctx.fillText('— Presiona Z para comenzar —', ANCHO / 2, 300);
  }
  ctx.textAlign = 'left';
}

function dibujarHudMundo() {
  const lider = juego.equipo[0];
  ctx.fillStyle = '#10221bcc';
  ctx.beginPath();
  ctx.roundRect(6, 6, 230, 26, 6);
  ctx.fill();

  ctx.fillStyle = '#eef3e6';
  ctx.font = '12px "Courier New", monospace';
  ctx.fillText(
    `${lider.nombre} Nv.${lider.nivel}  PS ${lider.hp}/${lider.hpMax}  Redes ×${juego.inventario.redes}`,
    14, 23
  );
}

// Compatibilidad: roundRect no existe en navegadores antiguos
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}

requestAnimationFrame(loop);

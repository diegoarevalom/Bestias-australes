// =====================================================
// Bestias Australes — Sistema de combate por turnos
// Máquina de estados interna: INTRO -> MENU -> ANIMANDO
// -> TURNO_RIVAL -> ... -> FIN
// =====================================================

import { EFECTIVIDAD, ESPECIES } from './data/creatures.js';

const FASES = {
  INTRO: 'INTRO',
  MENU: 'MENU',
  MENU_MOVIMIENTOS: 'MENU_MOVIMIENTOS',
  MENSAJE: 'MENSAJE',
  FIN: 'FIN',
};

export class Batalla {
  constructor(equipoJugador, salvaje, inventario) {
    this.equipo = equipoJugador;
    this.activa = equipoJugador.find((c) => c.hp > 0);
    this.rival = salvaje;
    this.inventario = inventario; // { redes: n }

    this.fase = FASES.INTRO;
    this.cursorMenu = 0;
    this.cursorMov = 0;
    this.colaMensajes = [`¡Un ${salvaje.nombre} salvaje apareció!`];
    this.alTerminarMensajes = () => { this.fase = FASES.MENU; };
    this.resultado = null; // 'VICTORIA' | 'DERROTA' | 'CAPTURA' | 'HUIDA'
    this.animTick = 0;
  }

  // ---------- LÓGICA ----------

  actualizar(input, dt) {
    this.animTick += dt;

    switch (this.fase) {
      case FASES.INTRO:
      case FASES.MENSAJE:
        if (input.fuePresionada('CONFIRMAR')) {
          this.colaMensajes.shift();
          if (this.colaMensajes.length === 0) this.alTerminarMensajes();
        }
        break;

      case FASES.MENU:
        this.navegarMenu(input, 4, 'cursorMenu');
        if (input.fuePresionada('CONFIRMAR')) this.ejecutarOpcionMenu();
        break;

      case FASES.MENU_MOVIMIENTOS:
        this.navegarMenu(input, this.activa.movimientos.length, 'cursorMov');
        if (input.fuePresionada('CANCELAR')) this.fase = FASES.MENU;
        if (input.fuePresionada('CONFIRMAR')) {
          this.resolverTurno(this.activa.movimientos[this.cursorMov]);
        }
        break;

      case FASES.FIN:
        if (input.fuePresionada('CONFIRMAR')) return { terminada: true, resultado: this.resultado };
        break;
    }
    return null;
  }

  navegarMenu(input, total, propiedad) {
    if (input.fuePresionada('ABAJO')) this[propiedad] = (this[propiedad] + 1) % total;
    if (input.fuePresionada('ARRIBA')) this[propiedad] = (this[propiedad] - 1 + total) % total;
  }

  ejecutarOpcionMenu() {
    switch (this.cursorMenu) {
      case 0: // Luchar
        this.fase = FASES.MENU_MOVIMIENTOS;
        break;
      case 1: // Red Austral (capturar)
        this.intentarCaptura();
        break;
      case 2: // Equipo (cambio simple al primero vivo distinto)
        this.cambiarCriatura();
        break;
      case 3: // Huir
        this.intentarHuida();
        break;
    }
  }

  resolverTurno(movimientoJugador) {
    const mensajes = [];
    const primeroJugador = this.activa.velocidad >= this.rival.velocidad;

    const acciones = primeroJugador
      ? [['JUGADOR', movimientoJugador], ['RIVAL', null]]
      : [['RIVAL', null], ['JUGADOR', movimientoJugador]];

    for (const [quien, mov] of acciones) {
      const atacante = quien === 'JUGADOR' ? this.activa : this.rival;
      const defensor = quien === 'JUGADOR' ? this.rival : this.activa;
      if (atacante.hp <= 0) continue;

      const movimiento = mov ?? this.elegirMovimientoRival();
      mensajes.push(...this.aplicarMovimiento(atacante, defensor, movimiento));

      if (defensor.hp <= 0) {
        mensajes.push(`¡${defensor.nombre} quedó fuera de combate!`);
        break;
      }
    }

    this.mostrarMensajes(mensajes, () => this.evaluarEstado());
  }

  aplicarMovimiento(atacante, defensor, mov) {
    const mensajes = [`${atacante.nombre} usó ${mov.nombre}.`];

    if (Math.random() * 100 > mov.precision) {
      mensajes.push('¡Pero falló!');
      return mensajes;
    }

    const efectividad = EFECTIVIDAD[mov.tipo]?.[defensor.tipo] ?? 1;
    const bonusTipo = atacante.tipo === mov.tipo ? 1.5 : 1;
    const variacion = 0.85 + Math.random() * 0.15;

    const danio = Math.max(1, Math.floor(
      ((((2 * atacante.nivel) / 5 + 2) * mov.poder * (atacante.ataque / defensor.defensa)) / 50 + 2)
      * efectividad * bonusTipo * variacion
    ));

    defensor.hp = Math.max(0, defensor.hp - danio);

    if (efectividad > 1) mensajes.push('¡Es muy eficaz!');
    if (efectividad < 1) mensajes.push('No es muy eficaz...');
    return mensajes;
  }

  elegirMovimientoRival() {
    const movs = this.rival.movimientos;
    return movs[Math.floor(Math.random() * movs.length)];
  }

  intentarCaptura() {
    if (this.inventario.redes <= 0) {
      this.mostrarMensajes(['¡No te quedan Redes Australes!'], () => { this.fase = FASES.MENU; });
      return;
    }
    this.inventario.redes--;

    // Más fácil capturar con poca vida
    const factorVida = 1 - this.rival.hp / this.rival.hpMax; // 0..1
    const probabilidad = 0.25 + factorVida * 0.55;

    if (Math.random() < probabilidad) {
      this.resultado = 'CAPTURA';
      this.mostrarMensajes(
        [`¡Lanzaste una Red Austral!`, `¡${this.rival.nombre} fue capturado!`],
        () => { this.fase = FASES.FIN; }
      );
    } else {
      const mensajes = ['¡Lanzaste una Red Austral!', `¡${this.rival.nombre} escapó de la red!`];
      this.mostrarMensajes(mensajes, () => {
        // El rival ataca tras la captura fallida
        const extra = this.aplicarMovimiento(this.rival, this.activa, this.elegirMovimientoRival());
        this.mostrarMensajes(extra, () => this.evaluarEstado());
      });
    }
  }

  cambiarCriatura() {
    const otra = this.equipo.find((c) => c !== this.activa && c.hp > 0);
    if (!otra) {
      this.mostrarMensajes(['No tienes otra criatura disponible.'], () => { this.fase = FASES.MENU; });
      return;
    }
    this.activa = otra;
    this.mostrarMensajes([`¡Adelante, ${otra.nombre}!`], () => {
      const extra = this.aplicarMovimiento(this.rival, this.activa, this.elegirMovimientoRival());
      this.mostrarMensajes(extra, () => this.evaluarEstado());
    });
  }

  intentarHuida() {
    const probabilidad = this.activa.velocidad >= this.rival.velocidad ? 0.9 : 0.5;
    if (Math.random() < probabilidad) {
      this.resultado = 'HUIDA';
      this.mostrarMensajes(['¡Escapaste sin problemas!'], () => { this.fase = FASES.FIN; });
    } else {
      this.mostrarMensajes(['¡No pudiste escapar!'], () => {
        const extra = this.aplicarMovimiento(this.rival, this.activa, this.elegirMovimientoRival());
        this.mostrarMensajes(extra, () => this.evaluarEstado());
      });
    }
  }

  evaluarEstado() {
    if (this.rival.hp <= 0) {
      this.resultado = 'VICTORIA';
      this.fase = FASES.FIN;
      this.colaMensajes = ['¡Ganaste el combate! (Z para continuar)'];
      this.fase = FASES.MENSAJE;
      this.alTerminarMensajes = () => { this.fase = FASES.FIN; };
      return;
    }
    if (this.activa.hp <= 0) {
      const viva = this.equipo.find((c) => c.hp > 0);
      if (viva) {
        this.activa = viva;
        this.mostrarMensajes([`¡Adelante, ${viva.nombre}!`], () => { this.fase = FASES.MENU; });
      } else {
        this.resultado = 'DERROTA';
        this.mostrarMensajes(['Te quedaste sin criaturas...'], () => { this.fase = FASES.FIN; });
      }
      return;
    }
    this.fase = FASES.MENU;
  }

  mostrarMensajes(mensajes, alTerminar) {
    this.colaMensajes = mensajes;
    this.alTerminarMensajes = alTerminar;
    this.fase = FASES.MENSAJE;
  }

  // ---------- RENDER ----------

  dibujar(ctx, ancho, alto) {
    // Fondo del combate
    const cielo = ctx.createLinearGradient(0, 0, 0, alto);
    cielo.addColorStop(0, '#a8c8e0');
    cielo.addColorStop(0.6, '#d8e8d0');
    cielo.addColorStop(1, '#5a8f3c');
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, ancho, alto);

    // Plataformas
    ctx.fillStyle = '#4a7a32';
    ctx.beginPath();
    ctx.ellipse(350, 150, 75, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(120, 250, 80, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sprites
    this.dibujarSprite(ctx, this.rival, 310, 75, 6);
    this.dibujarSprite(ctx, this.activa, 75, 170, 7);

    // Paneles de información
    this.panelInfo(ctx, this.rival, 14, 14, false);
    this.panelInfo(ctx, this.activa, ancho - 200, 196, true);

    // Caja inferior
    this.cajaInferior(ctx, ancho, alto);
  }

  dibujarSprite(ctx, criatura, x, y, escala) {
    const { sprite, paleta } = ESPECIES[criatura.idEspecie];
    const flotar = Math.sin(this.animTick / 450) * 3;
    for (let fy = 0; fy < sprite.length; fy++) {
      for (let fx = 0; fx < sprite[0].length; fx++) {
        const c = sprite[fy][fx];
        if (!c) continue;
        ctx.fillStyle = paleta[c];
        ctx.fillRect(x + fx * escala, y + fy * escala + flotar, escala, escala);
      }
    }
  }

  panelInfo(ctx, criatura, x, y, mostrarHpNumerico) {
    ctx.fillStyle = '#f5f0dcee';
    ctx.strokeStyle = '#3c5c48';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, 186, mostrarHpNumerico ? 64 : 50, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1c2a1c';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText(`${criatura.nombre}  Nv.${criatura.nivel}`, x + 10, y + 18);

    // Barra de HP
    const ratio = criatura.hp / criatura.hpMax;
    ctx.fillStyle = '#cccccc';
    ctx.fillRect(x + 10, y + 26, 166, 9);
    ctx.fillStyle = ratio > 0.5 ? '#4caf50' : ratio > 0.2 ? '#e8a020' : '#d44';
    ctx.fillRect(x + 10, y + 26, 166 * ratio, 9);

    if (mostrarHpNumerico) {
      ctx.fillStyle = '#1c2a1c';
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText(`${criatura.hp}/${criatura.hpMax} PS`, x + 10, y + 52);
    }
  }

  cajaInferior(ctx, ancho, alto) {
    const cy = alto - 88;
    ctx.fillStyle = '#1b3a2d';
    ctx.strokeStyle = '#d97f4a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(8, cy, ancho - 16, 80, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#eef3e6';
    ctx.font = '14px "Courier New", monospace';

    if (this.fase === FASES.INTRO || this.fase === FASES.MENSAJE || this.fase === FASES.FIN) {
      const texto = this.colaMensajes[0] ??
        (this.resultado === 'DERROTA' ? 'Volverás al inicio del sendero. (Z)' : 'Presiona Z…');
      this.textoMultilinea(ctx, texto, 22, cy + 28, ancho - 44);
      // indicador de "continuar"
      if (Math.floor(this.animTick / 400) % 2 === 0) {
        ctx.fillText('▼', ancho - 34, cy + 66);
      }
      return;
    }

    if (this.fase === FASES.MENU) {
      const opciones = ['LUCHAR', `RED AUSTRAL ×${this.inventario.redes}`, 'EQUIPO', 'HUIR'];
      opciones.forEach((op, i) => {
        const ox = 40 + (i % 2) * 230;
        const oy = cy + 30 + Math.floor(i / 2) * 30;
        if (i === this.cursorMenu) {
          ctx.fillStyle = '#d97f4a';
          ctx.fillText('▶', ox - 20, oy);
        }
        ctx.fillStyle = '#eef3e6';
        ctx.fillText(op, ox, oy);
      });
      return;
    }

    if (this.fase === FASES.MENU_MOVIMIENTOS) {
      this.activa.movimientos.forEach((mov, i) => {
        const ox = 40 + (i % 2) * 230;
        const oy = cy + 30 + Math.floor(i / 2) * 30;
        if (i === this.cursorMov) {
          ctx.fillStyle = '#d97f4a';
          ctx.fillText('▶', ox - 20, oy);
        }
        ctx.fillStyle = '#eef3e6';
        ctx.fillText(`${mov.nombre} [${mov.tipo}]`, ox, oy);
      });
    }
  }

  textoMultilinea(ctx, texto, x, y, anchoMax) {
    const palabras = texto.split(' ');
    let linea = '';
    let ly = y;
    for (const p of palabras) {
      const prueba = linea ? `${linea} ${p}` : p;
      if (ctx.measureText(prueba).width > anchoMax) {
        ctx.fillText(linea, x, ly);
        linea = p;
        ly += 20;
      } else {
        linea = prueba;
      }
    }
    ctx.fillText(linea, x, ly);
  }
}

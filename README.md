# Bestias Australes 🏔️

RPG de captura de criaturas en 2D, construido **desde cero con JavaScript vanilla y Canvas API** — sin frameworks ni motores de juego. Las criaturas y el mundo son diseños originales inspirados en la fauna y el folclore del sur de Chile.

![Estado](https://img.shields.io/badge/estado-en%20desarrollo-orange)
![Stack](https://img.shields.io/badge/stack-JavaScript%20%7C%20Canvas%20API%20%7C%20ES6%20Modules-blue)

## 🎮 Demo

Abre `index.html` en un servidor local (los módulos ES6 requieren HTTP):

```bash
# con Node
npx serve .

# o con PHP
php -S localhost:8000
```

## ✨ Características

- **Mundo explorable** con mapa de tiles, colisiones y movimiento por grilla con interpolación suave
- **Encuentros aleatorios** en pasto alto, con tabla de probabilidades ponderada por especie
- **Combate por turnos** con tipos elementales (Brasa / Marea / Bosque / Común), tabla de efectividad, bonus de afinidad y fórmula de daño basada en stats
- **Sistema de captura** con probabilidad dinámica según la vida restante del rival
- **Equipo de hasta 6 criaturas** con cambio en combate
- **Sprites en pixel art procedural**: cada criatura se define como una matriz 12×12 con paleta propia, renderizada por código (cero assets externos)
- **Animaciones**: pasto que se mece, agua con ondas, sprites flotantes, ciclo de caminata

## 🧠 Decisiones técnicas

| Decisión | Por qué |
|---|---|
| Canvas API puro, sin Phaser/PixiJS | Demostrar dominio de fundamentos: game loop, render, input, estado |
| `requestAnimationFrame` con delta time | Velocidad consistente independiente del framerate |
| Máquina de estados (Título → Mundo ↔ Batalla) | Arquitectura clara y extensible para nuevos estados (menú, tienda) |
| Módulos ES6 separando datos / motor / lógica | Separación de responsabilidades, fácil de testear y extender |
| Sprites como matrices de datos | Contenido versionable en Git, sin binarios |

## 📁 Estructura

```
├── index.html
├── css/style.css
└── js/
    ├── main.js              # game loop y máquina de estados global
    ├── world.js             # overworld: render, movimiento, encuentros
    ├── battle.js            # sistema de combate por turnos
    ├── engine/input.js      # abstracción de teclado
    └── data/
        ├── creatures.js     # especies, stats, movimientos, sprites
        └── map.js           # tilemap, colisiones, tabla de encuentros
```

## 🕹️ Controles

| Tecla | Acción |
|---|---|
| ↑ ↓ ← → | Moverse / navegar menús |
| Z / Enter | Confirmar |
| X / Esc | Cancelar |

## 🗺️ Roadmap

- [ ] Sistema de experiencia y subida de nivel
- [ ] Más zonas con transición entre mapas
- [ ] NPCs y diálogos
- [ ] Guardado en `localStorage`
- [ ] Sonido con Web Audio API
- [ ] Tests unitarios de la fórmula de daño (Vitest)

## 📜 Licencia

MIT — todas las criaturas, nombres y mecánicas son creación original de este proyecto.

---

Desarrollado por **Diego Arévalo** · [LinkedIn](#) · [Portafolio](#)

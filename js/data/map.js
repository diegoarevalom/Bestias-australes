// =====================================================
// Bestias Australes — Mapa del mundo
// Leyenda de tiles:
//   0 pasto    1 pasto alto (encuentros)   2 árbol (sólido)
//   3 agua (sólido)   4 camino de tierra    5 roca (sólido)
//   6 flor decorativa
// =====================================================

export const TILE = 24; // tamaño de cada tile en píxeles

export const SOLIDOS = new Set([2, 3, 5]);
export const PASTO_ALTO = 1;

// Mapa 20 x 15 — "Sendero Valdiviano"
export const MAPA = [
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
  [2,0,0,0,1,1,1,0,0,0,0,0,0,6,0,0,3,3,3,2],
  [2,0,5,0,1,1,1,0,2,2,0,0,0,0,0,0,3,3,3,2],
  [2,0,0,0,1,1,1,0,2,2,0,4,4,4,0,0,3,3,3,2],
  [2,0,0,0,0,0,0,0,0,0,0,4,0,4,0,0,0,3,3,2],
  [2,6,0,4,4,4,4,4,4,4,4,4,0,4,4,0,0,0,0,2],
  [2,0,0,4,0,0,0,0,0,0,0,0,0,0,4,0,1,1,0,2],
  [2,0,0,4,0,1,1,1,1,0,2,2,0,0,4,0,1,1,0,2],
  [2,0,0,4,0,1,1,1,1,0,2,2,0,0,4,4,4,0,0,2],
  [2,0,0,4,0,1,1,1,1,0,0,0,0,0,0,0,4,0,6,2],
  [2,5,0,4,0,0,0,0,0,0,0,5,5,0,0,0,4,0,0,2],
  [2,0,0,4,4,4,4,0,0,0,0,5,5,0,0,0,4,0,0,2],
  [2,0,0,0,0,0,4,4,4,4,4,4,4,4,4,4,4,0,0,2],
  [2,0,6,0,0,0,0,0,0,0,0,0,0,6,0,0,0,0,0,2],
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
];

export const POSICION_INICIAL = { x: 3, y: 12 };

// Probabilidad de encuentro al pisar pasto alto
export const PROBABILIDAD_ENCUENTRO = 0.14;

// Especies salvajes de la zona y sus rangos de nivel
export const ENCUENTROS_ZONA = [
  { especie: 'PUDINI', nivelMin: 3, nivelMax: 5, peso: 35 },
  { especie: 'CULPIX', nivelMin: 3, nivelMax: 5, peso: 30 },
  { especie: 'PINGUEL', nivelMin: 4, nivelMax: 6, peso: 20 },
  { especie: 'FUMAROL', nivelMin: 4, nivelMax: 6, peso: 15 },
];

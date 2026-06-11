// =====================================================
// Bestias Australes — Datos de criaturas y movimientos
// Criaturas 100% originales inspiradas en fauna y
// folclore del sur de Chile.
// =====================================================

export const TIPOS = {
  BRASA: 'BRASA',    // fuego volcánico
  MAREA: 'MAREA',    // agua / costa
  BOSQUE: 'BOSQUE',  // flora valdiviana
  COMUN: 'COMÚN',    // sin afinidad elemental
};

// Tabla de efectividad: atacante -> defensor -> multiplicador
export const EFECTIVIDAD = {
  BRASA:  { BOSQUE: 2, MAREA: 0.5, BRASA: 0.5 },
  MAREA:  { BRASA: 2, BOSQUE: 0.5, MAREA: 0.5 },
  BOSQUE: { MAREA: 2, BRASA: 0.5, BOSQUE: 0.5 },
  'COMÚN': {},
};

export const MOVIMIENTOS = {
  ARANAZO:        { nombre: 'Arañazo',         tipo: 'COMÚN',  poder: 40, precision: 100 },
  EMBESTIDA:      { nombre: 'Embestida',       tipo: 'COMÚN',  poder: 45, precision: 95 },
  CHISPA_VOLCAN:  { nombre: 'Chispa Volcánica',tipo: 'BRASA',  poder: 50, precision: 95 },
  ALIENTO_LAVA:   { nombre: 'Aliento de Lava', tipo: 'BRASA',  poder: 65, precision: 85 },
  CHORRO_AUSTRAL: { nombre: 'Chorro Austral',  tipo: 'MAREA',  poder: 50, precision: 95 },
  OLA_FRIA:       { nombre: 'Ola Fría',        tipo: 'MAREA',  poder: 65, precision: 85 },
  HOJA_NALCA:     { nombre: 'Hoja de Nalca',   tipo: 'BOSQUE', poder: 50, precision: 95 },
  RAIZ_ANTIGUA:   { nombre: 'Raíz Antigua',    tipo: 'BOSQUE', poder: 65, precision: 85 },
};

// Cada criatura tiene un sprite de 12x12 definido como matriz
// de índices en su paleta (0 = transparente).
export const ESPECIES = {
  FUMAROL: {
    nombre: 'Fumarol',
    descripcion: 'Salamandra de los volcanes del sur. Duerme en grietas tibias.',
    tipo: 'BRASA',
    base: { hp: 39, ataque: 52, defensa: 43, velocidad: 65 },
    movimientos: ['ARANAZO', 'CHISPA_VOLCAN', 'ALIENTO_LAVA'],
    paleta: [null, '#d9542b', '#f2a13c', '#7a2912', '#ffe08a'],
    sprite: [
      [0,0,0,0,4,4,0,0,0,0,0,0],
      [0,0,0,4,1,1,4,0,0,0,0,0],
      [0,0,1,1,1,1,1,1,0,0,0,0],
      [0,1,1,2,1,1,2,1,1,0,0,0],
      [0,1,1,1,1,1,1,1,1,0,0,0],
      [0,0,1,1,3,3,1,1,0,0,0,4],
      [0,0,2,2,2,2,2,2,0,0,4,1],
      [0,2,2,2,2,2,2,2,2,0,1,3],
      [0,2,2,0,2,2,0,2,2,1,1,0],
      [0,1,1,0,1,1,0,1,3,3,0,0],
      [0,3,0,0,3,0,0,3,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
    ],
  },
  PINGUEL: {
    nombre: 'Pingüel',
    descripcion: 'Pequeño nadador de las caletas. Su silbido anuncia marea alta.',
    tipo: 'MAREA',
    base: { hp: 44, ataque: 48, defensa: 65, velocidad: 43 },
    movimientos: ['EMBESTIDA', 'CHORRO_AUSTRAL', 'OLA_FRIA'],
    paleta: [null, '#2c5d8f', '#ffffff', '#173049', '#f2b53c'],
    sprite: [
      [0,0,0,0,1,1,1,1,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,0,0,0],
      [0,0,1,1,3,1,1,3,1,1,0,0],
      [0,0,1,1,1,4,4,1,1,1,0,0],
      [0,0,1,1,1,4,4,1,1,1,0,0],
      [0,1,1,2,2,2,2,2,2,1,1,0],
      [0,1,1,2,2,2,2,2,2,1,1,0],
      [0,1,1,2,2,2,2,2,2,1,1,0],
      [0,1,1,2,2,2,2,2,2,1,1,0],
      [0,0,1,2,2,2,2,2,2,1,0,0],
      [0,0,4,4,0,0,0,0,4,4,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
    ],
  },
  PUDINI: {
    nombre: 'Pudini',
    descripcion: 'Cervatillo diminuto del bosque valdiviano. Tímido pero veloz.',
    tipo: 'BOSQUE',
    base: { hp: 45, ataque: 49, defensa: 49, velocidad: 45 },
    movimientos: ['EMBESTIDA', 'HOJA_NALCA', 'RAIZ_ANTIGUA'],
    paleta: [null, '#8a5a33', '#5a8f3c', '#3d2614', '#e8d9a0'],
    sprite: [
      [0,0,2,0,0,0,0,0,2,0,0,0],
      [0,0,2,2,0,0,0,2,2,0,0,0],
      [0,0,0,1,1,1,1,1,0,0,0,0],
      [0,0,1,3,1,1,3,1,1,0,0,0],
      [0,0,1,1,1,1,1,1,1,0,0,0],
      [0,0,0,1,1,4,1,1,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,0,0,0],
      [0,1,1,4,1,1,1,4,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,0,0],
      [0,0,1,1,0,0,0,1,1,0,0,0],
      [0,0,3,3,0,0,0,3,3,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
    ],
  },
  CULPIX: {
    nombre: 'Culpix',
    descripcion: 'Zorro astuto de la estepa. Roba brasas de las fogatas.',
    tipo: 'COMÚN',
    base: { hp: 40, ataque: 56, defensa: 40, velocidad: 70 },
    movimientos: ['ARANAZO', 'EMBESTIDA', 'CHISPA_VOLCAN'],
    paleta: [null, '#c47a3d', '#e8e0d0', '#4a2f1a', '#1c1c1c'],
    sprite: [
      [0,1,0,0,0,0,0,0,0,1,0,0],
      [0,1,1,0,0,0,0,0,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,0,0],
      [0,1,4,1,1,1,1,1,4,1,0,0],
      [0,1,1,1,2,2,2,1,1,1,0,0],
      [0,0,1,2,2,4,2,2,1,0,0,0],
      [0,0,0,1,1,1,1,1,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,0,0,1],
      [0,1,1,1,1,1,1,1,1,1,1,1],
      [0,1,1,0,1,1,1,0,1,1,2,2],
      [0,3,3,0,3,3,3,0,3,3,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
    ],
  },
};

// Niveles y stats: fórmula simple y transparente
export function crearCriatura(idEspecie, nivel) {
  const especie = ESPECIES[idEspecie];
  const stat = (base) => Math.floor((base * 2 * nivel) / 100) + 5;
  const hpMax = Math.floor((especie.base.hp * 2 * nivel) / 100) + nivel + 10;

  return {
    idEspecie,
    nombre: especie.nombre,
    tipo: especie.tipo,
    nivel,
    hpMax,
    hp: hpMax,
    ataque: stat(especie.base.ataque),
    defensa: stat(especie.base.defensa),
    velocidad: stat(especie.base.velocidad),
    movimientos: especie.movimientos.map((id) => ({ id, ...MOVIMIENTOS[id] })),
  };
}

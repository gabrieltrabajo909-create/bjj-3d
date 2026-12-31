// SVG icons (24×24, stroke = currentColor). No emoji: the Pi has no emoji font.
const ICONOS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  nuevo: '<path d="M7 5v14l12-7z"/>',
  personas: '<circle cx="9" cy="7" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6"/><circle cx="17" cy="8" r="2.4"/><path d="M16 14c3 0 5 2 5 5"/>',
  cinto: '<path d="M2 8h20v5H2zM10 7h4v7h-4zM10 14l-4 6M14 14l4 6"/>',
  mapa: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  libro: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  ayuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  historial: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  ver: '<path d="M8 5v14l11-7z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/>',
  ok: '<path d="M5 13l4 4 10-10"/>',
  mal: '<path d="M6 6l12 12M18 6L6 18"/>',
  trofeo: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5c0 3 1 4 3 4M16 6h3c0 3-1 4-3 4M12 13v4M8 20h8"/>',
  coach: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  escudo2: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  // Technique types
  derribo: '<circle cx="15" cy="5" r="2"/><path d="M15 8l-3 5 4 3M12 13l-5-2"/><path d="M3 20h18"/><path d="M19 9v6m0 0l-2-2m2 2l2-2"/>',
  raspado: '<path d="M20 12a8 8 0 0 1-14 5"/><path d="M4 12a8 8 0 0 1 14-5"/><path d="M18 3v4h-4M6 21v-4h4"/>',
  sumision: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.4" fill="currentColor"/>',
  pase: '<path d="M3 18c3-1 5-1 7 0"/><path d="M4 14c4-9 12-9 16-2"/><path d="M20 12l.5-4M20 12l-4-.5"/><path d="M14 18h7"/>',
  espalda: '<circle cx="12" cy="7" r="3"/><path d="M7 21v-5a5 5 0 0 1 10 0v5"/><path d="M4 12c0-5 3-8 8-9M20 12c0-5-3-8-8-9"/><path d="M20 12l-2-2M20 12l1.5-2.5"/>',
  escape: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  transicion: '<path d="M4 9h14l-3-3M20 15H6l3 3"/>',
  guardia: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  control: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  subir: '<path d="M4 18l6-6 4 4 6-9"/><path d="M15 7h5v5"/>',
  reloj: '<path d="M7 3h10M7 21h10M8 3v4l4 5-4 5v4M16 3v4l-4 5 4 5v4"/>',
  rayo: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  engranar: '<path d="M4 12h5M15 12h5"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5"/>',
  mano: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2 7-6 7-3 0-4.500-1.500-6-4l-2-3.500a1.500 1.500 0 0 1 2.500-1.500L8 14"/>',
  pausa: '<path d="M8 5v14M16 5v14" stroke-width="3.500"/>',
  ojo: '<path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3"/>',
  pierna: '<path d="M9 3l1 8-3 6 1 4h8l-1-2-4-1 3-6-1-9"/>',
};
const TIPOS = {
  'Takedown':    { ic: 'derribo',    color: '#f4a261' },
  'Sweep':       { ic: 'raspado',    color: '#4cc9f0' },
  'Submission':  { ic: 'sumision',   color: '#ef476f' },
  'Guard pass':  { ic: 'pase',       color: '#ffd166' },
  'Back take':   { ic: 'espalda',    color: '#b388ff' },
  'Escape':      { ic: 'escape',     color: '#06d6a0' },
  'Transition':  { ic: 'transicion', color: '#a8b8d8' },
  'Guard':       { ic: 'guardia',    color: '#90be6d' },
  'Control':     { ic: 'control',    color: '#f9c74f' },
  'Leg attack':  { ic: 'pierna',     color: '#ff7f51' },
  'Setup':       { ic: 'engranar',   color: '#f7aef8' },
  'Defend':      { ic: 'escudo2',    color: '#4cc9f0' },
  'Hold':        { ic: 'reloj',      color: '#c8b6ff' },
};
function icono(nombre, clase = 'ic') {
  return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre] || ''}</svg>`;
}
function iconoTipo(tipo, clase = 'ict') {
  const t = TIPOS[tipo] || TIPOS.Transition;
  return `<span class="${clase}" style="--c:${t.color}">${icono(t.ic)}</span>`;
}

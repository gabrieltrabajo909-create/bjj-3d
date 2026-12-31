// English / Spanish. English is the default (the game is also for learning the vocabulary).
let IDIOMA = 'en';
try { IDIOMA = JSON.parse(localStorage.getItem('bjj-3d:idioma')) || 'en'; } catch (e) {}
const tr = (en, es) => IDIOMA === 'es' ? es : en;
const dec = s => IDIOMA === 'es' ? s.replace(/(\d)\.(\d)/g, '$1,$2') : s;

// The explanation of a technique in short steps (2 to 4), to follow them in the video
function pasosTexto(txt) {
  let p = txt.replace(/\.$/, '').split(/(?<=[.;:])\s+|,\s+(?=(?:and|then|y|e|después|luego)\s)|,\s+/).map(x => x.replace(/[.;:,]$/, '').trim()).filter(Boolean);
  const largo = x => x.split(' ').length;
  // very short pieces join their neighbour, and never more than four
  for (;;) { let k = -1, m = 1e9; for (let j = 0; j + 1 < p.length; j++) { const n = largo(p[j]) + largo(p[j + 1]); if ((Math.min(largo(p[j]), largo(p[j + 1])) < 4 || p.length > 4) && n < m) { m = n; k = j; } } if (k < 0) break; p.splice(k, 2, p[k] + ', ' + p[k + 1][0].toLowerCase() + p[k + 1].slice(1)); }
  // long pieces with two actions ("lift it and turn") are two steps
  for (let j = 0; j < p.length && p.length < 4; j++) { const m = /^(.*?\S)\s(?:and|y|e)\s(?!(?:the|your|their|a|an|one|both|its|his|her|el|la|las|los|su|sus|tu|tus|un|una|otra|otro|other|knees|hands|rodillas|manos|codos|elbows|back|down|up|con|de|del|al|por|low|heavy|atrás|abajo|arriba|en)\s)(\S+\s.*)$/.exec(p[j]); if (m && largo(m[1]) > 2 && largo(m[2]) > 2) p.splice(j, 1, m[1], m[2]); }
  return p.map(x => x.replace(/,? (and|y)$/, '').replace(/^(and then|and|then|y después|y luego|y|después|luego) /i, '')).map(x => x[0].toUpperCase() + x.slice(1));
}
const nomT = t => tr(t.nombre, t.es[0]), descT = t => tr(t.desc, t.es[1]), tipT = t => tr(t.tip, t.es[2]), defT = t => tr(t.def, t.es[3]);
const nomP = p => tr(POSICIONES[p].nombre, POSICIONES[p].es[0]);
const rolP = (p, rol) => rol === 'n' ? '' : tr(POSICIONES[p][rol], POSICIONES[p].es[rol === 'top' ? 1 : 2]);
const descP = p => tr(POSICIONES[p].desc, POSICIONES[p].es[3]);
const TIPO_ES = { Takedown: 'Derribo', Sweep: 'Raspado', Submission: 'Sumisión', 'Guard pass': 'Pase', 'Back take': 'Toma de espalda', Escape: 'Escape', Transition: 'Transición', Guard: 'Guardia', Control: 'Control', 'Leg attack': 'Ataque a la pierna', Hold: 'Aguantar', Defend: 'Defensa', Setup: 'Preparación' };
const nomTipo = k => tr(k, TIPO_ES[k]);
const FUENTE_ES = {
  GC24: 'Estadísticas del no-gi 2024: 2.495 intentos de sumisión y 329 finalizaciones (15%). Raspados 36%, derribos 31%, pases 24%.',
  IB23: 'Peleas con kimono, solo como panorama general. Mundial IBJJF 2023, cinturones negros adultos, de cuartos a la final: 47 sumisiones; 44,7% estrangulaciones desde la espalda, 21,3% armbars. 36,7% de las peleas terminaron por sumisión.',
  BH: 'Peleas con kimono, solo como panorama general. Estadísticas de BJJ Heroes de los Mundiales IBJJF 2014-2022: entre 26% y 42% de las peleas de negros terminan por sumisión.',
  EST: 'Estimación propia, calibrada con los promedios medidos de cada categoría (derribos 31-37%, raspados 35-36%, pases 23-27%, sumisiones 15-18%).',
  IBJJF: 'Puntos del reglamento IBJJF: derribo 2, raspado 2, rodilla en la panza 2, pase 3, montada 4, espalda 4.',
  GC: 'Promedio de los porcentajes publicados por The Grappling Conjecture en 2023, 2024 y 2025. Derribos 32-37%, raspados 35-36%, pases 23-27%, sumisiones 15-18%.',
  POS: 'Cuántas veces cada posición terminó en sumisión (2023-2025): espalda 35-42%, saddle 16-20%, 50/50 14-18%, montada 8-11%, side control 3-6%, rodilla en la panza 0%.',
  M24: 'Lamas y otros (2024): análisis de Markov del no-gi de élite. Después de tomar la espalda, la probabilidad de ir directo a un intento de sumisión es 0,45, la más alta de todas.',
  FAT: 'Estudios de cansancio: en competencia el lactato sube de unos 4 a 10-15 mmol/L y baja la fuerza de agarre. Muestran QUE uno se cansa; los números exactos de energía del juego son reglas del juego.',
};
const INT = {
  atacar:   { ic: 'sumision',  color: '#ef476f', n: ['Attack', 'Atacar'],   d: ['Go for the finish', 'Buscar la finalización'], no: ['There is no good attack from here. Survive and escape first.', 'Desde acá no hay un buen ataque. Primero sobreviví y escapá.'] },
  avanzar:  { ic: 'subir',     color: '#ffd166', n: ['Progress', 'Avanzar'], d: ['Change to a better position or guard', 'Cambiar a una mejor posición o guardia'], no: ['Nothing to advance to: escape first.', 'No hay a dónde avanzar: primero escapá.'] },
  escapar:  { ic: 'escape',    color: '#06d6a0', n: ['Escape', 'Escapar'],  d: ['Get out of a bad position', 'Salir de una mala posición'], no: ['You are not in a bad position.', 'No estás en una mala posición.'] },
  defender: { ic: 'escudo2',   color: '#4cc9f0', n: ['Defend', 'Defender'], d: ['Make their next move fail', 'Hacer fallar su próximo movimiento'], no: ['', ''] },
  aguantar: { ic: 'reloj',     color: '#c8b6ff', n: ['Hold', 'Aguantar'],   d: ['Rest, or make them carry you', 'Descansar o hacer que te carguen'], no: ['', ''] },
};
const AYUDA = {
  en: `<p>A turn-based jiu-jitsu match. You control one fighter and the computer the other. Every match starts <b>standing</b> and goes through positions until the <b>submission</b> or the last turn.</p>
  <h3>Each turn, decide what you want</h3><div class="leyenda grande" data-int></div>
  <p>Then choose the technique. The success chance is <b>hidden</b>, so you learn to judge it yourself. The <b>%</b> button shows it for that turn. After every choice the <b>coach</b> tells you the chance and if there was something better.</p>
  <h3>Who holds what, and where you are going</h3>
  <p>The <b>numbers on the bodies</b> mark every grip, hook and lock, in the color of the fighter who makes it. The <b>hand</b> button reads them out. The small picture on each move is the position it takes you to. <b>Tap the picture</b> to watch the whole movement with its steps explained (tap a step to jump to it, and the speed button to change it), both when it works and when it fails, and to read why it can work. Tap the name to do it. The <b>i</b> at the top explains the position. Drag to turn the camera, pinch to zoom.</p>
  <h3>My map</h3>
  <p>The techniques with the <b>map</b> mark are the ones in your movement map, with the same names. They come first in every list, and in <b>Techniques</b> the My map button shows only those.</p>
  <h3>The opponent's belt</h3>
  <p>White, blue, purple, brown or black: tap the <b>belt</b> next to the opponent's name to change it. Each belt has its own techniques: a white belt only knows the basics, a brown belt attacks with heel hooks. Higher belts also choose better and execute better.</p>
  <h3>Energy</h3>
  <p>The bar under each name is the energy. Every technique costs energy, and defending one too. Being under mount or side control tires you every turn. A tired fighter attacks worse and defends worse, so <b>holding</b> a good position to wear the opponent down is a real plan. Three holds in a row in the same place is stalling: 2 points for the opponent.</p>
  <h3>Defending and setting up</h3>
  <p><b>Defend</b> makes the opponent's next submission, or next change of position, much less likely. <b>Setups</b> make your own next move more likely, but the opponent plays in between.</p>
  <h3>Points</h3>
  <p>Takedown 2, sweep 2, knee on belly 2, guard pass 3, mount 4, back control 4. A submission wins at once.</p>
  <p class="peq">The chances come from studies and competition statistics where they exist and from estimates where they do not: every technique names its source. Energy amounts are game rules.</p>
  <h3>Technique symbols</h3><div class="leyenda" data-tipos></div>`,
  es: `<p>Una pelea de jiu-jitsu por turnos. Vos controlás a un luchador y la computadora al otro. Siempre se empieza <b>de pie</b> y se pasa por posiciones hasta la <b>sumisión</b> o el último turno.</p>
  <h3>En cada turno, decidí qué querés</h3><div class="leyenda grande" data-int></div>
  <p>Después elegís la técnica. La probabilidad está <b>escondida</b>, para que aprendas a calcularla vos. El botón <b>%</b> la muestra por ese turno. Después de cada elección el <b>entrenador</b> te dice la probabilidad y si había algo mejor.</p>
  <h3>Quién agarra qué, y a dónde vas</h3>
  <p>Los <b>números sobre los cuerpos</b> marcan cada agarre, gancho y candado, con el color del que lo hace. El botón de la <b>mano</b> los explica. La foto chica de cada movimiento es la posición a la que te lleva. <b>Tocá la foto</b> para ver el movimiento entero con sus pasos explicados (tocá un paso para ir a él, y el botón de velocidad para cambiarla), cuando sale y cuando falla, y para leer por qué puede salir. Tocá el nombre para hacerlo. La <b>i</b> de arriba explica la posición. Arrastrá para girar la cámara y pellizcá para acercar.</p>
  <h3>Mi mapa</h3>
  <p>Las técnicas con la marca del <b>mapa</b> son las de tu mapa de movimientos, con los mismos nombres. Aparecen primero en cada lista, y en <b>Técnicas</b> el botón Mi mapa muestra solo esas.</p>
  <h3>El cinturón del rival</h3>
  <p>Blanco, azul, violeta, marrón o negro: tocá el <b>cinturón</b> al lado del nombre del rival para cambiarlo. Cada cinturón tiene sus técnicas: el blanco solo sabe lo básico, el marrón ataca con llaves de talón. Los más altos también eligen mejor y ejecutan mejor.</p>
  <h3>Energía</h3>
  <p>La barra debajo de cada nombre es la energía. Cada técnica gasta energía, y defenderse también. Estar debajo de la montada o de side control te cansa todos los turnos. El que está cansado ataca peor y defiende peor, así que <b>aguantar</b> en una buena posición para cansar al otro es un plan de verdad. Tres veces seguidas en el mismo lugar es falta de combatividad: 2 puntos para el rival.</p>
  <h3>Defender y preparar</h3>
  <p><b>Defender</b> hace mucho menos probable la próxima sumisión, o el próximo cambio de posición, del rival. <b>Preparar</b> hace más probable tu próximo movimiento, pero en el medio juega el otro.</p>
  <h3>Puntos</h3>
  <p>Derribo 2, raspado 2, rodilla en la panza 2, pase 3, montada 4, espalda 4. Una sumisión gana al instante.</p>
  <p class="peq">Las probabilidades salen de estudios y estadísticas de competencia donde existen, y de estimaciones donde no: cada técnica dice su fuente. Las cantidades de energía son reglas del juego.</p>
  <h3>Símbolos de técnicas</h3><div class="leyenda" data-tipos></div>`,
};
// Fixed texts of the page: <tag data-es="...">English</tag>
function aplicarIdioma() {
  document.documentElement.lang = IDIOMA;
  document.querySelectorAll('[data-es]').forEach(el => {
    if (el.dataset.en === undefined) el.dataset.en = el.textContent;
    el.innerHTML = (el.dataset.ic ? icono(el.dataset.ic) : '') + tr(el.dataset.en, el.dataset.es);
  });
  document.querySelectorAll('[data-tes]').forEach(el => { if (el.dataset.ten === undefined) el.dataset.ten = el.title; el.title = tr(el.dataset.ten, el.dataset.tes); el.setAttribute('aria-label', el.title); });
  const a = document.getElementById('textoAyuda'); a.innerHTML = AYUDA[IDIOMA];
  a.querySelector('[data-int]').innerHTML = INTENCIONES.map(k => `<div><span class="ict chico" style="--c:${INT[k].color}">${icono(INT[k].ic)}</span><span><b>${tr(...INT[k].n)}</b>: ${tr(...INT[k].d)}</span></div>`).join('');
  a.querySelector('[data-tipos]').innerHTML = Object.keys(TIPOS).map(k => `<div>${iconoTipo(k, 'ict chico')}${nomTipo(k)}</div>`).join('');
  document.getElementById('bIdioma').innerHTML = `<span class="${IDIOMA === 'en' ? 'on' : ''}">EN</span><span class="${IDIOMA === 'es' ? 'on' : ''}">ES</span>`;
}

// Escena 3D, animaciones y lógica del combate.
(() => {
const SLUG = 'bjj-3d';
const guardar = (k, v) => { try { localStorage.setItem(SLUG + ':' + k, JSON.stringify(v)); } catch (e) {} };
const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(SLUG + ':' + k) ?? 'null') ?? def; } catch (e) { return def; } };
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const VISTA = params.get('vista');

// ---------- Configuración ----------
const COLORES = ['#d62828', '#2a9d3f', '#1d4ed8', '#f4c20d', '#7b2cbf', '#f77f00', '#f1f1f1', '#222222', '#e85d9a', '#00a6a6'];
let personajes = leer('personajes', [
  { nombre: 'Rojo', color: '#d62828', altura: 178, peso: 80, fuerza: 6 },
  { nombre: 'Verde', color: '#2a9d3f', altura: 175, peso: 80, fuerza: 5 },
]);
let ajustes = Object.assign({ modo: 'cpu', dif: 'medio', turnos: 20, pct: 1, pista: 0, vel: 1, calidad: 'alta' }, leer('ajustes', {}));
const AUTO = params.has('auto');
if (AUTO) Object.assign(ajustes, { modo: 'demo', vel: 8 });

// ---------- Escena ----------
const cont = $('escena');
const renderer = new THREE.WebGLRenderer({ antialias: ajustes.calidad === 'alta', powerPreference: 'high-performance', preserveDrawingBuffer: !!VISTA });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, ajustes.calidad === 'alta' ? 1.5 : 1));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = ajustes.calidad === 'alta';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
cont.appendChild(renderer.domElement);
const escena = new THREE.Scene();
escena.background = new THREE.Color('#0f1729');
escena.fog = new THREE.Fog('#0f1729', 9, 18);
const camara = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .05, 50);
camara.position.set(2.4, 1.9, 2.8);
const controles = new THREE.OrbitControls(camara, renderer.domElement);
controles.enableDamping = true; controles.minDistance = 1.2; controles.maxDistance = 8; controles.maxPolarAngle = Math.PI * .49;
controles.target.set(0, .4, 0);

escena.add(new THREE.HemisphereLight('#dfe8ff', '#30261c', .75));
const sol = new THREE.DirectionalLight('#fff6e8', .95);
sol.position.set(3, 6, 4); sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 15 });
escena.add(sol);
const relleno = new THREE.DirectionalLight('#9fb8ff', .35); relleno.position.set(-4, 3, -3); escena.add(relleno);

// Tatami
(function tatami() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d');
  const n = 8, t = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const borde = i === 0 || j === 0 || i === n - 1 || j === n - 1;
    g.fillStyle = borde ? '#b8322a' : ((i + j) % 2 ? '#2f6f4f' : '#2c6a4b');
    g.fillRect(i * t, j * t, t, t);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.strokeRect(i * t + 1.5, j * t + 1.5, t - 3, t - 3);
  }
  const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; escena.add(piso);
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#1a2238', roughness: 1 }));
  fondo.rotation.x = -Math.PI / 2; fondo.position.y = -.01; escena.add(fondo);
})();

const luch = [0, 1].map(i => new Luchador(escena, personajes[i]));

addEventListener('resize', () => { camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// ---------- Poses y animación ----------
// top: índice del luchador que está arriba (o el "A" en posiciones neutras).
function estPose(clave, top) {
  const pose = POSES[clave];
  if (!pose) throw new Error('Falta la pose ' + clave);
  const roles = pose.A ? ['A', 'B'] : ['T', 'B'];
  const t = top == null ? 0 : top;
  const asign = { [roles[0]]: luch[t], [roles[1]]: luch[1 - t] };
  const r = resolverPose(pose, asign);
  const out = [];
  out[t] = r[roles[0]]; out[1 - t] = r[roles[1]];
  return out;
}

let actual = estPose('pie', 0);
let tweens = [];
let golpeteo = null;   // { quien, t0 } la mano que golpea el piso al rendirse
let reloj = performance.now();

function animar(destino, dur = 1.2, arco = .12) {
  const desde = actual.map(copiarEst);
  if (AUTO) { actual = destino.map(copiarEst); return Promise.resolve(); }
  return new Promise(res => tweens.push({ desde, destino, t: 0, dur: dur / ajustes.vel, arco, res }));
}
const esperar = ms => new Promise(r => setTimeout(r, AUTO ? 0 : ms / ajustes.vel));
function intermedio(destino, k) { return actual.map((e, i) => mezclar(e, destino[i], k, 0)); }

function bucle(ahora) {
  const dt = Math.min(.05, (ahora - reloj) / 1000); reloj = ahora;
  if (tweens.length) {
    const tw = tweens[0];
    tw.t += dt / tw.dur;
    const k = Math.min(1, tw.t);
    actual = tw.desde.map((e, i) => mezclar(e, tw.destino[i], k, tw.arco));
    if (k >= 1) { actual = tw.destino.map(copiarEst); tweens.shift(); tw.res(); }
  }
  const tiempo = ahora / 1000;
  for (let i = 0; i < 2; i++) {
    const e = copiarEst(actual[i]);
    e.col[0] += Math.sin(tiempo * 1.7 + i * 2) * 1.6;           // respiración
    e.cue[1] += Math.sin(tiempo * .6 + i) * 3;
    if (golpeteo && golpeteo.quien === i) {
      const k = Math.abs(Math.sin((tiempo - golpeteo.t0) * 9));
      e.obj.md = e.obj.md.clone(); e.obj.md.y += k * .12;
      e.obj.mi = e.obj.mi.clone(); e.obj.mi.y += k * .05;
    }
    luch[i].aplicar(e);
  }
  // La cámara sigue suavemente el centro de los dos cuerpos
  const centro = luch[0].M.pecho.p.clone().add(luch[1].M.pecho.p).multiplyScalar(.5);
  centro.y = Math.max(.25, Math.min(1, centro.y * .8));
  controles.target.lerp(centro, .04);
  controles.update();
  renderer.render(escena, camara);
  requestAnimationFrame(bucle);
}

// ---------- Modo vista (para capturas): ?vista=gc&top=0&cam=x,y,z ----------
if (VISTA) {
  document.body.classList.add('vista');
  const top = params.has('top') ? +params.get('top') : 0;
  actual = estPose(VISTA, top);
  if (params.get('cam')) camara.position.set(...params.get('cam').split(',').map(Number));
  for (let i = 0; i < 2; i++) luch[i].aplicar(actual[i]);
  const c = luch[0].M.pecho.p.clone().add(luch[1].M.pecho.p).multiplyScalar(.5);
  controles.target.set(c.x, Math.max(.25, c.y * .8), c.z); controles.update();
  const pintar = () => { renderer.render(escena, camara); requestAnimationFrame(pintar); };
  pintar();
  return;
}

// ---------- Probabilidades y valor de cada decisión ----------
const posActual = () => POSICIONES[estado.pos];
function rolDe(i, st = estado) { return POSICIONES[st.pos].neutral ? 'n' : (st.top === i ? 'top' : 'bot'); }
function opcionesPara(pos, rol) { return TECNICAS.filter(t => t.desde.includes(pos) && t.rol === rol); }
function probabilidad(t, i) {
  const a = personajes[i], b = personajes[1 - i];
  const df = (a.fuerza - b.fuerza) / 3, dw = (a.peso - b.peso) / 20, dh = (a.altura - b.altura) / 15;
  const lg = Math.log(t.p / (1 - t.p)) + (t.m.f || 0) * df + (t.m.w || 0) * dw + (t.m.h || 0) * dh;
  return Math.max(.03, Math.min(.97, 1 / (1 + Math.exp(-lg))));
}
// Resultado de una técnica: nueva posición y quién queda arriba.
function resultado(t, i, exito, st = estado) {
  if (exito) {
    if (t.a === 'SUB') return { sub: true };
    return { pos: t.a, top: POSICIONES[t.a].neutral ? null : (t.up === 'yo' ? i : 1 - i) };
  }
  if (!t.fallo) return { pos: st.pos, top: st.top };
  return { pos: t.fallo.a, top: POSICIONES[t.fallo.a].neutral ? null : (t.fallo.up === 'yo' ? i : 1 - i) };
}

// Iteración de valor (juego de suma cero por turnos alternados): V[i][pos][rol] = valor para el que ataca.
const VAL_SUB = 20, GAMMA = .9;
let V = null;
function valorEstado(i, pos, top) { const rol = POSICIONES[pos].neutral ? 'n' : (top === i ? 'top' : 'bot'); return V[i][pos][rol] || 0; }
function qTecnica(t, i, st = estado) {
  const p = probabilidad(t, i), j = 1 - i;
  const ok = resultado(t, i, true, st), ko = resultado(t, i, false, st);
  const vOk = ok.sub ? VAL_SUB : t.pts + GAMMA * -valorEstado(j, ok.pos, ok.top);
  const vKo = GAMMA * -valorEstado(j, ko.pos, ko.top);
  return p * vOk + (1 - p) * vKo;
}
function calcularValores() {
  V = [{}, {}];
  for (const i of [0, 1]) for (const pos in POSICIONES) V[i][pos] = { n: 0, top: 0, bot: 0 };
  for (let it = 0; it < 250; it++) {
    for (const i of [0, 1]) for (const pos in POSICIONES) {
      const roles = POSICIONES[pos].neutral ? ['n'] : ['top', 'bot'];
      for (const rol of roles) {
        const top = rol === 'n' ? null : (rol === 'top' ? i : 1 - i);
        const ops = opcionesPara(pos, rol);
        if (!ops.length) continue;
        V[i][pos][rol] = Math.max(...ops.map(t => qTecnica(t, i, { pos, top })));
      }
    }
  }
}

// ---------- Estado del combate ----------
let estado, ocupado = false;
function nuevoCombate() {
  tweens = []; golpeteo = null;
  estado = { pos: 'pie', top: null, turno: 0, activo: 0, pts: [0, 0], fin: false, dec: { total: 0, mejor: 0, buenas: 0 }, hist: [] };
  calcularValores();
  $('log').innerHTML = '';
  animar(estPose('pie', 0), .9).then(() => {});
  actualizarMarcador();
  iniciarTurno();
}

function humano(i) { return ajustes.modo === '2j' || (ajustes.modo === 'cpu' && i === 0); }

function actualizarMarcador() {
  for (const i of [0, 1]) {
    $('n' + i).textContent = personajes[i].nombre;
    $('c' + i).style.background = personajes[i].color;
    $('p' + i).textContent = estado.pts[i];
  }
  const P = posActual();
  let txt = P.nombre;
  if (!P.neutral) txt += ' · ' + personajes[estado.top].nombre + ' arriba';
  $('posNombre').textContent = txt;
  $('turnoTxt').textContent = `Turno ${Math.min(estado.turno + 1, ajustes.turnos)} de ${ajustes.turnos}`;
}

function descRol(i) {
  const P = posActual();
  if (P.neutral) return P.nombre;
  return P.nombre + ' — ' + (estado.top === i ? P.top : P.bot);
}

function iniciarTurno() {
  if (estado.fin) return;
  if (estado.turno >= ajustes.turnos) return terminarPorPuntos();
  actualizarMarcador();
  const i = estado.activo;
  const ops = opcionesPara(estado.pos, rolDe(i));
  $('panelTitulo').textContent = humano(i) ? `Turno de ${personajes[i].nombre}: elegí tu movimiento` : `${personajes[i].nombre} está pensando…`;
  $('panelTitulo').style.color = personajes[i].color === '#222222' ? '#ccc' : personajes[i].color;
  $('panelSub').textContent = descRol(i) + '. ' + posActual().desc;
  pintarOpciones(ops, i, humano(i));
  if (!humano(i)) setTimeout(() => turnoCPU(i, ops), AUTO ? 0 : 1100 / ajustes.vel);
}

function textoResultado(t, i) {
  if (t.a === 'SUB') return 'Sumisión: gana el combate';
  const r = resultado(t, i, true);
  let s = '→ ' + POSICIONES[r.pos].nombre;
  if (!POSICIONES[r.pos].neutral) s += r.top === i ? ' (arriba)' : ' (abajo)';
  return s;
}
function textoFallo(t, i) {
  if (!t.fallo) return 'si falla: te quedás igual';
  const r = resultado(t, i, false);
  return 'si falla: ' + POSICIONES[r.pos].nombre + (POSICIONES[r.pos].neutral ? '' : (r.top === i ? ' arriba' : ' abajo'));
}

function pintarOpciones(ops, i, activo) {
  const cont = $('opciones'); cont.innerHTML = '';
  const qs = ops.map(t => qTecnica(t, i));
  const mejor = Math.max(...qs);
  ops.map((t, k) => ({ t, q: qs[k] })).sort((a, b) => probabilidad(b.t, i) - probabilidad(a.t, i)).forEach(({ t, q }) => {
    const p = probabilidad(t, i);
    const b = document.createElement('button');
    b.className = 'op' + (ajustes.pista && activo && Math.abs(q - mejor) < 1e-9 ? ' pista' : '');
    b.disabled = !activo;
    b.innerHTML = `<span class="n">${t.nombre}</span><span class="pct">${ajustes.pct ? Math.round(p * 100) + '%' : '?'}</span>
      <span class="tipo">${t.tipo}${t.pts ? ' · +' + t.pts + ' pts' : ''}</span><span class="tipo">${FUENTES[t.src].corto}</span>
      ${ajustes.pct ? `<span class="barrita"><i style="width:${p * 100}%"></i></span>` : ''}
      <span class="info">${textoResultado(t, i)} · ${textoFallo(t, i)}</span>`;
    b.title = t.desc;
    b.onclick = () => jugar(i, t);
    cont.appendChild(b);
  });
}

function turnoCPU(i, ops) {
  if (estado.fin) return;
  if (ocupado) return setTimeout(() => turnoCPU(i, ops), 500);
  const qs = ops.map(t => qTecnica(t, i));
  let elegida;
  if (ajustes.dif === 'dificil') elegida = ops[qs.indexOf(Math.max(...qs))];
  else {
    const temp = ajustes.dif === 'facil' ? 8 : 1.5;
    const mx = Math.max(...qs), w = qs.map(q => Math.exp((q - mx) / temp));
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    while (r > w[k]) { r -= w[k]; k++; }
    elegida = ops[Math.min(k, ops.length - 1)];
  }
  jugar(i, elegida);
}

function log(html, clase = '') {
  const d = document.createElement('div'); d.className = clase; d.innerHTML = html;
  $('log').prepend(d);
}
function mensaje(txt, ms = 1800) {
  const m = $('mensaje'); m.textContent = txt; m.classList.add('ver');
  clearTimeout(mensaje.t); mensaje.t = setTimeout(() => m.classList.remove('ver'), ms / ajustes.vel);
}

function evaluar(i, t) {
  const ops = opcionesPara(estado.pos, rolDe(i));
  const lista = ops.map(o => ({ o, q: qTecnica(o, i) })).sort((a, b) => b.q - a.q);
  const mejor = lista[0], q = lista.find(x => x.o === t).q, dif = mejor.q - q;
  const puesto = lista.findIndex(x => x.o === t) + 1;
  estado.dec.total++;
  let txt;
  if (dif < 1e-6) { estado.dec.mejor++; estado.dec.buenas++; txt = '★ ¡La mejor opción en esta posición!'; }
  else if (dif < 1.2) { estado.dec.buenas++; txt = `Muy buena (puesto ${puesto} de ${lista.length}). La mejor era: ${mejor.o.nombre}.`; }
  else if (dif < 3) txt = `Aceptable (puesto ${puesto} de ${lista.length}). La mejor era: ${mejor.o.nombre}.`;
  else txt = `Mala elección (puesto ${puesto} de ${lista.length}). La mejor era: ${mejor.o.nombre}.`;
  return txt;
}

async function jugar(i, t) {
  if (ocupado || estado.fin) return;
  ocupado = true;
  pintarOpciones(opcionesPara(estado.pos, rolDe(i)), i, false);
  const nom = personajes[i].nombre;
  const p = probabilidad(t, i);
  const evalTxt = humano(i) ? evaluar(i, t) : null;
  const exito = Math.random() < p;
  if (AUTO) console.log('JUGADA', estado.turno, i, t.id, exito);
  const r = resultado(t, i, exito);
  mensaje(`${nom}: ${t.nombre}…`, 1400);

  if (exito && r.sub) {
    const pose = t.anim ? estPose(t.anim, estado.top) : actual;
    await animar(pose, 1.5, .1);
    golpeteo = { quien: 1 - i, t0: performance.now() / 1000 };
    log(`<b>${nom}</b>: ${t.nombre} — <b>¡${personajes[1 - i].nombre} se rinde!</b>`, 'bien');
    if (evalTxt) log(evalTxt, 'eval');
    mensaje(`¡Sumisión! ${t.nombre}`, 2600);
    await esperar(2400);
    golpeteo = null;
    return terminar(i, `${nom} gana por sumisión (${t.nombre}).`);
  }

  // Animación del intento
  const destinoExito = t.a === 'SUB' ? (t.anim ? estPose(t.anim, estado.top) : actual) : estPose(t.a, resultado(t, i, true).top);
  if (exito) {
    await animar(destinoExito, 1.4, .14);
    estado.pts[i] += t.pts;
    log(`<b>${nom}</b>: ${t.nombre} — <b>¡sale bien!</b>${t.pts ? ' +' + t.pts + ' pts' : ''} (${Math.round(p * 100)}%)`, 'bien');
    mensaje(`¡${t.nombre}!${t.pts ? ' +' + t.pts : ''}`, 1600);
  } else {
    await animar(intermedio(destinoExito, t.a === 'SUB' ? .6 : .45), .8, .1);
    await animar(estPose(r.pos, r.top), .9, .1);
    log(`<b>${nom}</b>: ${t.nombre} — falla (${Math.round(p * 100)}%)${r.pos !== estado.pos || r.top !== estado.top ? ', termina en ' + POSICIONES[r.pos].nombre : ''}.`, 'mal');
    mensaje(`${t.nombre}: falló`, 1500);
  }
  if (evalTxt) log(evalTxt, 'eval');
  estado.hist.push({ i, t: t.id, exito });
  estado.pos = r.pos; estado.top = r.top;
  estado.turno++; estado.activo = 1 - i;
  ocupado = false;
  actualizarMarcador();
  iniciarTurno();
}

function terminarPorPuntos() {
  const [a, b] = estado.pts;
  if (a === b) return terminar(null, `Empate ${a} a ${b}.`);
  const g = a > b ? 0 : 1;
  terminar(g, `${personajes[g].nombre} gana por puntos, ${Math.max(a, b)} a ${Math.min(a, b)}.`);
}

function terminar(ganador, texto) {
  estado.fin = true; ocupado = false;
  actualizarMarcador();
  $('opciones').innerHTML = '';
  $('panelTitulo').textContent = 'Fin del combate';
  $('finTitulo').textContent = ganador == null ? 'Empate' : `¡Ganó ${personajes[ganador].nombre}!`;
  const d = estado.dec;
  let html = `<p>${texto}</p>`;
  if (d.total) html += `<p>Tus decisiones: <b>${d.mejor}</b> de ${d.total} fueron la mejor opción (${Math.round(100 * d.mejor / d.total)}%), y ${d.buenas} fueron buenas o mejores.</p>`;
  html += `<p class="peq">Consejo: activá la <b>pista</b> en Ajustes para ver la mejor técnica de cada posición, o mirá la biblioteca de técnicas.</p>`;
  $('finTexto').innerHTML = html;
  setTimeout(() => $('mFin').classList.add('ver'), 600);
  console.log('FIN', JSON.stringify({ ganador, texto, pts: estado.pts, hist: estado.hist.map(h => h.t + (h.exito ? '+' : '-')).join(' ') }));
  if (AUTO) setTimeout(() => { cerrar('mFin'); nuevoCombate(); }, 300);
}

// ---------- Personajes ----------
function pintarFichas() {
  const f = $('fichas'); f.innerHTML = '';
  personajes.forEach((pj, i) => {
    const d = document.createElement('div'); d.className = 'ficha';
    d.innerHTML = `<label>Nombre</label><input type="text" maxlength="14" value="${pj.nombre.replace(/"/g, '')}">
      <label>Color</label><div class="colores">${COLORES.map(c => `<button data-c="${c}" style="background:${c}" class="${c === pj.color ? 'sel' : ''}" title="${c}"></button>`).join('')}<input type="color" value="${pj.color}" title="Otro color"></div>
      <label>Altura: <b class="vA">${pj.altura} cm</b></label><input type="range" min="150" max="205" value="${pj.altura}" class="rA">
      <label>Peso: <b class="vP">${pj.peso} kg</b></label><input type="range" min="50" max="130" value="${pj.peso}" class="rP">
      <label>Fuerza: <b class="vF">${pj.fuerza} / 10</b></label><input type="range" min="1" max="10" value="${pj.fuerza}" class="rF">`;
    const aplicar = () => { luch[i].configurar(pj); guardar('personajes', personajes); if (estado) { calcularValores(); actualizarMarcador(); if (!estado.fin && !ocupado) iniciarTurno(); } };
    d.querySelector('input[type=text]').oninput = e => { pj.nombre = e.target.value.trim() || (i ? 'Verde' : 'Rojo'); aplicar(); };
    d.querySelectorAll('.colores button').forEach(b => b.onclick = () => { pj.color = b.dataset.c; d.querySelectorAll('.colores button').forEach(x => x.classList.toggle('sel', x === b)); aplicar(); });
    d.querySelector('input[type=color]').oninput = e => { pj.color = e.target.value; aplicar(); };
    for (const [cl, k, u] of [['A', 'altura', ' cm'], ['P', 'peso', ' kg'], ['F', 'fuerza', ' / 10']]) {
      d.querySelector('.r' + cl).oninput = e => { pj[k] = +e.target.value; d.querySelector('.v' + cl).textContent = pj[k] + u; aplicar(); };
    }
    f.appendChild(d);
  });
}

// ---------- Biblioteca ----------
function pintarTecnicas() {
  const sel = $('selPos');
  if (!sel.options.length) {
    sel.innerHTML = '<option value="">Todas las posiciones</option>' + Object.entries(POSICIONES).map(([k, p]) => `<option value="${k}">${p.nombre}</option>`).join('');
    sel.onchange = pintarTecnicas;
    $('fuentes').innerHTML = Object.values(FUENTES).map(f => `<p><b>${f.corto}:</b> ${f.largo}</p>`).join('');
  }
  const filtro = sel.value;
  const lista = TECNICAS.filter(t => !filtro || t.desde.includes(filtro));
  $('cuentaTec').textContent = `${lista.length} técnicas (de ${TECNICAS.length})`;
  $('tablaTec').innerHTML = lista.map(t => {
    const P = POSICIONES[t.desde[0]];
    const rol = t.rol === 'n' ? '' : ` (${t.rol === 'top' ? 'arriba' : 'abajo'})`;
    const res = t.a === 'SUB' ? 'Sumisión' : POSICIONES[t.a].nombre;
    return `<tr><td><b>${t.nombre}</b><div class="peq">${t.desc}<br>Fuente: ${FUENTES[t.src].corto}</div></td><td>${P.nombre}${rol}</td><td>${res}</td>
      <td class="num">${Math.round(t.p * 100)}%</td><td class="num">${t.pts || ''}</td><td><button data-ver="${t.id}">▶ Ver</button></td></tr>`;
  }).join('');
  $('tablaTec').querySelectorAll('[data-ver]').forEach(b => b.onclick = () => verTecnica(TECNICAS.find(t => t.id === b.dataset.ver)));
}

async function verTecnica(t) {
  if (ocupado) return;
  ocupado = true;
  cerrar('mTecnicas');
  const i = 0, pos = t.desde[0];
  const top = POSICIONES[pos].neutral ? null : (t.rol === 'top' ? i : 1 - i);
  mensaje(`${t.nombre} (${personajes[i].nombre})`, 2500);
  await animar(estPose(pos, top), 1);
  await esperar(400);
  if (t.a === 'SUB') {
    await animar(t.anim ? estPose(t.anim, top) : actual, 1.5);
    golpeteo = { quien: 1 - i, t0: performance.now() / 1000 };
    await esperar(1800); golpeteo = null;
  } else {
    await animar(estPose(t.a, POSICIONES[t.a].neutral ? null : (t.up === 'yo' ? i : 1 - i)), 1.4, .14);
  }
  await esperar(900);
  if (estado && !estado.fin) await animar(estPose(estado.pos, estado.top), 1);
  ocupado = false;
}

// ---------- Menús ----------
function abrir(id) { $(id).classList.add('ver'); }
function cerrar(id) { $(id).classList.remove('ver'); }
$('bNuevo').onclick = () => { if (!ocupado) nuevoCombate(); };
$('bPersonajes').onclick = () => { pintarFichas(); abrir('mPersonajes'); };
$('bPersOk').onclick = () => cerrar('mPersonajes');
$('bTecnicas').onclick = () => { pintarTecnicas(); abrir('mTecnicas'); };
$('bTecOk').onclick = () => cerrar('mTecnicas');
$('bAyuda').onclick = () => abrir('mAyuda');
$('bAyOk').onclick = () => { cerrar('mAyuda'); guardar('vioAyuda', 1); };
$('bOtra').onclick = () => { cerrar('mFin'); nuevoCombate(); };
$('bVerTec').onclick = () => { cerrar('mFin'); pintarTecnicas(); abrir('mTecnicas'); };
$('bAjustes').onclick = () => {
  for (const k of ['modo', 'dif', 'turnos', 'pct', 'pista', 'vel', 'calidad']) $('a' + k[0].toUpperCase() + k.slice(1)).value = String(ajustes[k]);
  abrir('mAjustes');
};
$('bAjOk').onclick = () => {
  const antes = ajustes.calidad;
  for (const k of ['modo', 'dif', 'turnos', 'pct', 'pista', 'vel', 'calidad']) {
    const v = $('a' + k[0].toUpperCase() + k.slice(1)).value;
    ajustes[k] = ['turnos', 'pct', 'pista', 'vel'].includes(k) ? +v : v;
  }
  guardar('ajustes', ajustes);
  cerrar('mAjustes');
  if (antes !== ajustes.calidad) location.reload();
  if (!estado.fin && !ocupado) iniciarTurno();
};
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m && m.id !== 'mFin') m.classList.remove('ver'); }));

nuevoCombate();
requestAnimationFrame(bucle);
if (!leer('vioAyuda', 0) && !AUTO) abrir('mAyuda');
addEventListener('error', e => console.log('ERROR', e.message, e.filename, e.lineno));
addEventListener('unhandledrejection', e => console.log('ERROR', e.reason && e.reason.stack));
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
})();

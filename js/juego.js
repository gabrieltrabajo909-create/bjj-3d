addEventListener('error', e => console.log('ERROR', e.message, e.filename, e.lineno));
addEventListener('unhandledrejection', e => console.log('ERROR', e.reason && (e.reason.stack || e.reason)));
// Escena 3D, animaciones y lógica del combate.
cargarModelo().then(() => cargarMujoco().catch(e => console.log('ERROR mujoco', e && (e.stack || e)))).then(() => {
document.body.classList.remove('cargando');
const SLUG = 'bjj-3d';
const guardar = (k, v) => { try { localStorage.setItem(SLUG + ':' + k, JSON.stringify(v)); } catch (e) {} };
const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(SLUG + ':' + k) ?? 'null') ?? def; } catch (e) { return def; } };
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const VISTA = params.get('vista');

// ---------- Configuración ----------
const COLORES = ['#d62828', '#2a9d3f', '#1d4ed8', '#f4c20d', '#7b2cbf', '#f77f00', '#f1f1f1', '#222222', '#e85d9a', '#00a6a6'];
let personajes = leer('personajes', [
  { nombre: 'Red', color: '#d62828', altura: 178, peso: 80, fuerza: 6 },
  { nombre: 'Green', color: '#2a9d3f', altura: 175, peso: 80, fuerza: 5 },
]);
for (const pj of personajes) pj.nombre = ({ Rojo: 'Red', Verde: 'Green' })[pj.nombre] || pj.nombre;
let ajustes = Object.assign({ modo: 'cpu', dif: 'medio', turnos: 20, pct: 1, pista: 0, vel: 1, calidad: 'alta' }, leer('ajustes', {}));
const AUTO = params.has('auto');
if (AUTO) Object.assign(ajustes, { modo: 'demo', vel: 8 });
if (params.has('vel')) ajustes.vel = +params.get('vel');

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
if (innerWidth < innerHeight) camara.position.multiplyScalar(1.02);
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

function ajustarCamara() { camara.aspect = innerWidth / innerHeight; camara.fov = camara.aspect < 1 ? 62 : 45; camara.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }
addEventListener('resize', ajustarCamara); ajustarCamara();
// Shift the image so the fighters are centred in the part of the screen the panel leaves free.
let offX = 0, offY = 0;
function encuadre() {
  const pn = document.getElementById('panel');
  let ox = 0, oy = 0;
  if (pn && !document.body.classList.contains('vista')) {
    const r = pn.getBoundingClientRect();
    if (innerWidth <= 760) oy = innerHeight / 2 - (56 + r.top) / 2;
    else ox = innerWidth / 2 - r.left / 2;
  }
  offX += (ox - offX) * .08; offY += (oy - offY) * .08;
  camara.setViewOffset(innerWidth, innerHeight, offX, offY, innerWidth, innerHeight);
}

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

// Gira y mueve (sobre el piso) un estado de destino para que quede lo más cerca posible del actual:
// así una transición no hace que los cuerpos se crucen ni "teletransporten" por el tatami.
function alinear(destino, origen) {
  const pts = (ests) => ests.flatMap((e, i) => { const M = luch[i].marcos(e); return [[M.pelvis.p, 2], [M.pecho.p, 1.5], [M.cabeza.p, 1]]; });
  const A = pts(origen), B = pts(destino);
  let W = 0; const ca = V3(), cb = V3();
  A.forEach(([p, w], k) => { ca.addScaledVector(p, w); cb.addScaledVector(B[k][0], w); W += w; });
  ca.divideScalar(W); cb.divideScalar(W);
  let sc = 0, ss = 0;
  A.forEach(([p, w], k) => {
    const ax = p.x - ca.x, az = p.z - ca.z, bx = B[k][0].x - cb.x, bz = B[k][0].z - cb.z;
    sc += w * (ax * bx + az * bz); ss += w * (ax * bz - az * bx);
  });
  const th = Math.atan2(ss, sc), c = Math.cos(th), sn = Math.sin(th);
  const rot = v => V3(v.x * c + v.z * sn, v.y, -v.x * sn + v.z * c);
  const t = V3(ca.x, 0, ca.z).sub(rot(V3(cb.x, 0, cb.z)));
  // No salirse del tatami: el centro de la lucha queda a menos de 1,6 m del medio
  const centro = V3(ca.x, 0, ca.z), r = centro.length();
  if (r > 1.6) t.addScaledVector(centro, (1.6 - r) / r);
  const qy = new THREE.Quaternion().setFromAxisAngle(ARRIBA, th);
  return destino.map(e => {
    const o = copiarEst(e);
    o.p = rot(e.p).add(t); o.q = qy.clone().multiply(e.q);
    for (const k in e.obj) { o.obj[k] = rot(e.obj[k]).add(t); o.polo[k] = rot(e.polo[k]); }
    return o;
  });
}

let actual = estPose('pie', 0);
let tweens = [];
let golpeteo = null;   // { quien, t0 } la mano que golpea el piso al rendirse
let reloj = performance.now();
const sim = MJ ? new Simulador(luch) : null;
const inercia = [new Inercia(), new Inercia()];

// ---------- Rolling as a unit (sweeps, upa) ----------
// Two people holding each other roll over one shoulder TOGETHER. The path turns the pair 180° about the long axis of the
// fighter who ends on top, while each body changes from the old position to the new one inside that turning frame.
function rumbo(e) {   // horizontal direction a body "points to": where the head is (lying) or where it looks (upright, leaning)
  const up = V3(0, 1, 0).applyQuaternion(e.q), fr = V3(0, 0, 1).applyQuaternion(e.q);
  const v = fr.y > .5 ? up : up.multiplyScalar(1 - Math.max(0, up.y)).add(fr.y < -.5 ? V3() : fr);
  v.y = 0; return v.normalize();
}
function planRodar(desde, destino, i, lado = 1, recoge = 1) {
  const h = rumbo(desde[i]), g = rumbo(destino[i]);
  const yaw = new THREE.Quaternion().setFromAxisAngle(ARRIBA, Math.atan2(h.x, h.z) - Math.atan2(g.x, g.z));
  const centro = es => es[0].p.clone().add(es[1].p).multiplyScalar(.5);
  const ca = centro(desde), cb = centro(destino), al = V3(0, 1, 0).cross(h).multiplyScalar(.45 * lado);
  const ct = ca.clone().add(al); ct.y = cb.y;
  const lim = Math.hypot(ct.x, ct.z); if (lim > 1.6) { ct.x *= 1.6 / lim; ct.z *= 1.6 / lim; }
  const mover = (e, f, r) => { const o = copiarEst(e); o.p = f(e.p); o.q = r.clone().multiply(e.q); for (const k in e.obj) { o.obj[k] = f(e.obj[k]); o.polo[k] = e.polo[k].clone().applyQuaternion(r); } return o; };
  const fin = destino.map(e => mover(e, v => v.clone().sub(cb).applyQuaternion(yaw).add(ct), yaw));
  const giro = a => new THREE.Quaternion().setFromAxisAngle(h, -a * lado), inv = giro(-Math.PI);
  const A = desde.map(e => mover(e, v => v.clone().sub(ca), new THREE.Quaternion()));
  const B = fin.map(e => mover(e, v => v.clone().sub(ct).applyQuaternion(inv), inv));
  return { destino: fin, en: k => {
    const s = k * k * (3 - 2 * k), r = giro(Math.PI * s), c = ca.clone().lerp(ct, s);
    const out = A.map((e, j) => mover(mezclar(e, B[j], k, 0, { recoge, lado }), v => v.clone().applyQuaternion(r).add(c), r));
    // nobody below the mat: the pair rises together as it goes over the shoulder
    let baja = 0;
    out.forEach((e, j) => { const M = luch[j].marcos(e); for (const p of [M.pelvis.p, M.pecho.p, M.cabeza.p]) baja = Math.max(baja, .12 - p.y); });
    if (k > 0 && k < 1) out.forEach(e => { e.p.y += baja; for (const q in e.obj) e.obj[q].y += baja; });
    return out;
  } };
}
// camino: { recoge, lado, arco, rueda } of the technique; quien = fighter who does it (for rolls as a pair)
// While being taken down or swept, a person loses control of the body and falls with their own weight (0 = limp, 1 = full control)
const CAIDA = new Set(['Takedown', 'Sweep']);
const control = (t, i, k) => { const a = [1, 1]; if (t && CAIDA.has(t.tipo)) a[1 - i] = k < .15 ? 1 - k * 4.3 : k < .7 ? .35 : Math.min(1, .35 + (k - .7) * 2.2); return a; };
const NORMAL = { recoge: 1, lado: 1, arco: .12, rueda: 0 };
function trayecto(desde, destino, c = NORMAL, quien = 0) {
  if (c.rueda) return planRodar(desde, destino, quien, c.lado, c.recoge);
  const fin = alinear(destino, desde);
  return { destino: fin, en: k => desde.map((e, i) => mezclar(e, fin[i], k, c.arco, c)) };
}
function animar(destino, dur = 1.2, arco = .12, camino = null, quien = 0, tec = null) {
  if (AUTO) { actual = alinear(destino, actual).map(copiarEst); return Promise.resolve(); }
  const plan = trayecto(tweens.length ? tweens[tweens.length - 1].destino : actual, destino, camino || { ...NORMAL, arco }, quien);
  return new Promise(res => tweens.push({ destino: plan.destino, en: plan.en, t: 0, dur: dur / ajustes.vel, res, ayuda: k => control(tec, quien, k) }));
}
const esperar = ms => new Promise(r => setTimeout(r, AUTO ? 0 : ms / ajustes.vel));
function intermedio(destino, k) { const d = alinear(destino, actual); return actual.map((e, i) => mezclar(e, d[i], k, 0)); }

let ayuda = [1, 1], zoomManual = false;
renderer.domElement.addEventListener('wheel', () => { zoomManual = true; }, { passive: true });
renderer.domElement.addEventListener('touchstart', e => { if (e.touches.length > 1) zoomManual = true; }, { passive: true });
function bucle() {
  if (!tweens.length) ayuda = [1, 1];
  const ahora = performance.now();
  const dt = Math.min(.05, (ahora - reloj) / 1000); reloj = ahora;
  if (tweens.length) {
    const tw = tweens[0];
    tw.t += dt / tw.dur;
    const k = Math.min(1, tw.t);
    actual = tw.en(k); ayuda = tw.ayuda(k);
    if (k >= 1) { actual = tw.destino.map(copiarEst); tweens.shift(); tw.res(); }
  }
  const tiempo = ahora / 1000;
  const cmd = [];
  for (let i = 0; i < 2; i++) {
    const e = copiarEst(actual[i]);
    e.col[0] += Math.sin(tiempo * 1.7 + i * 2) * 1.6;           // respiración
    e.cue[1] += Math.sin(tiempo * .6 + i) * 3;
    if (golpeteo && golpeteo.quien === i) {
      const k = Math.abs(Math.sin((tiempo - golpeteo.t0) * 9));
      e.obj.md = e.obj.md.clone(); e.obj.md.y += k * .12;
      e.obj.mi = e.obj.mi.clone(); e.obj.mi.y += k * .05;
    }
    cmd.push(sim ? e : copiarEst(inercia[i].paso(e, dt, personajes[i].peso)));
  }
  const J = resolverContactos(cmd, luch);
  for (let i = 0; i < 2; i++) luch[i].aplicar(cmd[i], J[i]);
  if (sim) { sim.paso(luch.map(L => sim.referencia(L)), dt, ayuda); sim.dibujar(); }
  // La cámara sigue suavemente el centro de los dos cuerpos
  const centro = luch[0].B.Spine2.getWorldPosition(V3()).add(luch[1].B.Spine2.getWorldPosition(V3())).multiplyScalar(.5);
  centro.y = Math.max(.25, Math.min(1, centro.y * .8));
  controles.target.lerp(centro, .04);
  if (!zoomManual) {
    const alto = Math.max(...[0, 1].map(i => luch[i].B.Head.getWorldPosition(V3()).y));
    const quiere = (innerWidth < innerHeight ? 3.1 : 2.7) + Math.max(0, Math.min(1, (alto - .7) / .9)) * .8;
    const d = camara.position.clone().sub(controles.target), L = d.length();
    camara.position.copy(controles.target).addScaledVector(d, 1 + (quiere / L - 1) * .03);
  }
  controles.update();
  encuadre();
  renderer.render(escena, camara);
  requestAnimationFrame(bucle);
}

// ---------- Modo vista (para capturas): ?vista=gc&top=0&cam=x,y,z ----------
if (VISTA) {
  document.body.classList.add('vista');
  const top = params.has('top') ? +params.get('top') : 0;
  actual = estPose(VISTA, top);
  if (params.get('a')) {   // transición: ?vista=gc&top=0&a=montada&top2=1&k=0.5
    const b = estPose(params.get('a'), params.has('top2') ? +params.get('top2') : top);
    actual = actual.map((e, i) => mezclar(e, alinear(b, actual)[i], +params.get('k'), .14));
  }
  if (params.get('cam')) camara.position.set(...params.get('cam').split(',').map(Number));
  const encuadrar = () => { const c = luch[0].B.Spine2.getWorldPosition(V3()).add(luch[1].B.Spine2.getWorldPosition(V3())).multiplyScalar(.5); controles.target.set(c.x, Math.max(.25, c.y * .8), c.z); controles.update(); };
  const plantar = est => { const e = est.map(copiarEst), J = resolverContactos(e, luch); return luch.map((L, i) => { L.aplicar(e[i], J[i]); return MJ && sim.referencia(L); }); };
  if (MJ && params.get('fis') !== '0') {   // simulate the way from another position (default: standing) and let it settle
    const desde = estPose(params.get('desde') || 'pie', params.has('dtop') ? +params.get('dtop') : params.get('desde') ? top : 0), hasta = alinear(actual, desde);
    const seg = +(params.get('seg') || 2.5), t0 = performance.now(); let pasos = 0, peor = '';
    let pr = null;
    if (params.get('desde')) { const p0 = estPose('pie', 0), h0 = alinear(desde, p0); desde.splice(0, 2, ...h0); hasta.splice(0, 2, ...alinear(actual, desde)); for (let t = 0; t < .7; t += .02) sim.paso(plantar(desde), .02); }
    const cam = params.get('tec') ? TECNICAS.find(t => t.id === params.get('tec')).camino : undefined;
    pr = trayecto(desde, estPose(VISTA, top), cam, +(params.get('quien') || 0)); hasta.splice(0, 2, ...pr.destino);
    for (let t = 0; t < seg; t += .02) { const refs = plantar(pr.en(Math.min(1, t / 1.5))); pasos += sim.paso(refs, .02); }
    const ms = (performance.now() - t0) / pasos;
    console.log('MEDIDA', VISTA, sim.medir(plantar(hasta)), '| ms/step', ms.toFixed(2));
    sim.dibujar();
  } else plantar(actual);
  encuadrar();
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

// ---------- Batch test: ?lote=1 (or ids) simulates techniques and logs the numbers; ?busca=1 also tries every way to move ----------
if (params.has('lote') || params.has('busca') || params.has('cadena')) {
  const plantar = est => { const e = est.map(copiarEst), J = resolverContactos(e, luch); return luch.map((L, i) => { L.aplicar(e[i], J[i]); return sim.referencia(L); }); };
  const correr = (pl, dur, extra, tec, quien) => { for (let t = 0; t < dur + extra; t += .02) { const k = Math.min(1, t / dur); sim.paso(plantar(pl.en(k)), .02, control(tec, quien, k)); } return pl.destino; };
  const probar = (t, c, v = 0) => {
    const pos = t.desde[0], top = POSICIONES[pos].neutral ? null : (t.rol === 'top' ? 0 : 1);
    sim.construir(luch);
    let e = estPose(pos, top === null ? 0 : top);
    // v: imperfect starts (bodies shifted, hands and feet out of place), as in a real match
    if (v) { const z = k => .09 * Math.sin(k * 12.9 + v * 78.2); e = e.map((x, i) => { const o = copiarEst(x); o.p.x += z(i); o.p.z += z(i + 3); o.p.y += .03; for (const [n, k] of ['mi', 'md', 'pi', 'pd'].entries()) { o.obj[k].x += z(i * 4 + n) * 1.6; o.obj[k].z += z(i * 4 + n + 9) * 1.6; } return o; }); }
    correr({ en: () => e }, .7, 0); sim.libre = 0;
    for (const k of t.claves) e = correr(trayecto(e, estPose(k, POSES[k].A ? 0 : top), undefined, 0), .75, 0);
    const dest = t.a === 'SUB' ? (t.anim ? estPose(t.anim, top) : e) : estPose(t.a, resultado(t, 0, true, { pos, top }).top);
    e = correr(trayecto(e, dest, c, 0), 1.5, .8, t, 0);
    const r = plantar(e);
    return { nota: sim.nota(r), txt: pos + '>' + (t.anim || t.a) + ' libre ' + sim.libre.toFixed(1) + ' ' + sim.medir(r) };
  };
  if (params.has('cadena')) {   // ?cadena=N: N techniques in a row, successes and failures, nothing is reset in between
    let sem = +(params.get('semilla') || 7); const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    let e = estPose('pie', 0), st = { pos: 'pie', top: null }, i = 0; sim.construir(luch); correr({ en: () => e }, .5, 0);
    const suma = [], peores = [];
    for (let n = 0; n < +params.get('cadena'); n++) {
      const rol = POSICIONES[st.pos].neutral ? 'n' : st.top === i ? 'top' : 'bot', ops = TECNICAS.filter(t => t.desde.includes(st.pos) && t.rol === rol);
      const t = ops[Math.floor(azar() * ops.length)], exito = azar() < .6;
      let r = resultado(t, i, exito, st);
      const ok = t.a === 'SUB' ? (t.anim ? estPose(t.anim, st.top) : e) : estPose(t.a, resultado(t, i, true, st).top);
      sim.libre = 0;
      if (exito) e = correr(trayecto(e, ok, t.camino, i), 1.5, .5, t, i);
      else { const d = alinear(ok, e), m = e.map((x, j) => mezclar(x, d[j], .45, 0)); e = correr(trayecto(e, m), .8, 0); e = correr(trayecto(e, estPose(r.pos, r.top)), 1, .6); }
      const nota = sim.nota(plantar(e)); suma.push(nota);
      const linea = `${n} ${st.pos}/${st.top} ${t.id}/${i} ${exito ? 'ok' : 'falla'} > ${r.sub ? 'SUB' : r.pos} nota ${nota.toFixed(0)} libre ${sim.libre.toFixed(1)} ${sim.medir(plantar(e))}`;
      if (nota > 60) peores.push(linea);
      if (r.sub) { r = { pos: 'pie', top: null }; e = correr(trayecto(e, estPose('pie', 0)), 1.5, .8); }
      st = r; i = 1 - i;
    }
    suma.sort((a, b) => a - b); peores.slice(0, 40).forEach(l => console.log('PEOR', l));
    console.log('CADENA mediana', suma[suma.length >> 1].toFixed(0), 'p90', suma[Math.floor(suma.length * .9)].toFixed(0), 'max', suma[suma.length - 1].toFixed(0), 'malas', suma.filter(x => x > 60).length, 'de', suma.length, 'reinicios', sim.fallas || 0);
    console.log('LISTO'); return;
  }
  const solo = params.get('lote') || params.get('busca');
  const pausa = () => new Promise(r => setTimeout(r));
  (async () => {
    for (const t of TECNICAS) {
      if (solo !== '1' && !solo.split(',').includes(t.id)) continue;
      if (params.has('lote')) { const r = probar(t, t.camino); console.log('LOTE', t.id, r.txt, '| nota', r.nota.toFixed(0)); await pausa(); continue; }
      let mejor = null;
      const cambia = !POSICIONES[t.desde[0]].neutral && t.a !== 'SUB' && !POSICIONES[t.a].neutral && (t.rol === 'bot') === (t.up === 'yo');
      for (const rueda of cambia ? [0, 1] : [0]) for (const recoge of [1, 0, .5]) for (const lado of [1, -1]) for (const arco of rueda ? [.14] : [.14, .3]) {
        const cc = { rueda, recoge, lado, arco }, r = probar(t, cc);
        if (!mejor || r.nota < mejor.nota * 2.2 + 20) { const a = probar(t, cc, 1), b = probar(t, cc, 2); r.nota = (r.nota + a.nota + b.nota + Math.max(r.nota, a.nota, b.nota)) / 4; }
        if (!mejor || r.nota < mejor.nota - 1) mejor = { ...r, c: [recoge, lado, arco, rueda] };
      }
      console.log('CAMINO', `  ${t.id}: ${JSON.stringify(mejor.c)},`); console.log('LOTE', t.id, mejor.txt, '| nota', mejor.nota.toFixed(0)); await pausa();
    }
    console.log('LISTO');
  })();
  return;
}

// ---------- Estado del combate ----------
let estado, ocupado = false;
function nuevoCombate() {
  tweens = []; golpeteo = null;
  if (sim && !AUTO) { actual = estPose('pie', 0); sim.listo = false; }
  estado = { pos: 'pie', top: null, turno: 0, activo: 0, pts: [0, 0], fin: false, dec: { total: 0, mejor: 0, buenas: 0 }, hist: [], lecciones: [] };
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
    $('l' + i).classList.toggle('activo', !estado.fin && estado.activo === i);
  }
  const P = posActual();
  $('posNombre').textContent = P.nombre;
  $('turnoTxt').textContent = `Turn ${Math.min(estado.turno + 1, ajustes.turnos)}/${ajustes.turnos}` + (P.neutral ? '' : ` · ${personajes[estado.top].nombre} on top`);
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
  const nom = personajes[i].nombre;
  if (humano(i)) {
    panelEstado('elegir', `<span class="punto" style="background:${personajes[i].color}"></span>`,
      ajustes.modo === '2j' ? `${nom}: your move` : 'Your move');
    $('panelSub').textContent = descRol(i) + '. ' + posActual().desc;
    $('panelSub').classList.add('corto');
    pintarOpciones(ops, i, true);
    if (params.has('clic') && !iniciarTurno.probado) {   // test hook for screenshots: ?clic=index
      iniciarTurno.probado = true;
      setTimeout(() => { const b = document.querySelectorAll('#opciones .op')[+params.get('clic')]; if (b) b.click(); }, 300);
    }
  } else panelEstado('accion', '<span class="spin"></span>', `${nom} is thinking…`);
  if (!humano(i)) setTimeout(() => turnoCPU(i, ops), AUTO ? 0 : 1100 / ajustes.vel);
}

function textoResultado(t, i) {
  if (t.a === 'SUB') return 'Submission: wins the match';
  const r = resultado(t, i, true);
  let s = '→ ' + POSICIONES[r.pos].nombre;
  if (!POSICIONES[r.pos].neutral) s += r.top === i ? ' (top)' : ' (bottom)';
  return s;
}
function textoFallo(t, i) {
  if (!t.fallo) return 'if it fails: nothing changes';
  const r = resultado(t, i, false);
  return 'if it fails: ' + POSICIONES[r.pos].nombre + (POSICIONES[r.pos].neutral ? '' : (r.top === i ? ' (top)' : ' (bottom)'));
}

const colorPct = p => `hsl(${Math.round(Math.max(0, Math.min(1, (p - .1) / .7)) * 120)}, 70%, 52%)`;
function pintarOpciones(ops, i, activo) {
  const cont = $('opciones'); cont.innerHTML = '';
  const qs = ops.map(t => qTecnica(t, i));
  const mejor = Math.max(...qs);
  ops.map((t, k) => ({ t, q: qs[k] })).sort((a, b) => probabilidad(b.t, i) - probabilidad(a.t, i)).forEach(({ t, q }) => {
    const p = probabilidad(t, i);
    const w = document.createElement('div');
    w.className = 'opw' + (ajustes.pista && activo && Math.abs(q - mejor) < 1e-9 ? ' pista' : '');
    const res = t.a === 'SUB' ? 'wins the match' : textoResultado(t, i);
    w.innerHTML = `<div class="f0"><button class="op">${iconoTipo(t.tipo)}<span class="cuerpo"><span class="n">${t.nombre}</span>
        <span class="sub">${t.tipo}${t.pts ? ' · +' + t.pts : ''} · ${res}</span></span>
        <span class="pctc"><span class="pct">${ajustes.pct ? Math.round(p * 100) + '%' : '?'}</span>${ajustes.pct ? `<span class="barrita"><i style="width:${p * 100}%;background:${colorPct(p)}"></i></span>` : ''}</span></button>
      <button class="mas" title="What is it?" aria-label="Details">${icono('info')}</button></div>
      <div class="det"><p>${t.desc}</p><p><b>Why use it:</b> ${t.tip}</p><p><b>If it works:</b> ${t.a === 'SUB' ? 'you win' : dondeQueda(resultado(t, i, true), i)}${t.pts ? ` (+${t.pts} points)` : ''}. <b>If it fails:</b> ${textoFallo(t, i).replace('if it fails: ', '')}.</p><p class="peq">Source: ${FUENTES[t.src].corto}</p></div>`;
    w.querySelector('.op').disabled = !activo;
    w.querySelector('.op').onclick = () => jugar(i, t);
    w.querySelector('.mas').onclick = () => w.querySelector('.det').classList.toggle('ver');
    cont.appendChild(w);
  });
  cont.scrollTop = 0;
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

function log(html, clase = '', ic = '') {
  const d = document.createElement('div'); d.className = clase; d.innerHTML = ic + `<div>${html}</div>`;
  const v = $('log').querySelector('.vacio'); if (v) v.remove();
  $('log').prepend(d);
}
function panelEstado(est, ic, titulo) {
  $('panel').dataset.estado = est;
  $('cabIc').innerHTML = ic;
  $('panelTitulo').textContent = titulo;
}
// Shows what just happened plus the coach's notes, and waits for "Continue" (or a short pause when nobody needs to read it).
function panelResultado(i, t, exito, titulo, linea, coach, boton = 'Continue') {
  panelEstado('resultado', `<span class="gran ${exito ? 'bien' : 'mal'}">${icono(exito ? 'ok' : 'mal')}</span>`, titulo);
  $('resCoach').innerHTML = `<p class="peq" style="display:flex;gap:8px;align-items:center;margin:0 0 4px">${iconoTipo(t.tipo, 'ict chico')}<span>${personajes[i].nombre} · ${t.tipo} · ${linea}</span></p>` +
    coach.map(([k, h]) => `<div class="bloque ${k}">${icono(k === 'def' ? 'escudo2' : 'coach')}<div>${h}</div></div>`).join('');
  $('resultado').scrollTop = 0;
  const b = $('bSeguir'); b.textContent = boton;
  const alguien = humano(0) || humano(1);
  return new Promise(res => {
    let hecho = false;
    const fin = () => { if (!hecho) { hecho = true; b.onclick = null; res(); } };
    b.onclick = fin;
    if (AUTO) return fin();
    if (!alguien) setTimeout(fin, (coach.length ? 3000 : 1600) / ajustes.vel);
    else if (!coach.length && !humano(i)) setTimeout(fin, 2200 / ajustes.vel);
  });
}

// Rates the decision BEFORE rolling the dice (compares with every other option).
function evaluar(i, t) {
  const ops = opcionesPara(estado.pos, rolDe(i));
  const lista = ops.map(o => ({ o, q: qTecnica(o, i), p: probabilidad(o, i) })).sort((a, b) => b.q - a.q);
  const mejor = lista[0], yo = lista.find(x => x.o === t);
  const dif = mejor.q - yo.q, puesto = lista.indexOf(yo) + 1;
  estado.dec.total++;
  let nota;
  if (dif < 1e-6) { estado.dec.mejor++; estado.dec.buenas++; nota = '★ Best option in this position!'; }
  else if (dif < 1.2) { estado.dec.buenas++; nota = `Very good (ranked ${puesto} of ${lista.length}).`; }
  else if (dif < 3) nota = `Okay (ranked ${puesto} of ${lista.length}).`;
  else nota = `Poor choice (ranked ${puesto} of ${lista.length}).`;
  return { nota, mejor, yo, dif, lista };
}

const pct = p => Math.round(p * 100) + '%';
function dondeQueda(r, i) {
  if (r.sub) return 'a submission win';
  const P = POSICIONES[r.pos];
  return P.neutral ? P.nombre.toLowerCase() : `${P.nombre.toLowerCase()} ${r.top === i ? '(on top)' : '(on the bottom)'}`;
}

// Coach: explains WHY the decision was good or bad, in plain English.
function explicar(i, t, ev, exito) {
  const partes = [`<b>${ev.nota}</b>`];
  const okYo = resultado(t, i, true), koYo = resultado(t, i, false);
  if (ev.dif < 1e-6) {
    partes.push(t.tip);
  } else {
    const m = ev.mejor.o, okM = resultado(m, i, true);
    partes.push(`Better was <b>${m.nombre}</b> (${pct(ev.mejor.p)} → ${dondeQueda(okM, i)}). ${m.tip}`);
    const razones = [];
    if (ev.yo.p + .1 < ev.mejor.p) razones.push(`your choice only works ${pct(ev.yo.p)} of the time`);
    if (t.fallo && (koYo.pos !== estado.pos || koYo.top !== estado.top)) razones.push(`if it fails you end up in ${dondeQueda(koYo, i)}`);
    if (!okYo.sub && !okM.sub && valorEstado(1 - i, okYo.pos, okYo.top) > valorEstado(1 - i, okM.pos, okM.top) + 1) razones.push(`even when it works, ${POSICIONES[okYo.pos].nombre.toLowerCase()} is a weaker spot than ${POSICIONES[okM.pos].nombre.toLowerCase()}`);
    if (okYo.sub && ev.yo.p < .2) razones.push('low-percentage submissions waste turns: improve your position first ("position before submission")');
    if (razones.length) partes.push('Why: ' + razones.join('; ') + '.');
    if (ev.dif >= 3) estado.lecciones.push(`In ${POSICIONES[estado.pos].nombre.toLowerCase()}, <b>${m.nombre}</b> beats ${t.nombre}: ${razones[0] || m.tip}.`);
  }
  return partes.join(' ');
}

// When the opponent scores on you: how you could have defended, and what led to it.
function explicarDefensa(i, t, exito) {
  if (!exito) return `<b>Good defense!</b> ${personajes[i].nombre}'s ${t.nombre} didn't work.`;
  let txt = `${personajes[i].nombre} got the ${t.nombre}. <b>How to defend:</b> ${t.def}`;
  const prev = estado.hist[estado.hist.length - 1];
  if (prev && prev.i === 1 - i && !prev.exito) {
    const pt = TECNICAS.find(x => x.id === prev.t);
    if (pt && pt.fallo) txt += ` It started with your failed ${pt.nombre}: it left you in ${POSICIONES[pt.fallo.a].nombre.toLowerCase()}.`;
  }
  if (t.a === 'SUB') estado.lecciones.unshift(`You were caught with the <b>${t.nombre}</b>. ${t.def}`);
  return txt;
}

async function jugar(i, t) {
  if (ocupado || estado.fin) return;
  ocupado = true;
  const nom = personajes[i].nombre;
  const p = probabilidad(t, i);
  const ev = (humano(i) || (AUTO && i === 0)) ? evaluar(i, t) : null;
  const defensa = (!humano(i) && humano(1 - i)) || (AUTO && i === 1);
  const exito = Math.random() < p;
  if (AUTO) console.log('JUGADA', estado.turno, i, t.id, exito);
  const r = resultado(t, i, exito);
  panelEstado('accion', iconoTipo(t.tipo), `${nom}: ${t.nombre}…`);
  const icLog = iconoTipo(t.tipo, 'ict chico');
  const coach = [];

  if (exito && r.sub) {
    const pose = t.anim ? estPose(t.anim, estado.top) : actual;
    await animar(pose, 1.5, .1, t.camino, i);
    golpeteo = { quien: 1 - i, t0: performance.now() / 1000 };
    log(`<b>${nom}</b>: ${t.nombre} <span class="chip bien">TAP</span> ${personajes[1 - i].nombre} taps out!`, '', icLog);
    if (ev) coach.push(['coach', explicar(i, t, ev, true)]);
    if (defensa) coach.push(['def', explicarDefensa(i, t, true)]);
    for (const [k, h] of coach) log(h, 'coach', icono(k === 'def' ? 'escudo2' : 'coach'));
    estado.hist.push({ i, t: t.id, exito });
    await esperar(1200);
    await panelResultado(i, t, true, `Submission! ${personajes[1 - i].nombre} taps`, `${t.nombre} (${pct(p)} chance)`, coach, 'See the result');
    golpeteo = null;
    return terminar(i, `${nom} wins by submission (${t.nombre}).`);
  }

  // Animation of the attempt
  const destinoExito = t.a === 'SUB' ? (t.anim ? estPose(t.anim, estado.top) : actual) : estPose(t.a, resultado(t, i, true).top);
  // Intermediate frames (for example the level change of a takedown)
  const claves = t.claves.map(k => estPose(k, POSES[k].A ? i : estado.top));
  for (const c of claves) await animar(c, .75, .06, null, i);
  const movido = r.pos !== estado.pos || r.top !== estado.top;
  let titulo, linea;
  if (exito) {
    await animar(destinoExito, claves.length ? 1.1 : 1.5, .14, t.camino, i, t);
    estado.pts[i] += t.pts;
    titulo = `${t.nombre}: it works!${t.pts ? ' +' + t.pts + ' pts' : ''}`;
    linea = `${pct(p)} chance · now ${dondeQueda(r, i)}`;
    log(`<b>${nom}</b>: ${t.nombre} <span class="chip bien">OK${t.pts ? ' +' + t.pts : ''}</span> (${pct(p)}) → ${POSICIONES[r.pos].nombre}`, '', icLog);
  } else {
    if (!claves.length) await animar(intermedio(destinoExito, t.a === 'SUB' ? .6 : .45), .8, .1);
    await animar(estPose(r.pos, r.top), .9, .1);
    titulo = `${t.nombre}: it fails`;
    linea = `${pct(p)} chance · ${movido ? 'ends up in ' + dondeQueda(r, i) : 'position unchanged'}`;
    log(`<b>${nom}</b>: ${t.nombre} <span class="chip mal">FAIL</span> (${pct(p)})${movido ? ' → ' + POSICIONES[r.pos].nombre : ''}`, '', icLog);
  }
  if (ev) coach.push(['coach', explicar(i, t, ev, exito)]);
  if (defensa && (exito || t.a === 'SUB')) coach.push(['def', explicarDefensa(i, t, exito)]);
  for (const [k, h] of coach) log(h, 'coach', icono(k === 'def' ? 'escudo2' : 'coach'));
  estado.hist.push({ i, t: t.id, exito });
  estado.pos = r.pos; estado.top = r.top;
  estado.turno++; estado.activo = 1 - i;
  actualizarMarcador();
  await panelResultado(i, t, exito, titulo, linea, coach);
  ocupado = false;
  iniciarTurno();
}

function terminarPorPuntos() {
  const [a, b] = estado.pts;
  if (a === b) return terminar(null, `Draw, ${a} to ${b}.`);
  const g = a > b ? 0 : 1;
  terminar(g, `${personajes[g].nombre} wins on points, ${Math.max(a, b)} to ${Math.min(a, b)}.`);
}

function terminar(ganador, texto) {
  estado.fin = true; ocupado = false;
  actualizarMarcador();
  $('opciones').innerHTML = '';
  panelEstado('accion', `<span class="gran bien">${icono('trofeo')}</span>`, ganador == null ? 'Match over: draw' : `Match over: ${personajes[ganador].nombre} wins`);
  $('finTitulo').textContent = ganador == null ? 'Draw' : `${personajes[ganador].nombre} wins!`;
  const d = estado.dec;
  let html = `<p>${texto}</p>`;
  if (d.total) html += `<p>Your decisions: <b>${d.mejor}</b> of ${d.total} were the best option (${Math.round(100 * d.mejor / d.total)}%), and ${d.buenas} ${d.buenas === 1 ? 'was' : 'were'} good or better.</p>`;
  if (estado.lecciones.length) html += `<h3>Lessons from this match</h3><ul>${estado.lecciones.slice(0, 4).map(l => `<li>${l}</li>`).join('')}</ul>`;
  html += `<p class="peq">Tip: turn on <b>hints</b> in Settings to see the best technique in each position, or browse the technique library.</p>`;
  $('finTexto').innerHTML = html;
  setTimeout(() => $('mFin').classList.add('ver'), 600);
  console.log('FIN', JSON.stringify({ ganador, texto, pts: estado.pts, hist: estado.hist.map(h => h.t + (h.exito ? '+' : '-')).join(' ') }));
  if (AUTO && !params.has('una')) setTimeout(() => { cerrar('mFin'); nuevoCombate(); }, 300);
}

// ---------- Personajes ----------
function pintarFichas() {
  const f = $('fichas'); f.innerHTML = '';
  personajes.forEach((pj, i) => {
    const d = document.createElement('div'); d.className = 'ficha';
    d.innerHTML = `<label>Name</label><input type="text" maxlength="14" value="${pj.nombre.replace(/"/g, '')}">
      <label>Color</label><div class="colores">${COLORES.map(c => `<button data-c="${c}" style="background:${c}" class="${c === pj.color ? 'sel' : ''}" title="${c}"></button>`).join('')}<input type="color" value="${pj.color}" title="Custom color"></div>
      <label>Height: <b class="vA">${pj.altura} cm</b></label><input type="range" min="150" max="205" value="${pj.altura}" class="rA">
      <label>Weight: <b class="vP">${pj.peso} kg</b></label><input type="range" min="50" max="130" value="${pj.peso}" class="rP">
      <label>Strength: <b class="vF">${pj.fuerza} / 10</b></label><input type="range" min="1" max="10" value="${pj.fuerza}" class="rF">`;
    const aplicar = () => { luch[i].configurar(pj); if (sim) sim.construir(luch); guardar('personajes', personajes); if (estado) { calcularValores(); actualizarMarcador(); if (!estado.fin && !ocupado) iniciarTurno(); } };
    d.querySelector('input[type=text]').oninput = e => { pj.nombre = e.target.value.trim() || (i ? 'Green' : 'Red'); aplicar(); };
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
    sel.innerHTML = '<option value="">All positions</option>' + Object.entries(POSICIONES).map(([k, p]) => `<option value="${k}">${p.nombre}</option>`).join('');
    sel.onchange = pintarTecnicas;
    $('fuentes').innerHTML = Object.values(FUENTES).map(f => `<p><b>${f.corto}:</b> ${f.largo}</p>`).join('');
  }
  const filtro = sel.value;
  const lista = TECNICAS.filter(t => !filtro || t.desde.includes(filtro));
  $('cuentaTec').textContent = `${lista.length} techniques (of ${TECNICAS.length})`;
  $('tablaTec').innerHTML = lista.map(t => {
    const P = POSICIONES[t.desde[0]];
    const rol = t.rol === 'n' ? '' : ` (${t.rol === 'top' ? 'top' : 'bottom'})`;
    const res = t.a === 'SUB' ? 'submission' : POSICIONES[t.a].nombre;
    return `<div class="tec"><div class="fila1">${iconoTipo(t.tipo)}<div class="cuerpo"><div class="n">${t.nombre}</div>
      <div class="sub">${t.tipo} · ${P.nombre}${rol} → ${res} · ${Math.round(t.p * 100)}%${t.pts ? ' · +' + t.pts + ' pts' : ''}</div></div>
      <button data-ver="${t.id}">${icono('ver')}Watch</button></div>
      <details><summary>What, why, defense</summary><p>${t.desc}</p><p><b>Why:</b> ${t.tip}</p><p><b>Defense:</b> ${t.def}</p><p class="peq">Source: ${FUENTES[t.src].corto}</p></details></div>`;
  }).join('');
  $('tablaTec').querySelectorAll('[data-ver]').forEach(b => b.onclick = () => verTecnica(TECNICAS.find(t => t.id === b.dataset.ver)));
}

async function verTecnica(t) {
  if (ocupado) return;
  ocupado = true;
  cerrar('mTecnicas');
  const i = 0, pos = t.desde[0];
  const top = POSICIONES[pos].neutral ? null : (t.rol === 'top' ? i : 1 - i);
  const antes = { e: $('panel').dataset.estado, ic: $('cabIc').innerHTML, ti: $('panelTitulo').textContent };
  panelEstado('accion', iconoTipo(t.tipo), `Demo: ${t.nombre} (${personajes[i].nombre})`);
  await animar(estPose(pos, top), 1);
  await esperar(400);
  if (t.a === 'SUB') {
    await animar(t.anim ? estPose(t.anim, top) : actual, 1.5, .12, t.camino, i);
    golpeteo = { quien: 1 - i, t0: performance.now() / 1000 };
    await esperar(1800); golpeteo = null;
  } else {
    for (const k of t.claves) await animar(estPose(k, POSES[k].A ? i : top), .75, .06);
    await animar(estPose(t.a, POSICIONES[t.a].neutral ? null : (t.up === 'yo' ? i : 1 - i)), 1.5, .14, t.camino, i, t);
  }
  await esperar(900);
  if (estado && !estado.fin) await animar(estPose(estado.pos, estado.top), 1);
  panelEstado(antes.e, antes.ic, antes.ti);
  ocupado = false;
}

// ---------- Menús ----------
function abrir(id) { $(id).classList.add('ver'); }
function cerrar(id) { $(id).classList.remove('ver'); }
// icons on buttons and titles
$('bMenu').innerHTML = icono('menu'); $('bHist').innerHTML = icono('historial'); $('bInfoPos').innerHTML = icono('info');
document.querySelectorAll('[data-ic]').forEach(el => el.insertAdjacentHTML('afterbegin', icono(el.dataset.ic)));
document.querySelectorAll('[data-cierra]').forEach(b => { b.innerHTML = icono('cerrar'); b.onclick = () => cerrar(b.dataset.cierra); });
$('leyenda').innerHTML = Object.keys(TIPOS).map(k => `<div>${iconoTipo(k, 'ict chico')}${k}</div>`).join('');
$('leyendaBotones').innerHTML = [['menu', 'Menu'], ['historial', 'Match history'], ['info', 'Details'], ['ver', 'Watch a demo']].map(([k, n]) => `<div>${icono(k)}${n}</div>`).join('');
$('bMenu').onclick = () => abrir('menu');
$('menu').onclick = e => { if (e.target.closest('button') || e.target === $('menu')) cerrar('menu'); };
$('bHist').onclick = () => { if (!$('log').children.length) $('log').innerHTML = '<div class="vacio">No moves yet.</div>'; abrir('mHist'); };
$('bInfoPos').onclick = () => $('panelSub').classList.toggle('corto');
$('bNuevo').onclick = () => { if (!ocupado) nuevoCombate(); };
$('bPersonajes').onclick = () => { pintarFichas(); abrir('mPersonajes'); };
$('bPersOk').onclick = () => cerrar('mPersonajes');
$('bTecnicas').onclick = () => { pintarTecnicas(); abrir('mTecnicas'); };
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
if (!leer('vioAyuda', 0) && !AUTO && !params.has('sinayuda')) abrir('mAyuda');
if (params.get('abrir')) { const b = $(params.get('abrir')); if (b) b.click(); }   // test hook: ?abrir=buttonId
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
});

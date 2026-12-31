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
if (params.has('tallas')) params.get('tallas').split(',').forEach((a, i) => { personajes[i].altura = +a; personajes[i].peso = Math.round(a * a / 400); });   // test hook: ?tallas=155,200
let ajustes = Object.assign({ modo: 'cpu', cinto: 1, turnos: 20, verpct: 0, pista: 0, marcas: 1, gira: 1, vel: 1, calidad: 'alta' }, leer('ajustes', {}));
if (ajustes.dif) { ajustes.cinto = { facil: 0, medio: 2, dificil: 4 }[ajustes.dif] ?? 1; delete ajustes.dif; }   // before the belts there was a difficulty setting
ajustes.cinto = Math.max(0, Math.min(4, +ajustes.cinto || 0));
const cintosTest = params.has('cintos') ? params.get('cintos').split(',').map(Number) : null;   // test hook: ?auto&cintos=0,4
const cintoDe = i => cintosTest ? cintosTest[i] : ajustes.cinto;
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
    g.fillStyle = borde ? '#b8322a' : ((i + j) % 2 ? '#5d6684' : '#59617e');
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
  if (!RESOLVIENDO && POSTURAS[clave]) { const [r1, r2] = Object.keys(POSTURAS[clave]), t = top == null ? 0 : top, o = []; o[t] = copiarEst(estadoDe(clave, r1, luch[t])); o[1 - t] = copiarEst(estadoDe(clave, r2, luch[1 - t])); return o; }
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

const RESOLVIENDO = params.has('lab');
const referencias = est => { if (sim) sim.ponerEnlaces(est.flatMap((e, i) => (e.enl || []).map(x => ({ i, e: x.e, w: x.w })))); return luch.map((L, i) => sim.referencia(L, est[i])); };
// A destination that is a real position (not a point half way) has to end exactly as drawn
const exacto = est => est.every(e => e.ang && e.ang.length === 1 && !e.ang[0].sin);
let actual = estPose('pie', 0);
let tweens = [];
let golpeteo = null;   // { quien, t0 } la mano que golpea el piso al rendirse
let reloj = performance.now();
Simulador.sinAgarres = params.has('sinagarres');
let sim = MJ ? new Simulador(luch) : null;
// Numbers on the grips, pictures of the destinations and the angle of the camera (agarres.js)
const marcas = new Marcas(escena), fotos = new Fotos(renderer, personajes), video = MJ ? new Video(fotos) : null;
let agarresDe = null, agarresAhora = [], quietos = 0, vistaMeta = null, vistaPos = '';
controles.addEventListener('start', () => { vistaMeta = null; });
const verAgarres = () => { if (agarresDe !== actual) { agarresDe = actual; agarresAhora = contactos(actual, typeof estado === 'object' && estado && estado.top != null ? estado.top : 0); } return agarresAhora; };
function pintarMarcas() {
  if (!sim || !ajustes.marcas || quietos < .35) return marcas.poner([], camara, innerHeight);
  const ps = [];
  verAgarres().forEach((c, k) => { const x = (sim.enl || []).find(x => x.i === c.i && x.e === c.e); if (!x) return; const { pa, pb } = sim.extremos(x); if (pa.distanceTo(pb) < .13) ps.push({ p: pa.lerp(pb, .5), n: k + 1, color: personajes[c.i].color }); });
  // numbers on the same spot: side by side on the screen, never on top of each other
  const der = V3().setFromMatrixColumn(camara.matrixWorld, 0), px = q => { const v = q.p.clone().project(camara); return [v.x * innerWidth / 2, v.y * innerHeight / 2]; };
  ps.forEach((q, a) => { for (let n = 0; n < 6; n++) { const [x, y] = px(q); const b = ps.slice(0, a).find(o => { const [u, w] = px(o); return Math.hypot(u - x, w - y) < 22; }); if (!b) break; const m = q.p.distanceTo(camara.position) * 2 * Math.tan(camara.fov * Math.PI / 360) / innerHeight; q.p.addScaledVector(der, m * (24 - (x - px(b)[0]))); } });
  marcas.poner(ps, camara, innerHeight);
}
function girarCamara(dt) {
  if (!ajustes.gira || tweens.length) { vistaMeta = null; return; }
  const donde = typeof estado === 'object' && estado ? estado.pos + estado.top + estado.fin : '', d = camara.position.clone().sub(controles.target), az = Math.atan2(d.x, d.z);
  if (quietos > .4 && donde !== vistaPos) { vistaPos = donde; vistaMeta = mejorVista(luch, az); }
  if (!vistaMeta) return;
  const L = d.length(), el = Math.asin(d.y / L), da = Math.atan2(Math.sin(vistaMeta.az - az), Math.cos(vistaMeta.az - az)), de = vistaMeta.el - el, k = Math.min(1, dt * 2.2), tope = 1.3 * dt;
  if (Math.abs(da) + Math.abs(de) < .02) { vistaMeta = null; return; }
  const a = az + Math.max(-tope, Math.min(tope, da * k)), e = el + Math.max(-tope, Math.min(tope, de * k));
  camara.position.copy(controles.target).add(V3(L * Math.cos(e) * Math.sin(a), L * Math.sin(e), L * Math.cos(e) * Math.cos(a)));
}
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
conRuta.rumbo = rumbo;
const NORMAL = { recoge: 1, lado: 1, arco: .12, rueda: 0 };
// A throw backwards with the lock on (suplex): drop the hips, lift, arch back with the feet planted, turn in the air and land.
// c.gira: 1 turns over the shoulder and lands on top · 0 there is no turn and the thrower ends underneath. c.lado: shoulder of the turn
const LANZA = [   // moment, degrees back, height of the pair, metres back, turn (0..1), arch of the back
  [0, 0, 0, 0, 0, 0], [.2, -6, -.1, -.03, 0, 10], [.42, 24, .14, .05, 0, -22], [.6, 58, .1, .22, .12, -34], [.76, 84, -.18, .42, .55, -26], [.9, 92, -.5, .5, .96, -6], [1, 92, -.57, .5, 1, 0]];
function planLanzar(desde, i, c) {
  const h = rumbo(desde[i]), eje = h.clone().cross(ARRIBA), centro = desde[0].p.clone().add(desde[1].p).multiplyScalar(.5), esc = luch[i].s, Q = (n, a) => new THREE.Quaternion().setFromAxisAngle(n, a);
  const en = k => {
    let n = 0; while (n < LANZA.length - 2 && k > LANZA[n + 1][0]) n++;
    const A = LANZA[n], B = LANZA[n + 1], u = Math.max(0, Math.min(1, (k - A[0]) / (B[0] - A[0]))), pa = LANZA[Math.max(0, n - 1)], pb = LANZA[Math.min(LANZA.length - 1, n + 2)];
    // smooth curve through the moments (Hermite), so that nothing stops in the air
    const v = j => { const d = B[0] - A[0], ta = n ? (B[j] - pa[j]) / (B[0] - pa[0]) * d : 0, tb = n < LANZA.length - 2 ? (pb[j] - A[j]) / (pb[0] - A[0]) * d : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * A[j] + (u3 - 2 * u2 + u) * ta + (3 * u2 - 2 * u3) * B[j] + (u3 - u2) * tb; };
    const cae = Q(eje, v(1) * DEG), largo = ARRIBA.clone().applyQuaternion(cae), rot = Q(largo, Math.PI * v(4) * c.gira * c.lado).multiply(cae), ct = centro.clone().addScaledVector(h, -v(3) * esc); ct.y += v(2) * esc;
    const planta = Math.max(0, Math.min(1, (.74 - k) / .14)), aire = Math.max(0, Math.min(1, (k - .2) / .1));
    const out = desde.map((e, j) => {
      const o = copiarEst(e), f = p => p.clone().sub(centro).applyQuaternion(rot).add(ct); o.p = f(e.p); o.q = rot.clone().multiply(e.q);
      for (const q in e.obj) { o.obj[q] = f(e.obj[q]); if (o.polo[q]) o.polo[q] = e.polo[q].clone().applyQuaternion(rot); }
      const suelto = j === i ? 1 - planta : aire; o.enl = o.enl.map(x => x.e.suelo ? { ...x, w: x.w * (1 - suelto) } : x).filter(x => x.w > .01);
      if (j === i) {
        o.col[0] += v(5); const dg = v(5) * DEG / 2; o.ang = o.ang.map(x => ({ ...x, a: { ...x.a, lumbar_x: x.a.lumbar_x + dg, dorsal_x: x.a.dorsal_x + dg } }));
        if (planta > .01) { for (const q of ['pi', 'pd']) o.obj[q].lerp(e.obj[q], planta); o.ang = o.ang.map(x => ({ ...x, sin: new Set([...(x.sin || []), 'pi', 'pd']) })); }
      }
      return o;
    });
    let baja = 0; out.forEach((e, j) => { const M = luch[j].marcos(e); for (const p of [M.pelvis.p, M.pecho.p, M.cabeza.p]) baja = Math.max(baja, .12 - p.y); });
    if (baja) out.forEach(e => { e.p.y += baja; for (const q in e.obj) if (e.obj[q].y > .1) e.obj[q].y += baja; });
    return out;
  };
  return { destino: en(1), en };
}
function trayecto(desde, destino, c = NORMAL, quien = 0) {
  if (c.lanza) return planLanzar(desde, quien, c);
  if (c.rueda) return planRodar(desde, destino, quien, c.lado, c.recoge);
  const fin = alinear(destino, desde);
  return { destino: fin, en: k => desde.map((e, i) => mezclar(e, fin[i], k, c.arco, c)) };
}
// The movements of a technique, one after another, the same for the match, the video and the tests: { dest(from), dur, arco, camino, tec, ruta, exacto }
const claveRuta = (t, i, exito, pos) => t.id + '|' + pos + '|' + (exito ? 1 : 0) + (i && POSICIONES[pos].neutral ? '|1' : '');   // standing, the two fighters do not stand the same way
// Movements with no direct way: they go through a position in the middle
function porEtapas(t, i, exito, st, rutas) {
  if (exito && t.id === 'guil_media') { const de = id => TECNICAS.find(x => x.id === id); return [...pasosDe(de('reponer_media'), i, true, st), ...pasosDe(de('guil_gc'), i, true, { ...st, pos: 'gc' })].map((p, k, l) => ({ ...p, tec: t, exacto: k === l.length - 1 })); }
  if (!exito && ['guillotina', 'brazo_guil'].includes(t.id)) { const r = resultado(t, i, false, st); return [...pasosDe(t, i, true, st).map(p => ({ ...p, exacto: false })), { dest: () => estPose(r.pos, r.top), dur: 1.4, arco: .1, camino: null, exacto: true }]; }   // almost there, and it gets away
  if (t.id === 'suplex') { const r = resultado(t, i, exito, st), g = (rutas || [])[1]; return [{ dest: e => e, dur: 2.3, arco: 0, camino: { lanza: 1, gira: exito ? 1 : 0, lado: 1 }, tec: exito ? t : null, exacto: false }, { dest: () => estPose(r.pos, r.top), dur: 1.3 * (g && g.d || 1), arco: .05, camino: g && g.c ? { recoge: g.c[0], lado: g.c[1], arco: g.c[2], rueda: g.c[3] } : null, ruta: g && g.m ? g : null, exacto: true }]; }
  return null;
}
function pasosDe(t, i, exito, st, rutas = RUTAS[claveRuta(t, i, exito, st.pos)] || (exito && FINAL[t.id] && FINAL[t.id].includes('via=') && [{ ...rutaGesto(FINAL[t.id]), b: .62, d: 1.6 }])) {
  const et = porEtapas(t, i, exito, st, rutas); if (et) return et;
  const pasos = [], a = (dest, dur, arco, camino, o = {}) => pasos.push({ dest, dur, arco, camino, ...o }), aca = () => estPose(st.pos, st.top), dest = () => poseFinal(t, i, st.top) || aca();
  for (const k of t.claves) a(...(k.g ? [e => hacerGesto(k.g, k.pose ? estPose(k.pose, i) : aca(), i, luch), k.d || .9, .06, null, { agarre: true }] : k.a ? [e => alinear(estPose(k.a, i), e).map((x, j) => mezclar(e[j], x, k.f, 0)), k.d || .9, .06] : [() => estPose(k, POSES[k].A ? i : st.top), .75, .06]));   // for example the grips or the level change before a takedown (mapa.js)
  if (exito) a(dest, t.claves.length ? 1.1 : 1.5, .14, t.camino, { tec: t, exacto: true });
  else {
    const r = resultado(t, i, false, st), mueve = r.pos !== st.pos || r.top !== st.top;
    if (!t.claves.length) a(e => { const d = alinear(dest(), e), f = rutas && rutas[0] && rutas[0].f || (t.a === 'SUB' ? .6 : .45); return e.map((x, k) => mezclar(x, d[k], f, 0)); }, .8, .1);
    a(() => estPose(r.pos, r.top), mueve ? 1.3 : .9, .1, mueve ? t.caminoF : null, { exacto: true });
  }
  if (rutas && rutas.length > pasos.length) { pasos[pasos.length - 1].exacto = false; pasos.push({ dest: e => e, dur: 1.2, arco: 0, camino: null, exacto: true }); }   // in two times: first make space, then go in
  if (rutas) pasos.forEach((p, k) => { const g = rutas[k]; if (!g) return; if (g.m) p.ruta = g; if (g.d) p.dur *= g.d; if (g.c) p.camino = { recoge: g.c[0], lado: g.c[1], arco: g.c[2], rueda: g.c[3] }; });
  return pasos;
}
function planDe(p, desde, quien) { const pl = trayecto(desde, p.dest(desde), p.camino || { ...NORMAL, arco: p.arco }, quien); return { destino: pl.destino, en: conRuta(pl.en, p.ruta, quien) }; }
// All the steps go in the queue at once, so that nothing happens between one and the next, exactly as when the route was tested
// After holding, defending or setting up, the bodies first go back to the position: every route starts there
async function volver() { if (!exacto(actual) && !tweens.length) await animar(estPose(estado.pos, estado.top), .45, 0); }
async function hacer(pasos, quien) { await volver(); await arrancar(); let fin; for (const p of pasos) { const desde = tweens.length ? tweens[tweens.length - 1].destino : actual; fin = animar(p.dest(desde), p.dur, p.arco, p.camino, quien, p.tec, p.ruta, !!p.exacto); } await fin; }
function animar(destino, dur = 1.2, arco = .12, camino = null, quien = 0, tec = null, ruta = null, llega = null) {
  if (AUTO) { actual = alinear(destino, actual).map(copiarEst); return Promise.resolve(); }
  const plan = trayecto(tweens.length ? tweens[tweens.length - 1].destino : actual, destino, camino || { ...NORMAL, arco }, quien);
  return new Promise(res => tweens.push({ destino: plan.destino, en: conRuta(plan.en, ruta, quien), t: 0, dur, res, llega: llega ?? exacto(plan.destino), ayuda: k => control(tec, quien, k) }));
}
const esperar = ms => new Promise(r => setTimeout(r, AUTO ? 0 : ms / ajustes.vel));
function intermedio(destino, k) { const d = alinear(destino, actual); return actual.map((e, i) => mezclar(e, d[i], k, 0)); }

// Somebody is still tangled after arriving: open the position and go in again. If no way out is found, the picture cuts to the position, as in a video.
let rescate = null;
function destrabar(dt) {
  if (!sim || tweens.length || !sim.trabado || !exacto(actual)) { if (tweens.length && !(rescate && rescate.va)) rescate = null; if (rescate && rescate.va && !tweens.length && sim.tLlega > .5) rescate = null; return; }
  if (!rescate) { fotos.preparar(); if (!destrabar.sim) destrabar.sim = new Simulador(fotos.l); rescate = { it: buscarSalida(actual, sim, destrabar.sim, fotos.l), antes: sim.lejos(referencias(actual)) }; }
  if (rescate.va) { cortar(); rescate = null; return; }
  const fin = performance.now() + Math.max(10, dt * 450); let r; do r = rescate.it.next(); while (!r.done && performance.now() < fin);
  if (!r.done) return;
  const m = r.value;
  if (!m || m.lejos > 1) { cortar(); rescate = null; return; }
  rescate.va = true; const est = actual.map(copiarEst);
  tweens.push({ destino: est, en: conRuta(() => est.map(copiarEst), m.g, m.g.quien), t: 0, dur: m.dur, res: () => {}, llega: true, ayuda: () => [1, 1] });
}
function cortar() {
  const c = renderer.domElement; c.style.transition = 'none'; c.style.opacity = .1; requestAnimationFrame(() => { c.style.transition = 'opacity .35s'; c.style.opacity = 1; });
  const e = actual.map(copiarEst); luch.forEach((L, i) => L.aplicar(e[i])); sim.construir(luch); sim.colocar(referencias(e));
}
const desenredado = () => new Promise(res => { const n = performance.now(), v = () => !AUTO && sim && performance.now() - n < 9000 && (rescate || sim.trabado) ? setTimeout(v, 60) : res(); v(); });

// Every movement starts from the settled position, the same start with which its route was tested: a second simulator settles there and the bodies glide the last centimetres.
let desliz = null, simB = null, acum = 0;
function arrancar() {
  if (AUTO || !sim || tweens.length || !exacto(actual)) return Promise.resolve();
  const viejo = sim, q0 = Float64Array.from(viejo.d.qpos); sim = simB || new Simulador(luch); if (simB) sim.construir(luch);
  asentada(actual); simB = viejo; acum = 0;
  return new Promise(res => { desliz = { viejo, q0, k: 0, res }; });
}
function asentada(est) { for (let n = 0; n < 20; n++) pasoFijo(est, false, [1, 1]); }
function pasoFijo(est, llega, ay) { const e = est.map(copiarEst), J = resolverContactos(e, luch); luch.forEach((L, i) => L.aplicar(e[i], J[i])); sim.llega = llega; const refs = referencias(est); sim.paso(refs, .02, ay); return refs; }
function deslizar(dt) {
  const { viejo, q0 } = desliz, q1 = sim.d.qpos, q = viejo.d.qpos, k = desliz.k = Math.min(1, desliz.k + dt / .2), w = k * k * (3 - 2 * k), raices = sim.F.map(f => f.raiz);
  const sg = raices.map(r => [3, 4, 5, 6].reduce((a, n) => a + q0[r + n] * q1[r + n], 0) < 0 ? -1 : 1);
  for (let n = 0; n < q0.length; n++) { const g = raices.findIndex(r => n >= r + 3 && n <= r + 6), z = g >= 0 ? sg[g] : 1; q[n] = q0[n] * z * (1 - w) + q1[n] * w; }
  MJ.mj_normalizeQuat?.(viejo.m, viejo.d.qpos); MJ.mj_kinematics(viejo.m, viejo.d); viejo.dibujar();
  if (k >= 1) { const { res } = desliz; desliz = null; res(); }
}

let ayuda = [1, 1], zoomManual = false;
renderer.domElement.addEventListener('wheel', () => { zoomManual = true; }, { passive: true });
renderer.domElement.addEventListener('touchstart', e => { if (e.touches.length > 1) zoomManual = true; }, { passive: true });
function bucle() {
  if (!tweens.length) ayuda = [1, 1];
  const ahora = performance.now();
  const dt = Math.min(.05, (ahora - reloj) / 1000); reloj = ahora;
  let movio = false;
  if (desliz) { deslizar(dt); movio = true; }
  else if (tweens.length) {   // fixed steps of 1/50 s: the movement is the same on every device and at every speed
    movio = !!sim; acum += dt * ajustes.vel;
    while (acum >= .02 - 1e-9 && tweens.length) {
      acum -= .02; const tw = tweens[0], k = Math.min(1, tw.t / tw.dur); actual = tw.en(k); ayuda = tw.ayuda(k);
      if (sim) pasoFijo(actual, k > .85 && tw.llega, ayuda);
      tw.t += .02; if (tw.t >= tw.dur) { actual = tw.destino.map(copiarEst); tweens.shift(); tw.res(); }
    }
    if (sim) sim.dibujar();
  }
  const tiempo = ahora / 1000;
  const viendo = video && video.abierto && !tweens.length && !movio;   // while a video plays, the match rests
  const cmd = [];
  if (!viendo && !movio) for (let i = 0; i < 2; i++) {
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
  if (!viendo && !movio) { const J = resolverContactos(cmd, luch); for (let i = 0; i < 2; i++) luch[i].aplicar(cmd[i], J[i]); }
  if (sim && !viendo && !movio) { sim.llega = exacto(actual); sim.paso(referencias(cmd), dt, ayuda); sim.dibujar(); destrabar(dt); }
  // La cámara sigue suavemente el centro de los dos cuerpos
  const centro = luch[0].B.Spine2.getWorldPosition(V3()).add(luch[1].B.Spine2.getWorldPosition(V3())).multiplyScalar(.5);
  centro.y = Math.max(.25, Math.min(1, centro.y * .8));
  controles.target.lerp(centro, .04);
  if (!zoomManual) {
    const alto = Math.max(...[0, 1].map(i => luch[i].B.Head.getWorldPosition(V3()).y));
    const quiere = (innerWidth < innerHeight ? 3.1 : 2.7) + Math.max(0, Math.min(1, (alto - .7) / .9)) * .8;
    const d = camara.position.clone().sub(controles.target), L = d.length();
    // heads, hands and knees of both always inside the screen
    let borde = 0; for (const l of luch) for (const b of ['Head', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg']) borde = Math.max(borde, Math.abs(l.B[b].getWorldPosition(V3()).project(camara).x));
    const cabe = Math.min(4.6, Math.max(quiere, L * Math.min(1.5, borde / .68)));
    camara.position.copy(controles.target).addScaledVector(d, 1 + (cabe / L - 1) * .03);
  }
  quietos = tweens.length || desliz ? 0 : quietos + dt;
  girarCamara(dt);
  controles.update();
  encuadre();
  pintarMarcas();
  if (viendo) { video.cuadro(dt); pintarControles(); } else if (!tweens.length) fotos.una();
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
  const plantar = est => { const e = est.map(copiarEst), J = resolverContactos(e, luch); luch.forEach((L, i) => L.aplicar(e[i], J[i])); return MJ && referencias(e); };
  if (MJ && params.get('fis') !== '0') {   // simulate the way from another position (default: standing) and let it settle
    const desde = estPose(params.get('desde') || 'pie', params.has('dtop') ? +params.get('dtop') : params.get('desde') ? top : 0), hasta = alinear(actual, desde);
    const seg = +(params.get('seg') || 2.5), t0 = performance.now(); let pasos = 0, peor = '';
    let pr = null;
    if (params.get('desde')) { const p0 = estPose('pie', 0), h0 = alinear(desde, p0); desde.splice(0, 2, ...h0); hasta.splice(0, 2, ...alinear(actual, desde)); for (let t = 0; t < .7; t += .02) sim.paso(plantar(desde), .02); }
    const cam = params.get('tec') ? TECNICAS.find(t => t.id === params.get('tec')).camino : undefined;
    pr = trayecto(desde, estPose(VISTA, top), cam, +(params.get('quien') || 0)); hasta.splice(0, 2, ...pr.destino);
    for (let t = 0; t < seg; t += .02) { const refs = plantar(pr.en(Math.min(1, t / 1.5))); sim.llega = t > 1.3; pasos += sim.paso(refs, .02); }
    const ms = (performance.now() - t0) / pasos;
    console.log('MEDIDA', VISTA, sim.medir(plantar(hasta)), '| ms/step', ms.toFixed(2));
    window.MEDIDA = VISTA + ' ' + sim.errores().filter(x => x.d > 4 || x.giro > 60).map(x => 'TB'[x.i ^ top] + ' ' + x.txt + ' ' + x.d.toFixed(0) + 'cm ' + x.giro.toFixed(0) + '°').join('; ');
    sim.dedosYa = true; sim.dibujar();
    window.CAMARA = (az, el, dist) => { const a = az * Math.PI / 180, b = el * Math.PI / 180, t = controles.target; camara.position.set(t.x + dist * Math.cos(b) * Math.sin(a), t.y + dist * Math.sin(b), t.z + dist * Math.cos(b) * Math.cos(a)); controles.update(); renderer.render(escena, camara); return renderer.domElement.toDataURL('image/png'); };
  } else plantar(actual);
  encuadrar();
  const pintar = () => { renderer.render(escena, camara); requestAnimationFrame(pintar); };
  pintar();
  return;
}

if (RESOLVIENDO) { window.LAB = { luch, sim, estPose, camara, renderer, escena, controles, referencias }; console.log('LAB'); return; }

// Who plays the "top" role in the final pose of a submission
const topDe = (t, i, top) => top != null ? top : t.ataca === 'B' ? 1 - i : i;
const poseFinal = (t, i, top) => t.a === 'SUB' ? (t.anim ? estPose(t.anim, topDe(t, i, top)) : FINAL[t.id] ? hacerGesto(FINAL[t.id], estPose(t.desde[0], top), i, luch) : null) : estPose(t.a, resultado(t, i, true, { pos: t.desde[0], top }).top);
// ---------- Batch test ----------
if (params.has('cadena')) {
  const plantar = est => { const e = est.map(copiarEst), J = resolverContactos(e, luch); luch.forEach((L, i) => L.aplicar(e[i], J[i])); return referencias(e); };
  const correr = (pl, dur, extra, tec, quien) => { for (let t = 0; t < dur + extra; t += .02) { const k = Math.min(1, t / dur); sim.llega = k > .85 && exacto(pl.destino || pl.en(1)); sim.paso(plantar(pl.en(k)), .02, control(tec, quien, k)); } return pl.destino; };
  {   // ?cadena=N: N techniques in a row, successes and failures, nothing is reset in between
    let sem = +(params.get('semilla') || 7); const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    let e = estPose('pie', 0), st = { pos: 'pie', top: null }, i = 0; sim.construir(luch); correr({ en: () => e }, .5, 0);
    const suma = [], peores = [], probadas = []; let trabados = 0, cortes = 0, sim2 = null; Simulador.vigilar = true; let cruceMax = 0;
    for (let n = 0; n < +params.get('cadena'); n++) {
      const rol = POSICIONES[st.pos].neutral ? 'n' : st.top === i ? 'top' : 'bot', ops = TECNICAS.filter(t => !t.clase && t.desde.includes(st.pos) && t.rol === rol);
      if (params.has('conGestos') && azar() < .4) {   // also holding, defending and setting up, and the way back to the position
        const gs = TECNICAS.filter(t => t.clase && t.desde.includes(st.pos) && t.rol === rol), g = gs[Math.floor(azar() * gs.length)];
        sim.construir(luch); asentada(e); { const p = trayecto(e, gesto(g, i, e), { ...NORMAL, arco: 0 }, i); e = correr({ destino: p.destino, en: conRuta(p.en, rutaGesto(g.gesto), i) }, 1.3, .45, null, i); } e = correr(trayecto(e, estPose(st.pos, st.top), { ...NORMAL, arco: 0 }, i), .45, .3, null, i);
        if (sim.lejos(plantar(e)) > 1) peores.push(`gesto ${n} ${g.id} no vuelve ${sim.lejos(plantar(e)).toFixed(2)}`); i = 1 - i; continue;
      }
      const t = ops[Math.floor(azar() * ops.length)], exito = azar() < .6;
      let r = resultado(t, i, exito, st);
      { sim.construir(luch); asentada(e); }
      for (const p of pasosDe(t, i, exito, st)) e = correr(planDe(p, e, i), p.dur, p.exacto ? 1 : 0, p.tec, i);
      if (sim.lejos(plantar(e)) > 1) {
        trabados++; fotos.preparar(); sim2 = sim2 || new Simulador(fotos.l); const it = buscarSalida(e, sim, sim2, fotos.l); let r; do r = it.next(); while (!r.done); const m = r.value; probadas.push(m.lejos.toFixed(2));
        const est = e; if (m.lejos <= 1) correr({ destino: est, en: conRuta(() => est.map(copiarEst), m.g, m.g.quien) }, m.dur, .7);
        if (sim.lejos(plantar(e)) > 1) { cortes++; peores.push(`corte ${n} ${st.pos}/${st.top} ${t.id}/${i} ${exito ? 'ok' : 'falla'}`); const q = plantar(e); sim.construir(luch); sim.colocar(q); }
      }
      const nota = sim.nota(plantar(e)); suma.push(nota);
      const linea = `${n} ${st.pos}/${st.top} ${t.id}/${i} ${exito ? 'ok' : 'falla'} > ${r.sub ? 'SUB' : r.pos} nota ${nota.toFixed(0)} ${sim.medir(plantar(e))}`; if (sim.cruce) { cruceMax = Math.max(cruceMax, sim.cruce.max); sim.pares = sim.cruce = null; }
      if (nota > 60) peores.push(linea);
      if (r.sub) { r = { pos: 'pie', top: null }; e = correr(trayecto(e, estPose('pie', 0)), 1.5, .8); }
      st = r; i = 1 - i;
    }
    suma.sort((a, b) => a - b); peores.slice(0, 40).forEach(l => console.log('PEOR', l));
    console.log('CADENA mediana', suma[suma.length >> 1].toFixed(0), 'p90', suma[Math.floor(suma.length * .9)].toFixed(0), 'max', suma[suma.length - 1].toFixed(0), 'malas', suma.filter(x => x > 60).length, 'de', suma.length, 'reinicios', sim.fallas || 0, '| trabados', trabados, 'cortes', cortes, 'cruce max', (cruceMax * 100).toFixed(1) + 'cm', probadas.join());
    console.log('LISTO'); return;
  }
}

// ---------- Match state ----------
let estado, ocupado = false;
const posActual = () => POSICIONES[estado.pos];
const rolDe = i => rolEn(estado.pos, estado.top, i);
const nomF = i => { const n = personajes[i].nombre; return n === 'Red' || n === 'Rojo' ? tr('Red', 'Rojo') : n === 'Green' || n === 'Verde' ? tr('Green', 'Verde') : n; };
const pct = p => Math.round(p * 100) + '%';
const P = (t, i) => prob(t, i, estado, personajes), Q = (t, i) => calidad(t, i, estado, personajes);

// ---------- Practice: progress in every position and role ----------
let progreso = leer('progreso', {});   // { 'media/bot': [decisions, very good or better] }
const anotarProgreso = (st, i, buena) => { if (AUTO || !humano(i)) return; const k = st.pos + '/' + rolEn(st.pos, st.top, i), v = progreso[k] || (progreso[k] = [0, 0]); v[0]++; if (buena) v[1]++; guardar('progreso', progreso); };
// The place where the decisions are worst (at least 5 of them, less than 60% good)
function masDebil() { const l = Object.entries(progreso).filter(([, v]) => v[0] >= 5 && v[1] / v[0] < .6).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0])[0]; return l ? l[0] : null; }
const nombreLugar = k => { const [p, rol] = k.split('/'); return nomP(p) + (rol === 'n' ? '' : ` (${rol === 'top' ? tr('top', 'arriba') : tr('bottom', 'abajo')})`); };
function pintarPractica() {
  const d = masDebil(), boton = (p, rol) => {
    const k = p + '/' + rol, v = progreso[k], x = v ? v[1] / v[0] : 0, n = rol === 'n' ? tr('Start here', 'Empezar acá') : rol === 'top' ? tr('On top', 'Arriba') : tr('On the bottom', 'Abajo');
    return `<button data-pos="${p}" data-rol="${rol}">${n} <small>${v ? `${v[1]}/${v[0]}` : ''}</small>${v ? `<span class="barrita"><i style="width:${x * 100}%;background:${colorPct(x)}"></i></span>` : ''}</button>${k === d ? `<span class="debil">${tr('Work on this one', 'Trabajá en esta')}</span>` : ''}`;
  };
  $('listaPract').innerHTML = Object.keys(POSICIONES).map(p => `<div class="pr"><div class="im"><img alt="" data-clave="${p}" data-top="0"></div><div class="tx"><b>${nomP(p)}</b>${(POSICIONES[p].neutral ? ['n'] : ['top', 'bot']).map(r => boton(p, r)).join('')}</div></div>`).join('');
  $('listaPract').querySelectorAll('button').forEach(b => b.onclick = () => { if (ocupado) return; cerrar('mPract'); nuevoCombate({ pos: b.dataset.pos, top: b.dataset.rol === 'n' ? null : b.dataset.rol === 'top' ? 0 : 1 }); });
  pedirFotos($('listaPract'));
}

let inicioPelea = null;
function nuevoCombate(desde = null) {
  tweens = []; desliz = null; rescate = null; golpeteo = null;
  if (sim && !AUTO) { actual = estPose('pie', 0); sim.listo = false; }
  estado = { pos: 'pie', top: null, en: [100, 100], marca: [0, 0], quieto: [0, 0], usadas: [{}, {}], turno: 0, activo: 0, pts: [0, 0], fin: false, dec: { total: 0, mejor: 0, buenas: 0 }, hist: [], lecciones: [], log: [] };
  inicioPelea = desde; if (desde) { estado.pos = desde.pos; estado.top = desde.top; actual = estPose(estado.pos, estado.top); }   // practice starts already in the position
  if (params.get('pos')) { estado.pos = params.get('pos'); estado.top = params.get('yo') === 'bot' ? 1 : 0; estado.en = (params.get('en') || '100,100').split(',').map(Number); actual = estPose(estado.pos, estado.top); }   // test hook: ?pos=montada&yo=bot&en=40,80
  ponerOficio();
  animar(estPose(estado.pos, estado.top), .9).then(() => {});
  actualizarMarcador();
  iniciarTurno();
}

// The skill of the belt only counts for the fighters that the computer plays
function ponerOficio() { personajes.forEach((pj, i) => Object.defineProperty(pj, 'oficio', { value: humano(i) ? 0 : CINTOS[cintoDe(i)].oficio, enumerable: false, configurable: true, writable: true })); calcularValores(personajes); }
function humano(i) { return ajustes.modo === '2j' || (ajustes.modo === 'cpu' && i === 0); }

function actualizarMarcador() {
  for (const i of [0, 1]) {
    $('n' + i).textContent = nomF(i);
    $('c' + i).style.background = personajes[i].color;
    $('p' + i).textContent = estado.pts[i];
    $('l' + i).classList.toggle('activo', !estado.fin && estado.activo === i);
    const e = estado.en[i], b = $('e' + i).firstElementChild;
    b.style.width = e + '%'; b.style.background = e > 55 ? 'var(--bien)' : e > 25 ? 'var(--acento)' : 'var(--mal)';
    $('l' + i).title = `${nomF(i)}: ${tr('energy', 'energía')} ${Math.round(e)}%`;
  }
  $('bCinto').style.display = ajustes.modo === '2j' ? 'none' : ''; $('bCinto').innerHTML = dibujoCinto(cintoDe(1)); $('bCinto').title = nomCinto(cintoDe(1)); $('bCinto').setAttribute('aria-label', $('bCinto').title);
  $('posNombre').textContent = nomP(estado.pos);
  $('turnoTxt').textContent = (posActual().neutral ? tr('Turn ', 'Turno ') : '') + `${Math.min(estado.turno + 1, ajustes.turnos)}/${ajustes.turnos}` + (posActual().neutral ? '' : ` · ${nomF(estado.top)} ${tr('on top', 'arriba')}`);
}

const NOTA_MARCA = {
  [M.defSub]: ['defending submissions', 'defiende las sumisiones'], [M.defPos]: ['blocking changes of position', 'bloquea los cambios de posición'],
  [M.hold]: ['settled and heavy', 'acomodado y pesado'], [M.prepSub]: ['submission set up', 'sumisión preparada'], [M.prepPos]: ['next move set up', 'movimiento preparado'],
};
const marcaMapa = t => t.mapa ? `<span class="demapa">${icono('mapa')}${tr('My map', 'Mi mapa')}</span>` : '';
let verPct = false, pestana = 'atacar', repintarPanel = () => {};
function iniciarTurno() {
  if (estado.fin) return;
  if (estado.turno >= ajustes.turnos) return terminarPorPuntos();
  actualizarMarcador();
  const i = estado.activo, ops = opcionesPara(estado.pos, rolDe(i));
  if (humano(i)) {
    verPct = !!ajustes.verpct; pestana = 'atacar'; pintarTurno.tocada = false;
    repintarPanel = () => pintarTurno(i, ops); repintarPanel();
    if (params.has('clic') && !iniciarTurno.probado) {   // test hook for screenshots: ?clic=index
      iniciarTurno.probado = true;
      setTimeout(() => { const b = document.querySelectorAll('#opciones .op')[+params.get('clic')]; if (b) b.click(); }, 300);
    }
  } else {
    repintarPanel = () => panelEstado('accion', '<span class="spin"></span>', tr(`${nomF(i)} is thinking…`, `${nomF(i)} está pensando…`)); repintarPanel();
    setTimeout(() => turnoCPU(i, ops), AUTO ? 0 : 1100 / ajustes.vel);
  }
}

function pintarTurno(i, ops) {
  const rol = rolDe(i);
  panelEstado('elegir', `<span class="punto" style="background:${personajes[i].color}"></span>`, ajustes.modo === '2j' ? tr(`${nomF(i)}: your move`, `${nomF(i)}: te toca`) : tr('Your move', 'Te toca'));
  $('panelSub').textContent = nomP(estado.pos) + (rol === 'n' ? '' : ', ' + rolP(estado.pos, rol)) + '. ' + descP(estado.pos);
  $('bPct').classList.toggle('on', verPct);
  $('marcas').innerHTML = [i, 1 - i].filter(k => estado.marca[k]).map(k => `<span><i class="punto" style="background:${personajes[k].color}"></i>${nomF(k)}: ${tr(...NOTA_MARCA[estado.marca[k]])}</span>`).join('') +
    (estado.quieto[i] >= 2 ? `<span>${tr('One more hold here gives them 2 points', 'Si volvés a aguantar acá, 2 puntos para el rival')}</span>` : '');
  const mala = MALAS.has(estado.pos + '/' + rol), grupos = {};
  for (const t of ops) (grupos[intencion(t, estado.pos)] = grupos[intencion(t, estado.pos)] || []).push(t);
  const tabs = ['atacar', mala ? 'escapar' : 'avanzar', 'defender', 'aguantar']; if (!mala && grupos.escapar) tabs.splice(2, 0, 'escapar');
  if (!tabs.includes(pestana)) pestana = tabs[0];
  if (!pintarTurno.tocada && !grupos[pestana]) pestana = tabs[1];
  $('intenciones').innerHTML = tabs.map(k => `<button role="tab" data-k="${k}" class="${k === pestana ? 'on' : ''} ${grupos[k] ? '' : 'nada'}" aria-selected="${k === pestana}" style="--c:${INT[k].color}" title="${tr(...INT[k].d)}">${icono(INT[k].ic)}${tr(...INT[k].n)}</button>`).join('');
  $('intenciones').querySelectorAll('button').forEach(b => b.onclick = () => { pestana = b.dataset.k; pintarTurno.tocada = true; pintarTurno(i, ops); $('opciones').scrollTop = 0; });
  const cont = $('opciones'); cont.innerHTML = '';
  const lista = (grupos[pestana] || []).slice().sort((a, b) => (b.mapa || 0) - (a.mapa || 0));   // first the ones the user knows from the map
  if (!lista.length) cont.innerHTML = `<p class="nadie">${tr(...INT[pestana].no)}</p>`;
  const mejor = ajustes.pista ? ops.reduce((a, b) => Q(b, i) > Q(a, i) ? b : a) : null;
  for (const t of lista) {
    const p = P(t, i), w = document.createElement('div');
    w.className = 'opw' + (t === mejor ? ' pista' : '');
    w.innerHTML = `<div class="f0"><button class="op">${destinoDe(t, i, true) ? `<span class="mini" style="--c:${(TIPOS[t.tipo] || {}).color || '#4cc9f0'}"><img alt="">${iconoTipo(t.tipo)}<span class="play">${icono('ver')}</span></span>` : iconoTipo(t.tipo)}<span class="cuerpo"><span class="n">${nomT(t)}</span>${marcaMapa(t)}<span class="que">${descT(t)}</span>
        <span class="sub"><span class="gasto" title="${tr('Energy it costs', 'Energía que gasta')}">${icono('rayo')}${t.clase === 'hold' || t.clase === 'esperar' ? '+' : costo(t)}</span> · ${nomTipo(t.tipo)}${t.pts ? ' · +' + t.pts : ''}${t.clase ? '' : ' · ' + textoResultado(t, i)}</span></span>
        ${verPct ? `<span class="pctc"><span class="pct">${pct(p)}</span><span class="barrita"><i style="width:${p * 100}%;background:${colorPct(p)}"></i></span></span>` : ''}</button>
      <button class="mas" title="${tr('What is it?', '¿Qué es?')}" aria-label="${tr('Details', 'Detalles')}">${icono('info')}</button></div>`;
    // the picture (or the i) opens the video and the explanation; the rest of the button does the move
    w.querySelector('.op').onclick = e => e.target.closest('.mini') ? abrirTecnica(t, i, true) : jugar(i, t);
    w.querySelector('.mas').onclick = () => abrirTecnica(t, i, true);
    cont.appendChild(w);
    const mini = w.querySelector('.mini img'), D = mini && destinoDe(t, i, true); if (D) fotos.pedir(mini, D.clave, D.top);
  }
}
// The picture of the place where a move ends: { clave, top, donde } (null for moves that do not change the position)
function destinoDe(t, i, exito) {
  if (t.clase) return null;
  if (exito && t.a === 'SUB') return t.anim && POSTURAS[t.anim] ? { clave: t.anim, top: topDe(t, i, estado.top), donde: nomT(t) } : null;
  const r = resultado(t, i, exito, estado); return POSTURAS[r.pos] ? { clave: r.pos, top: r.top, donde: dondeQueda(r, i) } : null;
}
const pedirFotos = d => d.querySelectorAll('img[data-clave]').forEach(g => fotos.pedir(g, g.dataset.clave, +g.dataset.top));
// Everything that moves the chance right now, with how much it moves it (log-odds): [weight, English, Spanish]
function factores(t, i, st = estado) {
  const f = [], g = grupo(t), my = st.marca[i], el = st.marca[1 - i];
  if (!g) return f;
  const cy = -CANSA * (1 - st.en[i] / 100), cr = CANSA * (1 - st.en[1 - i] / 100);
  if (cy < -.35) f.push([cy, 'You are tired: the grips open and the movement arrives late.', 'Estás cansado: los agarres se abren y el movimiento llega tarde.']);
  if (cr > .35) f.push([cr, 'The opponent is tired and reacts late.', 'El rival está cansado y reacciona tarde.']);
  if (g === 'sub') {
    const frio = FRIO[t.desde[0]] ?? .7;
    if (my === M.prepSub) f.push([.6, 'You set it up first: the arm or the neck is already half won.', 'La preparaste antes: el brazo o el cuello ya están medio ganados.']);
    else if (frio > .3) f.push([-frio, 'It is not set up: the opponent still has the arms in and the neck hidden.', 'No está preparada: el rival todavía tiene los brazos adentro y el cuello escondido.']);
    if (el === M.defSub) f.push([-1.4, 'The opponent is already defending submissions.', 'El rival ya está defendiendo las sumisiones.']);
  } else {
    if (my === M.prepPos) f.push([.8, 'You set it up first: the balance is already broken.', 'Lo preparaste antes: el equilibrio ya está roto.']);
    if (el === M.defPos) f.push([-1.2, 'The opponent is already blocking changes of position.', 'El rival ya está bloqueando los cambios de posición.']);
    if (el === M.hold) f.push([-.35, 'The opponent is settled and heavy.', 'El rival está acomodado y pesado.']);
  }
  const a = personajes[i], b = personajes[1 - i];
  for (const [k, dif, en, es] of [['f', (a.fuerza - b.fuerza) / 3, ['You are stronger, and here strength helps.', 'The opponent is stronger, and here strength counts.'], ['Tenés más fuerza, y acá la fuerza ayuda.', 'El rival tiene más fuerza, y acá la fuerza cuenta.']],
    ['w', (a.peso - b.peso) / 20, ['Your weight is the right one for this.', 'The difference in weight works against you here.'], ['Tu peso te sirve para esto.', 'La diferencia de peso te juega en contra acá.']],
    ['h', (a.altura - b.altura) / 15, ['Your height helps: the length of arms and legs matters here.', 'The difference in height works against you here.'], ['Tu altura ayuda: acá importa el largo de brazos y piernas.', 'La diferencia de altura te juega en contra acá.']]]) { const x = (t.m[k] || 0) * dif; if (Math.abs(x) > .06) f.push([x, en[x > 0 ? 0 : 1], es[x > 0 ? 0 : 1]]); }
  const o = (a.oficio || 0) - (b.oficio || 0), c = humano(i) ? 1 - i : i;
  if (Math.abs(o) > .1) f.push([o, ...(humano(i) ? o > 0 ? ['The opponent is a ' + CINTOS[cintoDe(c)].n[0].toLowerCase() + ' and still leaves gaps.', 'El rival es ' + CINTOS[cintoDe(c)].n[1].toLowerCase() + ' y todavía deja huecos.'] : ['The opponent is a ' + CINTOS[cintoDe(c)].n[0].toLowerCase() + ' and defends very well.', 'El rival es ' + CINTOS[cintoDe(c)].n[1].toLowerCase() + ' y defiende muy bien.']
    : o > 0 ? ['A ' + CINTOS[cintoDe(c)].n[0].toLowerCase() + ' has polished this move.', 'Un ' + CINTOS[cintoDe(c)].n[1].toLowerCase() + ' tiene este movimiento muy pulido.'] : ['A ' + CINTOS[cintoDe(c)].n[0].toLowerCase() + ' still does this with mistakes.', 'Un ' + CINTOS[cintoDe(c)].n[1].toLowerCase() + ' todavía lo hace con errores.'])]);
  return f.sort((x, y) => Math.abs(y[0]) - Math.abs(x[0]));
}
const factoresHTML = f => f.map(([x, en, es]) => `<div class="${x > 0 ? 'mas_' : 'menos_'}"><span>${tr(en, es)}</span></div>`).join('');

// ---------- The page of a technique: video, why it can work, where it goes ----------
let ficha = null; if (video) video.control = control;
const lee = (tit, html, abierto = false) => html ? `<details class="lee" ${abierto ? 'open' : ''}><summary>${tit}</summary>${html}</details>` : '';
// st: situation in which it is explained · jugable: shows the "Do it" button
function abrirTecnica(t, i, jugable, st = estado, exito = true) {
  st = { pos: st.pos, top: st.top, en: [...st.en], marca: [...st.marca], quieto: [...st.quieto] };
  ficha = { t, i, st, jugable, exito }; pintarFicha(); abrir('mTec'); document.querySelector('#mTec .rolla').scrollTop = 0; ponerVideo();
}
function destinoEn(t, i, exito, st) {
  if (t.clase) return null;
  if (exito && t.a === 'SUB') return t.anim && POSTURAS[t.anim] ? { clave: t.anim, top: topDe(t, i, st.top) } : null;
  const r = resultado(t, i, exito, st); return { clave: r.pos, top: r.top };
}
function pintarFicha() {
  if (!ficha) return;
  const { t, i, st, jugable } = ficha, rol = rolEn(st.pos, st.top, i), si = destinoEn(t, i, true, st), sub = t.a === 'SUB';
  $('tecTit').innerHTML = `${iconoTipo(t.tipo)}<span>${nomT(t)} ${marcaMapa(t)}</span>`;
  $('vSel').innerHTML = t.clase ? '' : [[true, 'var(--bien)', tr('If it works', 'Si sale')], [false, 'var(--mal)', tr('If it fails', 'Si falla')]].map(([k, c, n]) => `<button data-k="${k ? 1 : ''}" class="${k === ficha.exito ? 'on' : ''}" style="--c:${c}">${n}</button>`).join('');
  $('vSel').querySelectorAll('button').forEach(b => b.onclick = () => { ficha.exito = !!b.dataset.k; pintarFicha(); ponerVideo(); });
  const cs = si ? contactosDe(si).filter(c => c.i === i) : t.clase && video ? (fotos.preparar(), contactos(gesto(t, i, estPose(st.pos, st.top), fotos.l), i).map((c, k) => ({ ...c, k })).filter(c => c.i === i)) : [], f = factores(t, i, st), r = !sub && si ? resultado(t, i, true, st) : null;
  const abiertas = [...$('tecTexto').querySelectorAll('.lee')].map(d => d.open);
  $('tecTexto').innerHTML = `<ol id="vPasos">${pasosTexto(descT(t)).map((x, k) => `<li><button data-k="${k}"><b>${k + 1}</b><span>${x}</span></button></li>`).join('')}</ol>` +
    (t.clase ? '' : `<p style="margin:0 0 10px"><b>${tr('If it works', 'Si sale')}:</b> ${sub ? tr('you win the match', 'ganás la pelea') : dondeQueda(r, i)}${t.pts ? ` (+${t.pts} ${tr('points', 'puntos')})` : ''}. <b>${tr('If it fails', 'Si falla')}:</b> ${t.fallo ? dondeQueda(resultado(t, i, false, st), i) : tr('the position does not change', 'la posición no cambia')}.</p>`) +
    (verPct && jugable ? `<p style="margin:0 0 10px"><b>${tr('Chance now', 'Probabilidad ahora')}:</b> ${pct(P(t, i))}</p>` : '') +
    lee(tr('Why it can work, or not', 'Por qué puede salir o no'), `<p>${tipT(t)}</p>${jugable ? factoresHTML(f) || (t.clase ? '' : `<p>${tr('Right now nothing helps or hurts it much.', 'En este momento nada la ayuda ni la perjudica mucho.')}</p>`) : ''}${t.clase ? '' : `<p><b>${tr('How they stop it', 'Cómo te la frenan')}:</b> ${defT(t)}</p><p class="peq">${tr('Source of the success rate', 'Fuente de la probabilidad')}: ${t.src === 'EST' ? tr('Estimate', 'Estimación') : FUENTES[t.src].corto}</p>`}`) +
    lee(tr('Grips at the end', 'Agarres al final'), cs.map(c => `<div class="ag"><span class="num" style="--c:${personajes[i].color}">${c.k + 1}</span>${tr(...c.txt)}</div>`).join('')) +
    lee(`${tr('The position now', 'La posición ahora')}: ${nomP(st.pos)}`, guiaHTML(st.pos, rol)) +
    (r && r.pos !== st.pos ? lee(`${tr('Where you go', 'A dónde vas')}: ${nomP(r.pos)}`, guiaHTML(r.pos, rolEn(r.pos, r.top, i))) : '');
  $('vPasos').querySelectorAll('button').forEach(b => b.onclick = () => { if (video && video.listo && video.cortes) { video.ir(video.cortes[+b.dataset.k] + .002); video.pasoAnt = +b.dataset.k; video.pausa = false; } });
  if (abiertas.length) $('tecTexto').querySelectorAll('.lee').forEach((d, k) => { d.open = !!abiertas[k]; });
  $('bHacer').style.display = jugable ? '' : 'none'; $('bHacer').textContent = tr('Do it', 'Hacer') + ': ' + nomT(t);
}
function contactosDe(D) {
  const [r1, r2] = Object.keys(POSTURAS[D.clave]), T = D.top ?? 0, est = [];
  est[T] = { enl: enlacesDe(D.clave, r1).map(e => ({ e, w: 1 })) }; est[1 - T] = { enl: enlacesDe(D.clave, r2).map(e => ({ e, w: 1 })) };
  return contactos(est, ficha ? ficha.i : 0).map((c, k) => ({ ...c, k }));
}
// The same steps that the match uses (see jugar), for the second pair of fighters
function ponerVideo() {
  if (!video) { document.querySelector('.vid').style.display = 'none'; return; }
  const { t, i, st, exito } = ficha, ini = estPose(st.pos, st.top), pasos = [], g = t.clase && (fotos.preparar(), gesto(t, i, ini, fotos.l));
  if (g) pasos.push({ plan: e => { const p = trayecto(e, g, { ...NORMAL, arco: 0 }, i); return { destino: p.destino, en: conRuta(p.en, rutaGesto(t.gesto), i) }; }, dur: 1.3, extra: 1.6 });
  else {
    for (const p of pasosDe(t, i, exito, st)) pasos.push({ plan: e => planDe(p, e, i), dur: p.dur, extra: p.exacto ? 1.2 : 0, tec: p.tec, exacto: p.exacto });
  }
  const fin = t.clase ? null : destinoEn(t, i, exito, st);
  video.contactos = g ? contactos(g, i) : fin && POSTURAS[fin.clave] ? contactosDe(fin) : null;
  video.deLado = t.id === 'suplex'; video.aLosPies = exito && !!FINAL[t.id];
  // the steps share the time in which the bodies move
  const mueve = pasos.reduce((a, p) => a + p.dur, 0), total = .4 + pasos.reduce((a, p) => a + p.dur + p.extra, 0), np = exito ? pasosTexto(descT(t)).length : 1; video.cortes = Array.from({ length: np }, (_, k) => k ? (.4 + mueve * k / np) / total : 0);
  document.querySelector('.vid').classList.add('carga'); video.abrir($('vCanvas'), ini, pasos, i);
}
function pintarControles() {
  if (!video.listo) return;
  document.querySelector('.vid').classList.remove('carga');
  if (!pintarControles.arrastra) $('vBarra').value = Math.round(video.avance * 1000);
  const { t, i, st, exito } = ficha, r = resultado(t, i, exito, st), fin = video.avance > .97, txt = fin && !t.clase ? (r.sub ? nomT(t) : nomP(r.pos)) : video.avance < .12 ? nomP(st.pos) : '';
  if ($('vPie').textContent !== txt) $('vPie').textContent = txt;
  const pa = exito ? video.pasoEn(video.avance) : -1; document.querySelectorAll('#vPasos button').forEach((b, k) => b.classList.toggle('on', k === pa));
  const ic = video.pausa ? 'ver' : 'pausa'; if ($('vPausa').dataset.ic !== ic) { $('vPausa').dataset.ic = ic; $('vPausa').innerHTML = icono(ic); }
}
function abrirPosicion() {
  const i = humano(estado.activo) ? estado.activo : 0, T = estado.top ?? 0;
  $('posTit').innerHTML = nomP(estado.pos); ficha = null;
  $('posTexto').innerHTML = `<figure class="foto" style="--c:var(--borde)"><div><img alt="" data-clave="${estado.pos}" data-top="${T}"></div></figure>` + guiaHTML(estado.pos, rolDe(i)) +
    `<h3>${tr('Who holds what', 'Quién agarra qué')}</h3>` + listaAgarres(verAgarres(), j => personajes[j].color, nomF);
  pedirFotos($('posTexto')); abrir('mPos');
}

function textoResultado(t, i) {
  if (t.a === 'SUB') return tr('wins the match', 'gana la pelea');
  const r = resultado(t, i, true, estado);
  return '→ ' + nomP(r.pos) + (POSICIONES[r.pos].neutral ? '' : r.top === i ? tr(' (top)', ' (arriba)') : tr(' (bottom)', ' (abajo)'));
}
const dondeQuedaCorto = (r, i) => r.sub ? tr('to win', 'para ganar') : '→ ' + nomP(r.pos);
function dondeQueda(r, i) {
  if (r.sub) return tr('you win by submission', 'ganás por sumisión');
  const n = nomP(r.pos); return POSICIONES[r.pos].neutral ? n : `${n} (${rolP(r.pos, r.top === i ? 'top' : 'bot')})`;
}
const colorPct = p => `hsl(${Math.round(Math.max(0, Math.min(1, (p - .1) / .7)) * 120)}, 70%, 52%)`;

function turnoCPU(i, ops) {
  if (estado.fin) return;
  if (ocupado) return setTimeout(() => turnoCPU(i, ops), 500);
  ops = opcionesCinto(ops, cintoDe(i)); const elegida = elegirCinto(ops, ops.map(t => Q(t, i)), cintoDe(i), estado.usadas[i]); estado.usadas[i][elegida.id] = (estado.usadas[i][elegida.id] || 0) + 1;
  jugar(i, elegida);
}

// The history keeps functions, so it can be shown in either language
function log(f, clase = '', ic = '') { estado.log.push({ f, clase, ic }); }
function pintarLog() {
  $('log').innerHTML = estado.log.length ? estado.log.slice().reverse().map(l => `<div class="${l.clase}">${l.ic}<div>${l.f()}</div></div>`).join('') : `<div class="vacio">${tr('No moves yet.', 'Todavía no hay movimientos.')}</div>`;
}
function panelEstado(est, ic, titulo) {
  if (est === 'accion') { $('panel').classList.remove('agarres'); $('bAgarres').classList.remove('on'); }
  $('panel').dataset.estado = est;
  $('cabIc').innerHTML = ic;
  $('panelTitulo').textContent = titulo;
}
// Shows what just happened plus the coach's notes, and waits for "Continue" (or a short pause when nobody needs to read it).
const ICC = { def: 'escudo2', coach: 'coach', porque: 'mal' };
function panelResultado(i, t, exito, titulo, linea, coach, final = false) {
  repintarPanel = () => {
    panelEstado('resultado', `<span class="gran ${exito ? 'bien' : 'mal'}">${icono(exito ? 'ok' : 'mal')}</span>`, titulo());
    $('resCoach').innerHTML = `<p class="peq" style="display:flex;gap:8px;align-items:center;margin:0 0 4px">${iconoTipo(t.tipo, 'ict chico')}<span>${nomF(i)} · ${linea()}</span></p>` +
      coach.map(([k, h]) => `<div class="bloque ${k}">${icono(ICC[k])}<div>${h()}</div></div>`).join('');
    $('bRepe').innerHTML = icono('ver') + tr('Watch it again', 'Verlo de nuevo'); $('bRepe').onclick = panelResultado.repe;
    $('resCoach').querySelectorAll('[data-mejor]').forEach(b => b.onclick = () => panelResultado.otra(b.dataset.mejor));
    $('bSeguir').textContent = final ? tr('See the result', 'Ver el resultado') : tr('Continue', 'Seguir');
  };
  repintarPanel();
  $('resultado').scrollTop = 0;
  const b = $('bSeguir'), alguien = humano(0) || humano(1);
  return new Promise(res => {
    let hecho = false;
    const fin = () => { if (!hecho) { hecho = true; b.onclick = null; res(); } };
    b.onclick = fin;
    if (AUTO) return fin();
    if (!alguien) setTimeout(fin, (coach.length ? 3000 : 1600) / ajustes.vel);
    else if (!coach.length && !humano(i)) setTimeout(fin, 2600 / ajustes.vel);
  });
}

// Rates the decision BEFORE rolling the dice (compares with every other option).
function evaluar(i, t) {
  const lista = opcionesPara(estado.pos, rolDe(i)).map(o => ({ o, q: Q(o, i), p: P(o, i) })).sort((a, b) => b.q - a.q);
  const mejor = lista[0], yo = lista.find(x => x.o === t), dif = mejor.q - yo.q, puesto = lista.indexOf(yo) + 1, n = lista.length;
  estado.dec.total++;
  if (dif < .12) estado.dec.mejor++;
  if (dif < .9) estado.dec.buenas++;
  anotarProgreso(estado, i, dif < .9);
  const nota = () => dif < .12 ? tr('Best option in this moment!', '¡La mejor opción en este momento!') : dif < .9 ? tr(`Very good (number ${puesto} of ${n}).`, `Muy buena (número ${puesto} de ${n}).`)
    : dif < 2.2 ? tr(`Okay (number ${puesto} of ${n}).`, `Aceptable (número ${puesto} de ${n}).`) : tr(`Poor choice (number ${puesto} of ${n}).`, `Mala elección (número ${puesto} de ${n}).`);
  return { nota, mejor, yo, dif, lista };
}

// Coach: explains WHY the decision was good or bad. Everything is computed now and written later in the chosen language.
function explicar(i, t, ev) {
  const st = { ...estado }, m = ev.mejor.o, enI = st.en[i], enJ = st.en[1 - i], mj = st.marca[1 - i], pos = st.pos;
  const okYo = resultado(t, i, true, st), koYo = resultado(t, i, false, st), okM = resultado(m, i, true, st);
  const razones = () => {
    const r = [];
    if (!t.clase && ev.yo.p + .1 < ev.mejor.p && !m.clase) r.push(tr(`your choice only works ${pct(ev.yo.p)} of the time`, `tu elección solo sale el ${pct(ev.yo.p)} de las veces`));
    if (grupo(t) === 'sub' && mj === M.defSub) r.push(tr('they were already defending submissions', 'ya estaba defendiendo las sumisiones'));
    if (grupo(t) === 'pos' && mj === M.defPos) r.push(tr('they were already blocking changes of position', 'ya estaba bloqueando los cambios de posición'));
    if (t.fallo && (koYo.pos !== pos || koYo.top !== st.top)) r.push(tr(`if it fails you end up in ${dondeQueda(koYo, i)}`, `si falla terminás en ${dondeQueda(koYo, i)}`));
    if (!t.clase && enI < 30) r.push(tr('you were very tired to force it', 'estabas muy cansado para forzarlo'));
    if (okYo.sub && ev.yo.p < .15) r.push(tr('a submission that is not set up wastes energy: position before submission', 'una sumisión sin preparar gasta energía: primero la posición, después la sumisión'));
    if ((t.clase === 'hold' || t.clase === 'esperar') && !m.clase) r.push(tr('waiting gives the opponent a free turn', 'esperar le regala un turno al rival'));
    if (t.clase && t.clase.startsWith('def') && !m.clase) r.push(tr('defending is useful when the attack is coming; here you could move first', 'defender sirve cuando viene el ataque; acá podías moverte primero'));
    return r;
  };
  if (ev.dif >= 2.2) estado.lecciones.push(() => tr(`In ${nomP(pos).toLowerCase()}, <b>${nomT(m)}</b> was better than ${nomT(t)}${razones()[0] ? ': ' + razones()[0] : ''}.`, `En ${nomP(pos).toLowerCase()}, <b>${nomT(m)}</b> era mejor que ${nomT(t)}${razones()[0] ? ': ' + razones()[0] : ''}.`));
  return () => {
    const mas = [], otra = ev.dif >= .12;
    if (!otra) mas.push(tipT(t));
    else {
      const r = razones(); if (r.length) mas.push(tr('Why: ', 'Por qué: ') + r.join('; ') + '.');
      mas.push(`<b>${nomT(m)}:</b> ${tipT(m)}`);
      if (enJ < 35 && grupo(m) === 'sub') mas.push(tr('They are tired: now is the time to finish.', 'Está cansado: es el momento de finalizar.'));
    }
    return `<b>${ev.nota()}</b>` + (otra ? ` ${tr('Better was', 'Era mejor')} <b>${nomT(m)}</b> (${pct(ev.mejor.p)}${m.clase ? '' : ' ' + dondeQuedaCorto(okM, i)}).` : '') +
      `<details class="leer"><summary>${tr('Read why', 'Leer por qué')}</summary>${mas.map(x => `<p>${x}</p>`).join('')}</details>` + (otra ? `<button class="chico" data-mejor="${m.id}">${icono('ver')}${tr('Watch the better move', 'Ver la mejor opción')}</button>` : '');
  };
}

// Why it did not work: what was against it in that moment, what the opponent did, and what would have helped, with numbers.
function porQueFallo(i, t, p) {
  const st = { ...estado, en: [...estado.en], marca: [...estado.marca], quieto: [...estado.quieto] }, g = grupo(t), f = factores(t, i, st).filter(x => x[0] < -.15).slice(0, 3);
  const con = c => prob(t, i, { ...st, en: c.en || st.en, marca: c.marca || st.marca }, personajes), par = (a, b) => i ? [b, a] : [a, b], mejoras = [];
  if (g) {
    const prep = opcionesPara(st.pos, rolEn(st.pos, st.top, i)).find(x => x.clase === (g === 'sub' ? 'prepSub' : 'prepPos'));
    if (prep && st.marca[i] !== M[prep.clase]) { const q = con({ marca: par(M[prep.clase], st.marca[1 - i]) }); if (q > p + .04) mejoras.push([q, () => tr(`set it up first with <b>${nomT(prep)}</b>: ${pct(p)} becomes ${pct(q)}`, `prepararla antes con <b>${nomT(prep)}</b>: de ${pct(p)} pasa a ${pct(q)}`)]); }
    if (st.marca[1 - i] === (g === 'sub' ? M.defSub : M.defPos)) { const q = con({ marca: par(st.marca[i], 0) }); mejoras.push([q, () => g === 'sub' ? tr(`they were waiting for a submission: attack the position instead, and come back to this later (${pct(q)} without that defense)`, `estaba esperando la sumisión: atacá la posición y volvé a esto después (${pct(q)} sin esa defensa)`) : tr(`they were blocking the movement: threaten a submission first (${pct(q)} without that defense)`, `estaba bloqueando el movimiento: amenazá primero con una sumisión (${pct(q)} sin esa defensa)`)]); }
    if (st.en[i] < 60) { const q = con({ en: par(Math.min(100, st.en[i] + 30), st.en[1 - i]) }); if (q > p + .03) mejoras.push([q, () => tr(`recover first: with 30% more energy it is ${pct(q)}`, `recuperar antes: con 30% más de energía es ${pct(q)}`)]); }
    mejoras.sort((a, b) => b[0] - a[0]);
  }
  return () => {
    if (t.clase) return `<b>${tr('Why it didn\'t work', 'Por qué no funcionó')}:</b> ` + tr('the opponent moved before you could settle. It costs little, and you can try again.', 'el rival se movió antes de que pudieras acomodarte. Cuesta poco, y podés probar de nuevo.');
    let h = `<b>${tr('Why it didn\'t work', 'Por qué no funcionó')}</b>`;
    h += f.length ? `<ul>${f.map(x => `<li>${tr(x[1], x[2])}</li>`).join('')}</ul>` : `<br>${p >= .5 ? tr(`Nothing was wrong: it works ${pct(p)} of the time, and this was one of the others.`, `No hiciste nada mal: sale el ${pct(p)} de las veces, y esta fue una de las otras.`) : tr(`Nothing special was against you, but it is a hard technique: it works only ${pct(p)} of the time.`, `Nada especial te jugó en contra, pero es una técnica difícil: sale solo el ${pct(p)} de las veces.`)}`;
    if (mejoras.length) h += `<p style="margin:6px 0 0"><b>${tr('Next time', 'La próxima')}:</b> ${mejoras.slice(0, 2).map(m => m[1]()).join('; ')}.</p>`;
    h += `<details class="leer"><summary>${tr('How they stopped it', 'Cómo te la frenó')}</summary><p>${defT(t)}</p></details>`;
    return h;
  };
}

// When the opponent attacks you: how you could have defended, and what led to it.
function explicarDefensa(i, t, exito) {
  const prev = estado.hist[estado.hist.length - 1], pt = prev && prev.i === 1 - i && !prev.exito && TECNICAS.find(x => x.id === prev.t), g = grupo(t), listo = estado.marca[1 - i] === (g === 'sub' ? M.defSub : M.defPos), en = estado.en[1 - i];
  if (exito && t.a === 'SUB') estado.lecciones.unshift(() => tr(`You were caught with the <b>${nomT(t)}</b>. `, `Te agarraron con <b>${nomT(t)}</b>. `) + defT(t));
  return () => {
    if (!exito) return `<b>${tr('Good defense!', '¡Buena defensa!')}</b> ` + tr(`${nomF(i)}'s ${nomT(t)} didn't work`, `No le salió: ${nomT(t)}`) + (listo ? tr(' because you were ready, and it cost them extra energy.', ' porque estabas listo, y le costó energía extra.') : '.');
    let s = tr(`${nomF(i)} got it: ${nomT(t)}.`, `Le salió a ${nomF(i)}: ${nomT(t)}.`) + ` <b>${tr('How to defend', 'Cómo se defiende')}:</b> ${defT(t)}`;
    if (!listo) s += ' ' + (g === 'sub' ? tr('In the game: Defend, against submissions, makes it much less likely.', 'En el juego: Defender, contra las sumisiones, lo hace mucho menos probable.') : tr('In the game: Defend, blocking the change of position, makes it much less likely.', 'En el juego: Defender, bloqueando el cambio de posición, lo hace mucho menos probable.'));
    if (en < 35) s += ' ' + tr('You were tired, and that made it easier.', 'Estabas cansado, y eso se lo hizo más fácil.');
    if (pt && pt.fallo) s += ' ' + tr(`It started when your ${nomT(pt)} failed.`, `Empezó cuando te falló ${nomT(pt)}.`);
    return s;
  };
}

// Holding, defending and setting up are small real movements, each one with its own grips (see gestos.js)
function gesto(t, i, base, L = luch) { return hacerGesto(t.gesto, base, i, L); }

async function jugar(i, t) {
  if (ocupado || estado.fin) return;
  ocupado = true;
  const p = P(t, i), ev = (humano(i) || (AUTO && i === 0)) ? evaluar(i, t) : null, defensa = (!humano(i) && humano(1 - i)) || (AUTO && i === 1);
  const exito = Math.random() < p;
  if (AUTO) console.log('JUGADA', estado.turno, i, t.id, exito);
  const sig = siguiente(t, i, exito, estado, personajes), falta = multa(t, i, estado), antes = [...estado.en];
  repintarPanel = () => panelEstado('accion', iconoTipo(t.tipo), `${nomF(i)}: ${nomT(t)}…`); repintarPanel(); await desenredado();
  const icLog = iconoTipo(t.tipo, 'ict chico'), coach = [];
  if (ev && !exito) coach.push(['porque', porQueFallo(i, t, p)]);
  if (ev) coach.push(['coach', explicar(i, t, ev)]);
  const foto = { pos: estado.pos, top: estado.top, en: [...estado.en], marca: [...estado.marca], quieto: [...estado.quieto] };
  panelResultado.otra = id => abrirTecnica(opcionesPara(foto.pos, rolEn(foto.pos, foto.top, i)).find(x => x.id === id), i, false, foto, true);
  panelResultado.repe = () => abrirTecnica(t, i, false, foto, exito);
  if (defensa && !t.clase && (exito || t.a === 'SUB' || estado.marca[1 - i] === M.defPos)) coach.push(['def', explicarDefensa(i, t, exito)]);
  const anotar = () => { for (const [k, h] of coach) log(h, 'coach', icono(ICC[k])); estado.hist.push({ i, t: t.id, exito }); };

  if (sig.sub) {
    await hacer(pasosDe(t, i, true, estado), i);
    golpeteo = { quien: 1 - i, t0: performance.now() / 1000 };
    estado.en = sig.en; actualizarMarcador();
    log(() => `<b>${nomF(i)}</b>: ${nomT(t)} <span class="chip bien">TAP</span> ${tr(`${nomF(1 - i)} taps out!`, `¡${nomF(1 - i)} se rinde!`)}`, '', icLog);
    anotar();
    await esperar(1200);
    await panelResultado(i, t, true, () => tr(`Submission! ${nomF(1 - i)} taps`, `¡Sumisión! ${nomF(1 - i)} se rinde`), () => `${nomT(t)} (${tr('chance', 'probabilidad')} ${pct(p)})`, coach, true);
    golpeteo = null;
    return terminar(i, () => tr(`${nomF(i)} wins by submission (${nomT(t)}).`, `${nomF(i)} gana por sumisión (${nomT(t)}).`));
  }

  const movido = sig.pos !== estado.pos || sig.top !== estado.top;
  if (t.clase) {
    await volver(); const g = gesto(t, i, actual);
    if (exito) { await animar(g, 1.3, 0, null, i, null, rutaGesto(t.gesto)); await esperar(450); }
    else { await animar(actual.map((e, k) => mezclar(e, g[k], .5, 0)), .6, 0); await animar(estPose(estado.pos, estado.top), .5, 0); }
  } else {
    await hacer(pasosDe(t, i, exito, estado), i);
  }
  if (exito) estado.pts[i] += t.pts;
  estado.pts[1 - i] += falta;
  const dE = [0, 1].map(k => Math.round(sig.en[k] - antes[k])), signo = x => (x > 0 ? '+' : '') + x;
  const energia = () => `${tr('energy', 'energía')} ${nomF(i)} ${signo(dE[i])}, ${nomF(1 - i)} ${signo(dE[1 - i])}`;
  const marcaNueva = sig.marca[i];
  const titulo = () => (t.clase ? `${nomT(t)}: ${exito ? tr('done', 'hecho') : tr('it doesn\'t hold', 'no lo logra')}` : `${nomT(t)}: ${exito ? tr('it works!', '¡sale!') : tr('it fails', 'falla')}`) + (exito && t.pts ? ` +${t.pts}` : '');
  const linea = () => `${tr('chance', 'probabilidad')} ${pct(p)} · ` + (movido ? tr('now ', 'ahora ') + dondeQueda(sig, i) + ' · ' : t.clase && exito && marcaNueva ? tr(...NOTA_MARCA[marcaNueva]) + ' · ' : '') + energia() + (falta ? tr(`. Stalling: 2 points for ${nomF(1 - i)}`, `. Falta de combatividad: 2 puntos para ${nomF(1 - i)}`) : '');
  log(() => `<b>${nomF(i)}</b>: ${nomT(t)} <span class="chip ${exito ? 'bien' : 'mal'}">${exito ? 'OK' + (t.pts ? ' +' + t.pts : '') : tr('FAIL', 'FALLA')}</span> ${linea()}`, '', icLog);
  anotar();
  Object.assign(estado, { pos: sig.pos, top: sig.top, en: sig.en, marca: sig.marca, quieto: sig.quieto });
  estado.turno++; estado.activo = 1 - i;
  actualizarMarcador();
  await panelResultado(i, t, exito, titulo, linea, coach);
  ocupado = false;
  iniciarTurno();
}

function terminarPorPuntos() {
  const [a, b] = estado.pts;
  if (a === b) return terminar(null, () => tr(`Draw, ${a} to ${b}.`, `Empate, ${a} a ${b}.`));
  const g = a > b ? 0 : 1;
  terminar(g, () => tr(`${nomF(g)} wins on points, ${Math.max(a, b)} to ${Math.min(a, b)}.`, `${nomF(g)} gana por puntos, ${Math.max(a, b)} a ${Math.min(a, b)}.`));
}

let pintarFin = () => {};
function terminar(ganador, texto) {
  estado.fin = true; ocupado = false;
  actualizarMarcador();
  const d = estado.dec, st = estado;
  repintarPanel = () => panelEstado('accion', `<span class="gran bien">${icono('trofeo')}</span>`, ganador == null ? tr('Match over: draw', 'Terminó: empate') : tr(`Match over: ${nomF(ganador)} wins`, `Terminó: gana ${nomF(ganador)}`)); repintarPanel();
  pintarFin = () => {
    $('finTitulo').innerHTML = icono('trofeo') + (ganador == null ? tr('Draw', 'Empate') : tr(`${nomF(ganador)} wins!`, `¡Gana ${nomF(ganador)}!`));
    let html = `<p>${texto()}</p>`;
    if (d.total) html += `<p>${tr(`Your decisions: <b>${d.mejor}</b> of ${d.total} were the best option (${Math.round(100 * d.mejor / d.total)}%), and ${d.buenas} were very good or better.`, `Tus decisiones: <b>${d.mejor}</b> de ${d.total} fueron la mejor opción (${Math.round(100 * d.mejor / d.total)}%), y ${d.buenas} fueron muy buenas o mejores.`)}</p>`;
    if (st.lecciones.length) html += `<h3>${tr('Lessons from this match', 'Lecciones de esta pelea')}</h3><ul>${st.lecciones.slice(0, 4).map(l => `<li>${l()}</li>`).join('')}</ul>`;
    const flojo = !AUTO && masDebil();
    if (flojo) html += `<p>${tr('Where you decide worst so far', 'Donde peor decidís hasta ahora')}: <b>${nombreLugar(flojo)}</b> (${progreso[flojo][1]}/${progreso[flojo][0]}). <button class="chico" id="bFlojo">${tr('Practice it', 'Practicarla')}</button></p>`;
    $('finTexto').innerHTML = html;
    if (flojo) $('bFlojo').onclick = () => { const [p, rol] = flojo.split('/'); cerrar('mFin'); nuevoCombate({ pos: p, top: rol === 'n' ? null : rol === 'top' ? 0 : 1 }); };
  };
  pintarFin();
  setTimeout(() => $('mFin').classList.add('ver'), 600);
  console.log('FIN', JSON.stringify({ ganador, texto: texto(), pts: estado.pts, hist: estado.hist.map(h => h.t + (h.exito ? '+' : '-')).join(' ') }));
  if (AUTO && !params.has('una')) setTimeout(() => { cerrar('mFin'); nuevoCombate(); }, 300);
}

// ---------- Personajes ----------
let recalcular = 0;
function pintarFichas() {
  const f = $('fichas'); f.innerHTML = '';
  personajes.forEach((pj, i) => {
    const d = document.createElement('div'); d.className = 'ficha';
    d.innerHTML = `<label>${tr('Name', 'Nombre')}</label><input type="text" maxlength="14" value="${nomF(i).replace(/["<>&]/g, '')}">
      <label>Color</label><div class="colores">${COLORES.map(c => `<button data-c="${c}" style="background:${c}" class="${c === pj.color ? 'sel' : ''}" title="${c}"></button>`).join('')}<input type="color" value="${pj.color}" title="${tr('Custom color', 'Otro color')}"></div>
      <label>${tr('Height', 'Altura')}: <b class="vA">${pj.altura} cm</b></label><input type="range" min="150" max="205" value="${pj.altura}" class="rA">
      <label>${tr('Weight', 'Peso')}: <b class="vP">${pj.peso} kg</b></label><input type="range" min="50" max="130" value="${pj.peso}" class="rP">
      <label>${tr('Strength', 'Fuerza')}: <b class="vF">${pj.fuerza} / 10</b></label><input type="range" min="1" max="10" value="${pj.fuerza}" class="rF">`;
    const aplicar = cuerpo => {
      guardar('personajes', personajes); actualizarMarcador();
      if (cuerpo) { luch[i].configurar(pj); if (sim) sim.construir(luch); }
      clearTimeout(recalcular); recalcular = setTimeout(() => { if (cuerpo) ponerOficio(); if (!estado.fin && !ocupado) repintarPanel(); }, 250);
    };
    d.querySelector('input[type=text]').oninput = e => { pj.nombre = e.target.value.replace(/[<>&"]/g, '').trim() || (i ? 'Green' : 'Red'); aplicar(); };
    d.querySelectorAll('.colores button').forEach(b => b.onclick = () => { pj.color = b.dataset.c; d.querySelectorAll('.colores button').forEach(x => x.classList.toggle('sel', x === b)); aplicar(true); });
    d.querySelector('input[type=color]').oninput = e => { pj.color = e.target.value; aplicar(true); };
    for (const [cl, k, u] of [['A', 'altura', ' cm'], ['P', 'peso', ' kg'], ['F', 'fuerza', ' / 10']]) {
      d.querySelector('.r' + cl).oninput = e => { pj[k] = +e.target.value; d.querySelector('.v' + cl).textContent = pj[k] + u; aplicar(true); };
    }
    f.appendChild(d);
  });
}

// ---------- Biblioteca ----------
let tecPct = false, soloMapa = false;
function pintarTecnicas() {
  const sel = $('selPos'), sin = $('selInt'), v = sel.value, w = sin.value;
  sel.innerHTML = `<option value="">${tr('All positions', 'Todas las posiciones')}</option>` + Object.keys(POSICIONES).map(k => `<option value="${k}">${nomP(k)}</option>`).join(''); sel.value = v;
  sin.innerHTML = `<option value="">${tr('Everything', 'Todo')}</option>` + INTENCIONES.map(k => `<option value="${k}">${tr(...INT[k].n)}</option>`).join(''); sin.value = w;
  sel.onchange = sin.onchange = pintarTecnicas;
  $('bTecPct').classList.toggle('primario', tecPct);
  $('fuentes').innerHTML = Object.entries(FUENTES).map(([k, f]) => `<p><b>${f.corto}:</b> ${tr(f.largo, FUENTE_ES[k])}</p>`).join('');
  const lista = [];
  for (const p in POSICIONES) if (!v || v === p) for (const t of TECNICAS) if (t.desde.includes(p) && (!soloMapa || t.mapa) && (!w || intencion(t, p) === w)) lista.push([t, p]);
  if (!soloMapa) lista.sort((a, b) => a[1] === b[1] ? (b[0].mapa || 0) - (a[0].mapa || 0) : 0);
  $('bSoloMapa').innerHTML = icono('mapa') + tr('My map', 'Mi mapa'); $('bSoloMapa').classList.toggle('primario', soloMapa); $('bSoloMapa').setAttribute('aria-pressed', soloMapa);
  const total = TECNICAS.filter(t => !t.clase).length;
  $('cuentaTec').textContent = soloMapa ? tr(`${lista.length} from your map`, `${lista.length} de tu mapa`) : tr(`${lista.length} options shown · ${total} techniques and ${TECNICAS.length - total} ways to hold, defend and set up. Some appear in several positions.`, `${lista.length} opciones · ${total} técnicas y ${TECNICAS.length - total} formas de aguantar, defender y preparar. Algunas aparecen en varias posiciones.`);
  $('tablaTec').innerHTML = lista.map(([t, p]) => {
    const rol = t.rol === 'n' ? '' : ` (${t.rol === 'top' ? tr('top', 'arriba') : tr('bottom', 'abajo')})`, res = t.clase ? '' : ' → ' + (t.a === 'SUB' ? tr('submission', 'sumisión') : nomP(t.a));
    return `<div class="tec"><div class="fila1">${iconoTipo(t.tipo)}<div class="cuerpo"><div class="n">${nomT(t)}</div>${marcaMapa(t)}
      <div class="sub">${nomTipo(t.tipo)} · ${nomP(p)}${rol}${res}${tecPct ? ' · ' + pct(t.p) : ''}${t.pts ? ' · +' + t.pts : ''}${t.clase ? '' : ` · <span class="desde" title="${tr('The opponent uses it from this belt on', 'El rival la usa desde este cinturón')}">${dibujoCinto(t.cinto)}</span>`}</div></div>
      <button data-ver="${t.id}" data-pos="${p}">${icono('ver')}${tr('Watch', 'Ver')}</button></div>
      <p class="que todo">${descT(t)}</p><details><summary>${tr('Why it works and how to stop it', 'Para qué sirve y cómo se defiende')}</summary><p><b>${tr('Why', 'Para qué')}:</b> ${tipT(t)}</p>${t.clase ? '' : `<p><b>${tr('Defense', 'Defensa')}:</b> ${defT(t)}</p><p class="peq">${tr('Source', 'Fuente')}: ${t.src === 'EST' ? tr('Estimate', 'Estimación') : FUENTES[t.src].corto}</p>`}</details></div>`;
  }).join('');
  $('tablaTec').querySelectorAll('[data-ver]').forEach(b => b.onclick = () => verTecnica(TECNICAS.find(t => t.id === b.dataset.ver), b.dataset.pos));
}

// "Watch" in the library: the same page, with rested fighters
function verTecnica(t, pos = t.desde[0]) {
  const top = POSICIONES[pos].neutral ? null : (t.rol === 'top' ? 0 : 1);
  abrirTecnica(t, 0, false, { pos, top, en: [100, 100], marca: [0, 0], quieto: [0, 0] });
}

// ---------- Menús ----------
function abrir(id) { $(id).classList.add('ver'); }
function cerrar(id) { $(id).classList.remove('ver'); if (id === 'mTec' && video) { video.cerrar(); ficha = null; } }
const AJ = ['modo', 'turnos', 'verpct', 'pista', 'marcas', 'gira', 'vel', 'calidad'], idAj = k => 'a' + k[0].toUpperCase() + k.slice(1);
$('bMenu').innerHTML = icono('menu'); $('bHist').innerHTML = icono('historial'); $('bInfoPos').innerHTML = icono('info');
document.querySelectorAll('[data-cierra]').forEach(b => { b.innerHTML = icono('cerrar'); b.onclick = () => cerrar(b.dataset.cierra); });
aplicarIdioma();
$('bIdioma').onclick = () => {
  IDIOMA = IDIOMA === 'en' ? 'es' : 'en'; guardar('idioma', IDIOMA);
  aplicarIdioma(); actualizarMarcador(); repintarPanel(); pintarFicha(); if ($('panel').classList.contains('agarres')) pintarAgarres();
  if (estado.fin) pintarFin();
};
const pintarAgarres = () => { $('agarres').innerHTML = listaAgarres(verAgarres(), j => personajes[j].color, nomF) || `<p class="nadie">${tr('No grips yet.', 'Todavía no hay agarres.')}</p>`; };
$('bAgarres').innerHTML = icono('mano');
$('bAgarres').onclick = () => { const on = $('panel').classList.toggle('agarres'); $('bAgarres').classList.toggle('on', on); if (on) pintarAgarres(); };
$('bPct').onclick = () => { verPct = !verPct; repintarPanel(); };
$('bSoloMapa').onclick = () => { soloMapa = !soloMapa; pintarTecnicas(); };
$('bTecPct').onclick = () => { tecPct = !tecPct; pintarTecnicas(); };
$('bMenu').onclick = () => abrir('menu');
$('menu').onclick = e => { if (e.target.closest('button') || e.target === $('menu')) cerrar('menu'); };
$('bHist').onclick = () => { pintarLog(); abrir('mHist'); };
$('bInfoPos').onclick = abrirPosicion; $('panelSub').onclick = abrirPosicion;
$('vPausa').onclick = () => { if (video.avance >= 1 && video.pausa) video.t = 0; video.pausa = !video.pausa; };
$('vLento').onclick = () => { video.vel = video.vel === .5 ? 1 : video.vel === 1 ? .25 : .5; $('vLento').textContent = { .5: '½×', 1: '1×', .25: '¼×' }[video.vel]; };
$('vBarra').oninput = e => { pintarControles.arrastra = true; if (video.listo) video.ir(e.target.value / 1000); }; $('vBarra').onchange = () => { pintarControles.arrastra = false; };
$('bHacer').onclick = () => { const f = ficha; cerrar('mTec'); if (f && !ocupado) jugar(f.i, f.t); };
// Choosing the belt of the opponent: for the match that is being played or for a new one
let cintoElegido = 1;
function pintarCintos() {
  $('listaCintos').innerHTML = CINTOS.map((x, c) => `<button data-c="${c}" class="${c === cintoElegido ? 'sel' : ''}" aria-pressed="${c === cintoElegido}">${dibujoCinto(c)}<span><b>${nomCinto(c)}</b><small>${tr(...x.d)}</small><small class="cuantas">${(n => tr(`${n} techniques`, `${n} técnicas`))(TECNICAS.filter(t => !t.clase && t.cinto <= c).length)}</small></span></button>`).join('');
  $('listaCintos').querySelectorAll('button').forEach(b => b.onclick = () => { cintoElegido = +b.dataset.c; pintarCintos(); });
  $('bCintoSigue').style.display = estado.fin ? 'none' : '';
}
const abrirCintos = () => { cintoElegido = ajustes.cinto; pintarCintos(); abrir('mCinto'); };
const usarCinto = () => { ajustes.cinto = cintoElegido; guardar('ajustes', ajustes); cerrar('mCinto'); };
$('bCinto').onclick = $('bCintoMenu').onclick = abrirCintos; $('bFinCinto').onclick = () => { cerrar('mFin'); abrirCintos(); };
$('bCintoSigue').onclick = () => { usarCinto(); ponerOficio(); actualizarMarcador(); if (!ocupado) repintarPanel(); };
$('bCintoNueva').onclick = () => { if (ocupado) return; usarCinto(); nuevoCombate(); };
$('bNuevo').onclick = () => { if (!ocupado) nuevoCombate(); };
$('bPracticar').onclick = () => { pintarPractica(); abrir('mPract'); };
$('bPersonajes').onclick = () => { pintarFichas(); abrir('mPersonajes'); };
$('bPersOk').onclick = () => cerrar('mPersonajes');
$('bTecnicas').onclick = () => { pintarTecnicas(); abrir('mTecnicas'); };
$('bAyuda').onclick = () => abrir('mAyuda');
$('bAyOk').onclick = () => { cerrar('mAyuda'); guardar('vioAyuda2', 1); };
$('bOtra').onclick = () => { cerrar('mFin'); nuevoCombate(inicioPelea); };
$('bVerTec').onclick = () => { cerrar('mFin'); pintarTecnicas(); abrir('mTecnicas'); };
$('bAjustes').onclick = () => { for (const k of AJ) $(idAj(k)).value = String(ajustes[k]); abrir('mAjustes'); };
$('bAjOk').onclick = () => {
  const antes = ajustes.calidad;
  for (const k of AJ) { const v = $(idAj(k)).value; ajustes[k] = ['turnos', 'verpct', 'pista', 'marcas', 'gira', 'vel'].includes(k) ? +v : v; }
  guardar('ajustes', ajustes);
  cerrar('mAjustes');
  if (antes !== ajustes.calidad) location.reload();
  ponerOficio(); actualizarMarcador(); if (!estado.fin && !ocupado) iniciarTurno();
};
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m && m.id !== 'mFin') cerrar(m.id); }));

if (params.has('tira')) {   // ?tira=technique|position|1|0 (works, who): the video as a strip of pictures in window.TIRA
  nuevoCombate(); const [id, pos, ok, yo] = params.get('tira').split('|'), t = TECNICAS.find(t => t.id === id), top = POSICIONES[pos].neutral ? null : t.rol === 'top' ? 0 : 1;
  ficha = { t, i: +(yo || 0), st: { pos, top, en: [100, 100], marca: [0, 0], quieto: [0, 0] }, exito: ok === '1' }; pintarFicha(); abrir('mTec'); $('vCanvas').width = 420; $('vCanvas').height = 320; ponerVideo(); video.grabar(1e9);
  const N = +(params.get('n') || 12), c = document.createElement('canvas'), W = 420, H = 320; c.width = W * 6; c.height = H * Math.ceil(N / 6); video.c.width = W; video.c.height = H;
  for (let j = 0; j < N; j++) { video.ir(j / (N - 1) * .8); video.cuadro(0); c.getContext('2d').drawImage(video.c, j % 6 * W, (j / 6 | 0) * H); }
  window.TIRA = c.toDataURL('image/jpeg', .9); console.log('LISTO', id, video.corte); return;
}
if (params.has('rutas')) {   // ?rutas=n/m&pruebas=N&tope=T: looks for a way around the other body for every technique that does not arrive well (contacts always on)
  nuevoCombate();
  const [n, m] = params.get('rutas').split('/').map(Number), N = +(params.get('pruebas') || 60), TOPE = +(params.get('tope') || 18), solo = params.get('ids'), azar = azarDe(+(params.get('semilla') || 11));
  const { de } = azar, F = fotos; F.preparar(); const L = F.l, S = new Simulador(L);
  // How much the bodies fly: space between them, height above the mat and hips far apart, beyond what the start and the end need
  const lindo = params.has('lindo'), PT = ['pelvis', 'pecho', 'cabeza', 'brazoi', 'brazod', 'antebrazoi', 'antebrazod', 'manoi', 'manod', 'musloi', 'muslod', 'piernai', 'piernad', 'piei', 'pied']; let vuelo = 0, muestras = [];
  const mirar = () => { const P = [0, 1].map(i => PT.map(p => S.posicion(i, p).clone())); let gap = 9; for (const a of P[0]) for (const b of P[1]) gap = Math.min(gap, a.distanceTo(b)); muestras.push([gap, Math.min(...P[0].map(p => p.y)), Math.min(...P[1].map(p => p.y)), P[0][0].distanceTo(P[1][0])]); };
  const medir = () => { const n = muestras.length, tope = [0, 1, 2, 3].map(j => Math.max(muestras[0][j], muestras[n - 1][j])); return muestras.reduce((a, m) => a + Math.max(0, m[0] - Math.max(.2, tope[0])) * 3 + Math.max(0, m[1] - tope[1] - .08) + Math.max(0, m[2] - tope[2] - .08) + Math.max(0, m[3] - tope[3] - .12), 0) * 5; };
  const probar = (t, st, ok, rutas, v, yo = 0) => {
    S.construir(L); let e = estPose(st.pos, st.top);
    const paso = (est, llega, ay) => { const c = est.map(copiarEst), J = resolverContactos(c, L); L.forEach((l, i) => l.aplicar(c[i], J[i])); S.ponerEnlaces(est.flatMap((x, i) => (x.enl || []).map(y => ({ i, e: y.e, w: y.w })))); S.llega = llega; const r = L.map((l, i) => S.referencia(l, est[i])); S.paso(r, .02, ay); return r; };
    let e0 = e; if (v) { const z = k => .05 * Math.sin(k * 12.9 + v * 78.2); e0 = e.map((x, i) => { const o = copiarEst(x); o.p.x += z(i); o.p.z += z(i + 3); return o; }); }
    for (let q = 0; q < .4; q += .02) paso(e0, false, [1, 1]);
    muestras = []; if (lindo) mirar(); let r, cu = 0, lejosAg = 0; for (const p of pasosDe(t, yo, ok, st, rutas)) { const pl = planDe(p, e, yo), D = p.dur + (p.exacto ? 1 : 0); for (let q = 0; q < D; q += .02) { const k = Math.min(1, q / p.dur); r = paso(pl.en(k), k > .85 && !!p.exacto, control(p.tec, yo, k)); if (lindo && ++cu % 5 === 0) mirar(); } e = pl.destino; if (p.agarre) S.enl.forEach(y => { if (y.i !== yo) return; const { pa, pb } = S.extremos(y); const d = pa.distanceTo(pb); lejosAg += 250 * Math.max(0, d - .05); if (d > .06) (probar.det = probar.det || []).push((y.e.txt || '?').trim() + ' ' + (d * 100).toFixed(0) + 'cm'); }); }
    if (lindo) vuelo = medir();
    return S.nota(r) + lejosAg + (lindo ? 90 : 50) * Math.max(0, S.lejos(r) - (lindo ? .75 : .85));
  };
  const gen = () => rutaAlAzar(azar);
  const muta = g => { const o = { ...g }, q = gen(); for (const k of ['s', 'r', 'y', 'a', 'b', 'd']) if (azar() < .22) o[k] = q[k]; if (azar() < .75) { const x = [...o.m]; for (let j = 0; j < 1 + azar() * 2; j++) { const c = Math.floor(azar() * 8); x[c] = azar() < .3 ? '0' : q.m[c]; } o.m = x.join(''); } if (azar() < .12) o.c = [de([0, .5, 1]), de([1, -1]), de([.14, .3]), 0]; return o; };
  const feo = R => (R || []).reduce((z, g) => z + (g ? g.s * 5 + Math.abs(g.y) * 5 + [...g.m].filter(x => x > 0).length * .5 + (g.d - 1) * 4 : 0), 0);
  (async () => { let k = 0;
    for (const t of TECNICAS) for (const pos of t.clase ? [] : t.desde) for (const yo of POSICIONES[pos].neutral ? [0, 1] : [0]) for (const ok of [true, false]) {
      const id = claveRuta(t, yo, ok, pos); if (solo ? !solo.split(',').includes(id) : false) continue; if (k++ % m !== n) continue;
      const st = { pos, top: POSICIONES[pos].neutral ? null : t.rol === 'top' ? 0 : 1, en: [100, 100], marca: [0, 0], quieto: [0, 0] }, np0 = pasosDe(t, yo, ok, st, null).length; let np = np0;
      const nota = R => { const x = probar(t, st, ok, R, 0, yo); if (x > mejor.n * 1.5 + 8) return x; const y = probar(t, st, ok, R, 1, yo); return (x + y + Math.max(x, y)) / 3; };
      if (lindo) {   // the route already arrives: now the one that arrives with the bodies closest together
        const ver = R => { const a = probar(t, st, ok, R, 0, yo), va = vuelo; if (a > 40) return { n: a, c: 1e6 }; const b = probar(t, st, ok, R, 1, yo); return { n: Math.max(a, b), v: (va + vuelo) / 2, c: (va + vuelo) / 2 + Math.max(0, Math.max(a, b) - 14) * 1.5 + (R || []).reduce((z, g) => z + (g && g.m ? g.s * 4 + Math.abs(g.y) * 5 + [...g.m].reduce((q, x, i) => q + (+x ? .35 + (i % 4 < 2 && x > 1 ? .4 : 0) + (i % 4 > 1 && x > 3 ? .3 : 0) : 0), 0) : 0), 0) }; };
        const R0 = RUTAS[id] || null, u0 = ver(R0); let u = { ...u0, R: R0 }, j = 0;
        if (u0.c > 3.5) for (; j < N && u.c > 2; j++) {
          let R; const azules = azar(), np = pasosDe(t, yo, ok, st, null).length, suave = () => { const g = gen(); g.s = de([0, .1, .15, .2, .3]); g.y = de([0, 0, .1, .15, .2, -.1]); g.d = de([1.25, 1.5, 1.8, 2.2]); return g; };
          if (azules < .3 || !u.R) { R = Array(np + (azar() < .45 ? 1 : 0)).fill(null); R[R.length - 1] = suave(); if (R.length > np) R[np - 1] = suave(); }
          else { R = u.R.map(g => g && { ...g, m: g.m }); while (R.length < np) R.push(null); const q = azar(); if (q < .1 && R.length === np) R.push(suave()); const x = R.length - 1 - (azar() < .35 && R.length > 1 ? 1 : 0); if (!R[x]) R[x] = suave(); else { const g = suave(), h = R[x] = { ...R[x] }; if (h.m) { for (const k of ['s', 'r', 'y', 'a', 'b', 'd']) if (azar() < .3) h[k] = g[k]; const z = [...h.m]; for (let i = 0; i < 1 + azar() * 2; i++) { const c = Math.floor(azar() * 8); z[c] = azar() < .4 ? '0' : g.m[c]; } h.m = z.join(''); } else Object.assign(h, g); if (azar() < .15) h.c = [de([0, .5, 1]), de([1, -1]), de([.05, .14, .3]), 0]; else if (azar() < .1) delete h.c; } }
          const w = ver(R); if (w.c < u.c) u = { ...w, R }; if (j % 5 === 0) await new Promise(r => setTimeout(r));
        }
        console.log('LINDA', id, 'vuelo', (u0.v ?? -1).toFixed(1), (u.v ?? -1).toFixed(1), 'c', u0.c.toFixed(1), u.c.toFixed(1), 'nota', u0.n.toFixed(0), u.n.toFixed(0), j, JSON.stringify(u.R).replace(/"/g, "'")); await new Promise(r => setTimeout(r)); continue;
      }
      let mejor = { n: 1e9, c: 1e9, R: null }; const ya = RUTAS[id] || null, n0 = nota(ya); mejor = { n: n0, c: n0 + feo(ya), R: ya }; let hechas = 0;
      if (params.has('dos') && n0 > TOPE && (!ya || ya.length === np)) { np++; }
      if (n0 > TOPE) for (; hechas < N && mejor.n > TOPE * .6; hechas++) {
        let R; if (hechas < N * .4 || !mejor.R) { R = Array(np).fill(null); if (mejor.R) mejor.R.slice(0, np).forEach((g, j) => { R[j] = g; }); R[np - 1] = gen(); if (np > np0 && azar() < .4) R[np0 - 1] = gen(); if (np0 > 1 && azar() < .5) R[0] = { ...gen(), ...(ok ? {} : { f: de([.15, .3, .45]) }) }; }
        else { R = mejor.R.map(g => g && { ...g }); while (R.length < np) R.push(gen()); const j = np > 1 && azar() < .4 ? Math.floor(azar() * (np - 1)) : np - 1; R[j] = R[j] ? muta(R[j]) : gen(); if (np0 > 1 && azar() < .1) R[0] = null; }
        const otra = RUTAS[claveRuta(t, yo, !ok, pos)], nc = t.claves.length; if (hechas < 1 && nc && otra) { R = mejor.R ? [...mejor.R] : Array(np).fill(null); for (let j = 0; j < nc; j++) R[j] = otra[j] || null; }   // the first steps are the same when it works and when it fails
        const x = nota(R), c = x + feo(R); if (c < mejor.c) mejor = { n: x, c, R };
        if (hechas % 5 === 0) await new Promise(r => setTimeout(r));
      }
      probar.det = []; probar(t, st, ok, mejor.R, 0, yo); console.log('DET', id, S.lejos(L.map((l, i) => S.referencia(l, estPose(resultado(t, yo, ok, st).pos || t.anim, topDe(t, yo, st.top))[i])))?.toFixed(2), probar.det.join(' · '));
      console.log('RUTA', id, mejor.n.toFixed(0), n0.toFixed(0), hechas, JSON.stringify(mejor.R).replace(/"/g, "'")); await new Promise(r => setTimeout(r));
    }
    console.log('LISTO'); })();
  return;
}
if (params.has('gestos')) {   // ?gestos=n/m&pruebas=N: for the ways to hold, defend and set up whose hands do not arrive, looks for the side, height and lean with which they do
  nuevoCombate(); const [n, m] = params.get('gestos').split('/').map(Number), N = +(params.get('pruebas') || 60), solo = params.get('ids'), azar = azarDe(+(params.get('semilla') || 7)), { de } = azar; fotos.preparar(); const L = fotos.l, S = new Simulador(L); let k = 0;
  const cambiar = (x, f) => x.split(';').map(y => y.trim()).filter(Boolean).map(f).join('; '), lado = c => c === 'i' ? 'd' : 'i', esMod = y => /^[a-z]+=/.test(y);
  const mutaFinal = x => { const y = x.split(';').map(y => y.trim()).filter(Boolean), j = Math.floor(azar() * y.length), m = /^([a-z]+)=(.+)$/.exec(y[j]);   // the locks also move both bodies and place the feet
    if (azar() < .3) { const i = y.findIndex(z => z.startsWith('via=')), g = rutaAlAzar(azar); let v = i < 0 ? [g.s / 2, g.r, .1, '1' + g.m] : y[i].slice(4).split(','); if (i >= 0) { const q = azar(); if (q < .15) { y.splice(i, 1); return y.join('; '); } if (q < .35) v[0] = de([0, .1, .15, .2, .3]); else if (q < .5) v[1] = g.r; else if (q < .6) v[2] = de([0, .1, .2, -.1]); else { const w = [...v[3]], k = 1 + Math.floor(azar() * 8); w[k] = de([0, 1, 2, 3, 4]); v[3] = w.join(''); } } const z = 'via=' + v.join(); if (i < 0) y.push(z); else y[i] = z; }
    else if (azar() < .3) { const c = de(['p', 'g', 'col', 'rp', 'rg', 'rcol']), i = y.findIndex(z => z.startsWith(c + '=')), v = i < 0 ? c.endsWith('g') ? [0] : [0, 0, 0] : y[i].split('=')[1].split(',').map(Number); while (!c.endsWith('g') && v.length < 3) v.push(0); const k = Math.floor(azar() * v.length), p = c.endsWith('p'), l = p ? .16 : 30; v[k] = +Math.max(-l, Math.min(l, v[k] + (p ? de([-.08, -.04, .04, .08]) : de([-14, -7, 7, 14])))).toFixed(2); const z = c + '=' + v.join(); if (i < 0) y.push(z); else y[i] = z; }
    else if (m && /^r?[mp][id]$/.test(m[1])) { const v = m[2].split(',').map(Number), k = Math.floor(azar() * 3); v[k] = +(v[k] + de([-.15, -.08, -.04, .04, .08, .15])).toFixed(2); y[j] = m[1] + '=' + v.join(); }
    else if (!m) y[j] = y[j].replace(azar() < .5 ? /:(\.\d+)/ : /:(\.\d+)(?=[^>]*$)/, (_, t) => ':' + Math.max(.05, Math.min(.95, +t + de([-.15, -.08, .08, .15]))).toFixed(2).replace(/^0/, ''));
    return y.join('; '); };
  const muta = x => { const q = azar();
    if (x.includes('R ')) return mutaFinal(x);
    if (q < .15) return cambiar(x, y => esMod(y) ? y : y.replace(/^(R )?mano([id])/, (_, r, c) => r ? _ : 'mano' + lado(c)));
    if (q < .3) return cambiar(x, y => esMod(y) || azar() < .4 ? y : y.replace(/> ((?:o\.)?(?:brazo|antebrazo|muslo|pierna|pie|hombro|mano))([id])\b/, (_, p, c) => `> ${p}${lado(c)}`));
    if (q < .4) return cambiar(x, y => esMod(y) || azar() < .4 ? y : y.replace(/:(f|b)?([id])\b/, (_, a, c) => `:${a || ''}${de([lado(c), c])}`));
    if (q < .6) return cambiar(x, y => esMod(y) || azar() < .3 ? y : y.replace(/(> [a-z.]+:)(\.\d+)/, (_, p, t) => p + Math.max(.05, Math.min(.95, +t + de([-.25, -.15, -.1, .1, .15, .25]))).toFixed(2).replace(/^0/, '').replace(/0$/, '')));
    if (q > .8) { const g = rutaAlAzar(azar), R = [de([0, 0, .1, .15, .2]), g.r, de([0, 0, .1]), +('1' + [...g.m].map(z => azar() < .55 ? '0' : z).join(''))], base = x.split(';').map(y => y.trim()).filter(y => y && !y.startsWith('via=')).join('; '); return azar() < .15 ? base : base + '; via=' + R.join(); }
    const M = {}; for (const y of x.split(';')) { const z = /^\s*(col|cue|p|g)=(.+)$/.exec(y); if (z) M[z[1]] = z[2].split(',').map(Number); }
    const c = de(['col', 'col', 'col', 'p', 'p', 'g', 'cue']), v = M[c] || []; const lim = (z, a) => Math.max(-a, Math.min(a, z));
    if (c === 'col') { const j = de([0, 0, 1, 2]); for (let i = 0; i < 3; i++) v[i] = v[i] || 0; v[j] = lim(v[j] + de([-12, -6, 6, 12, 18]), 28); } else if (c === 'p') { for (let i = 0; i < 3; i++) v[i] = v[i] || 0; const j = de([0, 2, 2, 1]); v[j] = +lim(v[j] + de([-.08, -.04, .04, .08]), .16).toFixed(2); } else if (c === 'g') v[0] = lim((v[0] || 0) + de([-10, 10, 18, -18]), 28); else v[0] = lim((v[0] || 0) + de([-6, 6]), 18);
    M[c] = v; return [...x.split(';').map(y => y.trim()).filter(y => y && !/^(col|cue|p|g)=/.test(y)), ...Object.entries(M).filter(([, v]) => v.some(z => z)).map(([c, v]) => `${c}=${v.join()}`)].join('; '); };
  const nota = (x, t, pos, top, yo) => {
    const ini = estPose(pos, top), ya = new Set(ini.flatMap(z => z.enl.map(y => y.e))); let est; try { est = hacerGesto(x, ini, yo, L); } catch (e) { return { c: 1e9 }; }
    const pl = trayecto(ini, est, { ...NORMAL, arco: 0 }, yo); pl.en = conRuta(pl.en, rutaGesto(x), yo); S.construir(L);
    const paso = es => { const c = es.map(copiarEst), J = resolverContactos(c, L); L.forEach((l, i) => l.aplicar(c[i], J[i])); S.ponerEnlaces(es.flatMap((x, i) => (x.enl || []).map(y => ({ i, e: y.e, w: y.w })))); S.paso(L.map((l, i) => S.referencia(l, es[i])), .02, [1, 1]); };
    for (let q = 0; q < .4; q += .02) paso(ini); let trabado = false;
    if (FINAL[t.id]) {   // a lock: exactly the movement of the video
      const antes = FINAL[t.id]; FINAL[t.id] = x; let e = ini, rr;
      for (const p of pasosDe(t, yo, true, { pos, top })) { const pp = planDe(p, e, yo); for (let q = 0; q < p.dur + 1; q += .02) { const k = Math.min(1, q / p.dur), es = pp.en(k), c = es.map(copiarEst), J = resolverContactos(c, L); L.forEach((l, i) => l.aplicar(c[i], J[i])); S.ponerEnlaces(es.flatMap((x, i) => (x.enl || []).map(y => ({ i, e: y.e, w: y.w })))); S.llega = k > .85; rr = L.map((l, i) => S.referencia(l, es[i])); S.paso(rr, .02, control(p.tec, yo, k)); } e = pp.destino; }
      FINAL[t.id] = antes; S.llega = false; trabado = S.lejos(rr) > .97;
    } else for (let q = 0; q < 2.3; q += .02) paso(pl.en(Math.min(1, q / 1.3)));
    let c = trabado ? 25 : 0, mal = 0, nuevos = 0; for (const y of S.enl) { const { pa, pb } = S.extremos(y), d = pa.distanceTo(pb) * 100; if (!ya.has(y.e)) { nuevos++; c += Math.max(0, d - 3); mal = Math.max(mal, d); } else if (d > 12) c += (d - 12) * .4; }
    const G = leerGesto(x); if (nuevos < G.enl.length + G.rival.length) return { c: 1e6, mal: 99 }; if (trabado) mal = Math.max(mal, 20); const a = (k, w) => (G.m[k] || []).reduce((z, y) => z + Math.abs(y) * w, 0); const fin = pl.destino, vu = trayecto(fin, ini, { ...NORMAL, arco: 0 }, yo); let r; if (c < 25 && !G.rival.length) { for (let q = 0; q < .9; q += .02) { const z = vu.en(Math.min(1, q / .45)); paso(z); r = L.map((l, i) => S.referencia(l, z[i])); } const v = S.lejos(r); if (v > .8) c += 8 + 20 * (v - .8); }   // and it has to be able to go back
    const via = G.m.via; return { c: c + a('col', .08) + a('cue', .05) + a('p', 12) + a('g', .06) + a('rcol', .05) + a('rp', 8) + a('rg', .04) + (via ? .8 + via[0] * 4 + Math.abs(via[2]) * 4 + [...String(via[3])].slice(1).filter(z => z > 0).length * .3 : 0), mal };
  };
  (async () => { for (const t of TECNICAS) if (t.clase || FINAL[t.id]) { const pos = t.desde[0]; if (solo && !solo.split(',').includes(t.id)) continue; if (k++ % m !== n) continue;
    const top = POSICIONES[pos].neutral ? null : t.rol === 'top' ? 0 : 1, sem = [t.gesto || FINAL[t.id], ...((window.ALTS || {})[t.id] || [])].map(x => ({ x, x0: x, ...nota(x, t, pos, top, 0) })), n0 = sem[0]; let j = 0;
    const tes = x => x.split(';').filter(y => y.includes('>')).map(y => +((/> [a-z.]+:(\.\d+)/.exec(y) || [])[1] || 0)), cerca = (x, y) => { const a = tes(x), b = tes(y); return a.every((v, k) => Math.abs(v - (b[k] ?? v)) <= .21); };
    const lista = sem.length > 1 ? sem.slice(1) : sem;   // the current one may have drifted away from its text: the alternatives go first
    for (; j < N && Math.min(...lista.map(z => z.mal > 4.5 ? 99 : z.c)) > 3; j++) { const z = lista[j % 3 ? lista.reduce((a, b, k) => b.c < lista[a].c ? k : a, 0) : Math.floor(azar() * lista.length)]; let x = muta(z.x); if (azar() < .5) x = muta(x); if (azar() < .25) x = muta(x); if (t.clase && !cerca(x, z.x0)) continue; const r = nota(x, t, pos, top, 0); if (r.c < z.c) Object.assign(z, r, { x }); if (j % 4 === 0) await new Promise(r => setTimeout(r)); }
    const mejor = lista.reduce((a, b) => b.c < a.c ? b : a);
    console.log('GESTO', t.id, (n0.mal || 0).toFixed(0), mejor.mal.toFixed(0), j, '=>', mejor.x); }
    console.log('LISTO'); })(); return;
}
if (params.has('videos')) { Simulador.vigilar = true;   // test: ?videos=n/m simulates the videos of one part of the techniques and logs how well each one ends
  nuevoCombate(); const [n, m] = params.get('videos').split('/').map(Number); let k = 0;
  for (const t of TECNICAS) for (const pos of t.desde) for (const yo of POSICIONES[pos].neutral ? [0, 1] : [0]) for (const ok of t.clase ? [true] : [true, false]) {
    if (params.has('ids') && !params.get('ids').split(',').includes(t.id)) continue;
    if (k++ % m !== n) continue;
    const top = POSICIONES[pos].neutral ? null : (t.rol === 'top' ? 0 : 1); ficha = { t, i: yo, st: { pos, top, en: [100, 100], marca: [0, 0], quieto: [0, 0] }, exito: ok }; pintarFicha();
    const ini0 = new Set(estPose(pos, top).flatMap(x => x.enl.map(y => y.e)));
    ponerVideo(); video.grabar(1e9); const S = video.sim; S.llega = true;
    const est = video.est, e = est.map(copiarEst); fotos.l.forEach((l, i) => l.aplicar(e[i])); console.log('VIDEO', t.id, pos + (yo ? '/1' : ''), ok, video.corte ? 'CORTE' : '', 'nota', S.nota(fotos.l.map((l, i) => S.referencia(l, est[i]))).toFixed(0), 'cuadros', video.cuadros.length, S.cruces);
    const vuelta = () => { const L = fotos.l, fin = estPose(pos, top), pl = trayecto(est, fin, { ...NORMAL, arco: 0 }, yo); let r; for (let q = 0; q < .85; q += .02) { const z = pl.en(Math.min(1, q / .45)), c = z.map(copiarEst), J = resolverContactos(c, L); L.forEach((l, i) => l.aplicar(c[i], J[i])); S.ponerEnlaces(z.flatMap((x, i) => (x.enl || []).map(y => ({ i, e: y.e, w: y.w })))); r = L.map((l, i) => S.referencia(l, z[i])); S.paso(r, .02, [1, 1]); } return S.lejos(r); };
    if (t.clase || FINAL[t.id] && ok) for (const x of est.flatMap((x, i) => x.enl.map(y => ({ i, e: y.e })))) if (!ini0.has(x.e)) { const q = S.enl.find(y => y.i === x.i && y.e === x.e); if (q) { const { pa, pb } = S.extremos(q), d = pa.distanceTo(pb) * 100; if (d > 6) console.log('LEJOS', pos + '/' + t.rol, t.id, d.toFixed(0) + 'cm', x.e.txt || JSON.stringify([x.e.A, x.e.B])); } }
    if (t.clase) { const v = vuelta(); if (v > .85) console.log('VUELTA', t.id, v.toFixed(2), t.gesto); }
  }
  console.log('LISTO'); return;
}
nuevoCombate();
requestAnimationFrame(bucle);
if (!leer('vioAyuda2', 0) && !AUTO && !params.has('sinayuda')) abrir('mAyuda');
if (params.get('abrir')) { const b = $(params.get('abrir')); if (b) b.click(); }   // test hook: ?abrir=buttonId
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
});

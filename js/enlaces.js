// Links: the exact contacts of a position. Each one joins a point of a fighter's skin with a point of the opponent, of the
// same fighter, or of the mat, for example 'manoi:dn > o.antebrazod:.85:f' = left palm on the thumb side of their right wrist.
//   point = part[:t][:dir]    t = where along the part (0 = near the body, 1 = far end)
//   limbs   f front · b back · in inner side · out outer side     (arms: f = thumb / inside of the elbow, b = little finger side, up = back of the hand, dn = palm)
//   trunk   f front · b back · i left · d right · u up · n down, and they combine: 'fi' = front left
//   feet    up instep · dn sole · b heel · in · out
// Options after '|': suave (weak), fuerte (strong), libre (do not turn the hand), largo (fingers along the limb), and the grip of the fingers:
//   agarra (wrap), gancho (cupped, thumb together), palma (flat), puno (closed on cloth)

const DIRS = { f: [0, 0, 1], b: [0, 0, -1], u: [0, 1, 0], n: [0, -1, 0], i: [1, 0, 0], d: [-1, 0, 0] };
function leerPunto(txt) {
  const m = /^(o\.)?([a-z]+)(?::(-?[\d.]+))?(?::([a-z,]+))?$/.exec(txt.trim());
  if (!m) throw new Error('Punto mal escrito: ' + txt);
  return { rival: !!m[1], parte: m[2], t: m[3] == null ? null : +m[3], dir: m[4] || null };
}
// Center line, radius, normal and long axis of a point, in the frame of its simulated body.
// Without a direction the point is free to slide around the limb or trunk (n = null): a grip on a wrist works from any side.
function puntoLocal(L, pt) {
  const e = L.cfg.altura / 180, g = L.g, m = /^(brazo|antebrazo|mano|muslo|pierna|pie|hombro)([id])$/.exec(pt.parte);
  const suma = tabla => { if (!pt.dir) return null; const v = V3(); for (const k of pt.dir.includes(',') || pt.dir.length > 1 && tabla[pt.dir] ? pt.dir.split(',') : tabla[pt.dir] ? [pt.dir] : pt.dir.split('')) { if (!tabla[k]) throw new Error('Dirección ' + k + ' en ' + pt.parte); v.add(V3(...tabla[k])); } return v.normalize(); };
  const listo = (cuerpo, c, r, n, eje, w = 0) => ({ cuerpo, c, r, n, eje, w, p: n ? c.clone().add(V3(n.x * w, 0, 0)).addScaledVector(n, r) : c.clone() });
  if (m) {
    const [, p, l] = m, sx = l === 'i' ? 1 : -1;
    if (p === 'hombro') return listo('pecho', V3(sx * .15 * g, .1, -.01).multiplyScalar(e), .068 * e, suma({ ...DIRS, out: [sx, 0, 0], in: [-sx, 0, 0] }), V3(sx, 0, 0));
    if (p === 'brazo' || p === 'antebrazo' || p === 'mano') {
      if (p === 'mano' && !pt.dir) pt = { ...pt, dir: 'dn' };
      const n = suma({ f: [0, 0, 1], b: [0, 0, -1], up: [0, 1, 0], dn: [0, -1, 0], fin: [sx, 0, 0] });
      const largo = p === 'brazo' ? L.L.brazo : p === 'antebrazo' ? L.L.antebrazo : .15 * e, r = (p === 'brazo' ? .043 * Math.sqrt(g) : p === 'antebrazo' ? .036 : .024) * e;
      return listo(p + l, V3(sx * (pt.t ?? (p === 'mano' ? .52 : .85)) * largo, 0, 0), r, n, V3(sx, 0, 0));
    }
    if (p === 'pie') return listo('pie' + l, V3(0, -.05, -.04 + (pt.t ?? (pt.dir === 'b' ? 0 : .45)) * .2).multiplyScalar(e), .034 * e, suma({ up: [0, 1, 0], dn: [0, -1, 0], in: [-sx, 0, 0], out: [sx, 0, 0], b: [0, 0, -1], f: [0, 0, 1] }), V3(0, 0, 1));
    const t = pt.t ?? .5, mus = p === 'muslo';
    return listo(p + l, V3(0, -t * (mus ? L.L.muslo : L.L.tibia), mus ? 0 : -.015 * t * e), (mus ? .068 * Math.sqrt(g) : t > .75 ? .042 : .05) * e, suma({ f: [0, 0, 1], b: [0, 0, -1], in: [-sx, 0, 0], out: [sx, 0, 0] }), V3(0, -1, 0));
  }
  const t = pt.t ?? .5;
  const [c, y, z, w, r] = { pelvis: ['pelvis', -.045 + (t - .5) * .2, -.01, .075 * g, .1], abdomen: ['abdomen', -.02 + (t - .5) * .16, .01, .05 * g, .098], pecho: ['pecho', -.05 + t * .2, .01, .085 * g, .1],
    cuello: ['cabeza', .0 + t * .08, 0, 0, .06], cabeza: ['cabeza', .09 + t * .17, .022, 0, .093] }[pt.parte] || (() => { throw new Error('Parte ' + pt.parte); })();
  return listo(c, V3(0, y, z).multiplyScalar(e), r * e, suma(DIRS), V3(0, 1, 0), w * e);
}
// World point and normal of one end; `otro` = where the other end is (used when this end can slide around)
function extremo(x, M, otro) {
  if (x.n) return { p: x.p.clone().applyQuaternion(M.q).add(M.p), n: x.n.clone().applyQuaternion(M.q) };
  const o = otro.clone().sub(M.p).applyQuaternion(M.q.clone().invert()).sub(x.c), ax = o.dot(x.eje); o.addScaledVector(x.eje, -ax);
  if (x.w) o.x -= Math.max(-x.w, Math.min(x.w, o.x)) * .7;
  if (o.lengthSq() < 1e-8) o.set(0, 0, 1);
  const n = o.normalize(), p = x.c.clone().add(V3(n.x * x.w, 0, 0)).addScaledVector(n, x.r);
  return { p: p.applyQuaternion(M.q).add(M.p), n: n.applyQuaternion(M.q) };
}

const GRIPS = ['agarra', 'gancho', 'palma', 'puno'];
function leerEnlace(txt) {
  const [cuerpo, ops = ''] = txt.split('|'), [a, b] = cuerpo.split('>'), o = ops.trim().split(/\s+/).filter(Boolean);
  const A = leerPunto(a), suelo = b.trim() === 'suelo', B = suelo ? null : leerPunto(b), mano = A.parte.startsWith('mano');
  return { A, B, suelo, mano, k: o.includes('fuerte') ? 2 : o.includes('suave') ? .4 : 1, giro: mano ? !o.includes('libre') : o.includes('gira'), largo: o.includes('largo'),
    grip: o.find(x => GRIPS.includes(x)) || (mano ? (suelo ? 'palma' : B.parte.match(/^(antebrazo|brazo|pierna|mano|pie)/) ? 'agarra' : 'gancho') : null), txt };
}
// Links of a pose, ready to use: ENLACES[pose][role] = ['...']
const cacheEnl = new Map();
function enlacesDe(clave, rol) {
  const id = clave + '/' + rol;
  if (!cacheEnl.has(id)) cacheEnl.set(id, ((ENLACES[clave] || {})[rol] || []).map(leerEnlace));
  return cacheEnl.get(id);
}

// ---------- Solved positions ----------
// POSTURAS[pose][role] = [x, y, z, qx, qy, qz, qw, ...joint angles in the order of ARTICULACIONES] for the reference bodies.
const EJES3 = n => ['x', 'z', 'y'].map(e => n + '_' + e);
const ARTICULACIONES = [...EJES3('lumbar'), ...EJES3('dorsal'), ...EJES3('cuello'),
  ...['i', 'd'].flatMap(l => [...EJES3('hombro' + l), 'codo' + l, 'giro' + l, 'muneca' + l, 'desvio' + l, ...EJES3('cadera' + l), 'rodilla' + l, 'tobillo' + l + '_x', 'tobillo' + l + '_z'])];

// Puts the bones of a fighter in a solved position and describes it as a state (targets of hands and feet) for the movement planner.
const cachePost = new Map();
function estadoDe(clave, rol, L) {
  const id = [clave, rol, L.cfg.altura, L.cfg.peso, L.cfg.fuerza].join('/');
  if (cachePost.has(id)) return cachePost.get(id);
  const v = POSTURAS[clave][rol], k = L.cfg.altura / 175, B = L.B, a = {};
  ARTICULACIONES.forEach((n, i) => a[n] = v[7 + i] / 1000);
  const q = new THREE.Quaternion(v[3], v[4], v[5], v[6]).normalize(), ej = { x: V3(1, 0, 0), y: V3(0, 1, 0), z: V3(0, 0, 1) };
  const gira = (...l) => { const r = new THREE.Quaternion(); for (const [e, w] of l) r.multiply(new THREE.Quaternion().setFromAxisAngle(e, w)); return r; };
  const tres = n => gira([ej.x, a[n + '_x']], [ej.z, a[n + '_z']], [ej.y, a[n + '_y'] || 0]);
  const W = {}, X = {}, hijo = (h, p, r) => { W[h] = W[p].clone().multiply(r); X[h] = L.bind[HUESO3[h]].clone().sub(L.bind[HUESO3[p]]).applyQuaternion(W[p]).add(X[p]); };
  W.pelvis = q; X.pelvis = V3(v[0], v[1] * k, v[2]);
  hijo('abdomen', 'pelvis', tres('lumbar')); hijo('pecho', 'abdomen', tres('dorsal')); hijo('cabeza', 'pecho', tres('cuello'));
  const e = { p: X.pelvis.clone().sub(L.offCadera.clone().applyQuaternion(q)), q: q.clone(), col: [], cue: [], obj: {}, polo: {} };
  const grados = r => { const u = new THREE.Euler().setFromQuaternion(r, 'YXZ'); return [u.x / DEG, u.y / DEG, u.z / DEG]; };
  e.col = grados(q.clone().invert().multiply(W.pecho)); e.cue = grados(W.pecho.clone().invert().multiply(W.cabeza));
  for (const [l, sx] of [['i', 1], ['d', -1]]) {
    const r0 = gira([ej.z, -sx * Math.PI / 2]), ex = V3(0, 0, 1);
    hijo('brazo' + l, 'pecho', tres('hombro' + l).multiply(gira([ej.z, 0]))); W['brazo' + l] = W.pecho.clone().multiply(tres('hombro' + l)).multiply(r0);
    hijo('antebrazo' + l, 'brazo' + l, gira([V3(0, -sx, 0), a['codo' + l]])); hijo('mano' + l, 'antebrazo' + l, new THREE.Quaternion());
    hijo('muslo' + l, 'pelvis', tres('cadera' + l)); hijo('pierna' + l, 'muslo' + l, gira([ej.x, a['rodilla' + l]])); hijo('pie' + l, 'pierna' + l, new THREE.Quaternion());
    for (const [k2, r, m, f] of [['m' + l, 'brazo' + l, 'antebrazo' + l, 'mano' + l], ['p' + l, 'muslo' + l, 'pierna' + l, 'pie' + l]]) {
      e.obj[k2] = X[f].clone(); const eje = X[f].clone().sub(X[r]).normalize(), c = X[m].clone().sub(X[r]); c.addScaledVector(eje, -c.dot(eje));
      e.polo[k2] = c.lengthSq() > 1e-6 ? c.normalize() : ex.clone();
    }
  }
  e.ang = [{ a, w: 1 }]; e.enl = enlacesDe(clave, rol).map(x => ({ e: x, w: 1 }));
  e.W = W; e.X = X; cachePost.set(id, e); return e;
}
const HUESO3 = { pelvis: 'Hips', abdomen: 'Spine1', pecho: 'Spine2', cabeza: 'Neck' };
for (const [l, La] of [['i', 'Left'], ['d', 'Right']]) Object.assign(HUESO3, { ['brazo' + l]: La + 'Arm', ['antebrazo' + l]: La + 'ForeArm', ['mano' + l]: La + 'Hand', ['muslo' + l]: La + 'UpLeg', ['pierna' + l]: La + 'Leg', ['pie' + l]: La + 'Foot' });

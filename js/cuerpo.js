// Cuerpo articulado: pelvis, columna (2 vértebras), cuello, cabeza, brazos y piernas.
// Brazos y piernas se resuelven con cinemática inversa de dos huesos (hombro-codo-muñeca,
// cadera-rodilla-tobillo): el codo y la rodilla solo se doblan hacia un lado, como en un cuerpo real.
// Ejes locales del cuerpo: +y hacia la cabeza, +z hacia el frente (pecho), +x a la izquierda.

const DEG = Math.PI / 180;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const qEuler = r => new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'YXZ'));
const ARRIBA = V3(0, 1, 0);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
// Rango de movimiento de columna y cuello (flexión/extensión, rotación, inclinación lateral)
const limitarCol = c => [lim(c[0], -35, 80), lim(c[1], -45, 45), lim(c[2], -35, 35)];
const limitarCuello = c => [lim(c[0], -60, 50), lim(c[1], -75, 75), lim(c[2], -40, 40)];

// Medidas para 1,75 m (se escalan con la altura; los anchos con el peso).
const MEDIDAS = { sp1: .15, sp2: .17, hombro: .18, cuello: .22, cabeza: .15, muslo: .43, tibia: .43, brazo: .31, antebrazo: .26, cadera: .09, anchoHombro: .19 };

class Luchador {
  constructor(escena, cfg) {
    this.escena = escena;
    this.grupo = new THREE.Group();
    escena.add(this.grupo);
    this.configurar(cfg);
  }

  configurar({ altura = 175, peso = 80, fuerza = 5, color = '#d62828' }) {
    this.cfg = { altura, peso, fuerza, color };
    for (const m of [...this.grupo.children]) { this.grupo.remove(m); m.geometry.dispose(); }
    const s = this.s = altura / 175;
    const imc = peso / Math.pow(altura / 100, 2);
    const g = this.g = Math.max(.8, Math.min(1.45, Math.sqrt(imc / 24)));   // grosor por peso
    const mus = this.mus = .88 + fuerza * .024;                                  // músculo por fuerza
    const L = this.L = {};
    for (const k in MEDIDAS) L[k] = MEDIDAS[k] * s;
    L.cadera *= g; L.anchoHombro *= Math.sqrt(g) * Math.sqrt(mus);

    const c = new THREE.Color(color).convertSRGBToLinear();
    const oscuro = c.clone().multiplyScalar(.55);
    const claro = c.clone().lerp(new THREE.Color('#ffd6b8').convertSRGBToLinear(), .5);
    const mat = this.mat = new THREE.MeshStandardMaterial({ color: c, roughness: .6, metalness: .05 });
    const matOsc = new THREE.MeshStandardMaterial({ color: oscuro, roughness: .7 });
    const matPiel = new THREE.MeshStandardMaterial({ color: claro, roughness: .55 });
    const matCinto = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .8 });

    const esfera = new THREE.SphereGeometry(1, 20, 14);
    const add = (geo, m) => { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; this.grupo.add(me); return me; };
    const caps = (r, len, m = mat) => add(new THREE.CapsuleGeometry(r, len, 6, 12), m);

    this.p = {
      cadera: add(esfera, mat), panza: add(esfera, mat), pecho: add(esfera, mat),
      cinto: add(new THREE.TorusGeometry(1, .09, 8, 28), matCinto),
      cuello: caps(.045 * s * g, L.cuello * .5, matPiel),
      cabeza: add(esfera, matPiel), pelo: add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * .55), matOsc),
      nariz: add(new THREE.SphereGeometry(1, 8, 6), matPiel),
    };
    for (const lado of ['i', 'd']) {
      this.p['brazo' + lado] = caps(.052 * s * Math.sqrt(g) * mus, L.brazo);
      this.p['antebrazo' + lado] = caps(.043 * s * Math.sqrt(g) * mus, L.antebrazo, matPiel);
      this.p['mano' + lado] = add(esfera, matPiel);
      this.p['hombro' + lado] = add(esfera, mat);
      this.p['codo' + lado] = add(esfera, matPiel);
      this.p['muslo' + lado] = caps(.078 * s * g * Math.sqrt(mus), L.muslo, mat);
      this.p['tibia' + lado] = caps(.055 * s * Math.sqrt(g) * Math.sqrt(mus), L.tibia, mat);
      this.p['rodilla' + lado] = add(esfera, mat);
      this.p['pie' + lado] = caps(.042 * s, .17 * s, matPiel);
    }
    const P = this.p;
    P.cadera.scale.set(.17 * s * g, .12 * s * g, .12 * s * g);
    P.panza.scale.set(.155 * s * g, .14 * s, .125 * s * g);
    P.pecho.scale.set(L.anchoHombro * .98, .17 * s, .13 * s * Math.sqrt(g * mus));
    P.cinto.scale.set(.165 * s * g, .125 * s * g, .5 * s);
    P.cabeza.scale.set(.095 * s, .115 * s, .105 * s);
    P.pelo.scale.set(.1 * s, .12 * s, .11 * s);
    P.nariz.scale.setScalar(.022 * s);
    for (const lado of ['i', 'd']) {
      P['mano' + lado].scale.setScalar(.048 * s * Math.sqrt(mus));
      P['hombro' + lado].scale.setScalar(.062 * s * Math.sqrt(g) * mus);
      P['codo' + lado].scale.setScalar(.044 * s * Math.sqrt(g) * mus);
      P['rodilla' + lado].scale.setScalar(.06 * s * Math.sqrt(g));
    }
  }

  // Marcos (posición + orientación) del tronco a partir de la raíz, la columna y el cuello.
  marcos(est) {
    const L = this.L, q = est.q, p = est.p;
    const c = limitarCol(est.col), cu = limitarCuello(est.cue);
    const qMedio = qEuler([c[0] / 2, c[1] / 2, c[2] / 2]);
    const qAb = q.clone().multiply(qMedio);
    const ab = p.clone().add(V3(0, L.sp1, 0).applyQuaternion(q));
    const qPe = qAb.clone().multiply(qMedio);
    const pe = ab.clone().add(V3(0, L.sp2, 0).applyQuaternion(qAb));
    const qCab = qPe.clone().multiply(qEuler(cu));
    const baseCuello = pe.clone().add(V3(0, L.cuello, 0).applyQuaternion(qPe));
    const cab = baseCuello.clone().add(V3(0, L.cabeza, 0).applyQuaternion(qCab));
    const adelante = V3(0, 0, 1).applyQuaternion(q);
    let yaw = Math.atan2(adelante.x, adelante.z);
    if (Math.hypot(adelante.x, adelante.z) < .3) { const up = V3(0, 1, 0).applyQuaternion(q); yaw = Math.atan2(-up.x, -up.z) + Math.PI; }
    return {
      pelvis: { p: p.clone(), q: q.clone() },
      abdomen: { p: ab, q: qAb },
      pecho: { p: pe.clone().add(V3(0, .1 * this.s, 0).applyQuaternion(qPe)), q: qPe, base: pe },
      cabeza: { p: cab, q: qCab, cuello: baseCuello },
      suelo: { p: V3(p.x, 0, p.z), q: new THREE.Quaternion().setFromAxisAngle(ARRIBA, yaw) },
    };
  }

  // Coloca todas las piezas para un estado resuelto (raíz, columna, objetivos de manos y pies).
  // Calcula la posición de todas las articulaciones (sin dibujar).
  esqueleto(est) {
    const L = this.L, M = this.marcos(est);
    const q = M.pelvis.q, qPe = M.pecho.q, base = M.pecho.base;
    const J = { M, lado: {} };
    const adelante = V3(0, 0, 1).applyQuaternion(q);
    for (const [lado, sx] of [['i', 1], ['d', -1]]) {
      const hombro = base.clone().add(V3(sx * L.anchoHombro * .82, L.hombro * .72, 0).applyQuaternion(qPe));
      const [codo, mu] = ik(hombro, est.obj['m' + lado], L.brazo, L.antebrazo, est.polo['m' + lado], LIM.codo);
      const cad = M.pelvis.p.clone().add(V3(sx * L.cadera, -.03 * this.s, 0).applyQuaternion(q));
      // Rodilla: no puede apuntar hacia atrás respecto de la pelvis (límite de rotación de cadera)
      const polo = est.polo['p' + lado].clone();
      const atras = polo.dot(adelante);
      if (atras < -.25) polo.addScaledVector(adelante, -.25 - atras);
      let [rod, tob] = ik(cad, est.obj['p' + lado], L.muslo, L.tibia, polo, LIM.rodilla);
      // Cono de la cadera: flexión hasta ~135°, extensión ~25°, abducción ~55°, aducción ~30°
      const dl = rod.clone().sub(cad).normalize().applyQuaternion(q.clone().invert());
      const lim = limitarCadera(dl, sx);
      if (lim) {
        rod = cad.clone().add(lim.applyQuaternion(q).multiplyScalar(L.muslo));
        tob = rod.clone().add(est.obj['p' + lado].clone().sub(rod).setLength(L.tibia));
      }
      J.lado[lado] = { hombro, codo, mu, cad, rod, tob };
    }
    return J;
  }

  // Volúmenes del cuerpo para las colisiones (cápsulas: segmento a-b con radio r).
  volumenes(J) {
    const s = this.s, g = this.g, M = J.M;
    const arriba = V3(0, 1, 0).applyQuaternion(M.pecho.q);
    const v = [
      { a: M.pelvis.p, b: M.pecho.base.clone().addScaledVector(arriba, .12 * s), r: .14 * s * g, tipo: 'tronco' },
      { a: M.cabeza.p, b: M.cabeza.p, r: .105 * s, tipo: 'cabeza' },
    ];
    for (const l of ['i', 'd']) {
      const x = J.lado[l];
      v.push({ a: x.cad, b: x.rod, r: .07 * s * g, tipo: 'muslo' });
      v.push({ a: x.rod, b: x.tob, r: .05 * s, tipo: 'tibia' });
      v.push({ a: x.hombro, b: x.codo, r: .048 * s, tipo: 'brazo' });
    }
    return v;
  }

  aplicar(est, J = this.esqueleto(est)) {
    const L = this.L, P = this.p, M = J.M;
    this.M = M; this.J = J;
    const q = M.pelvis.q, qPe = M.pecho.q, base = M.pecho.base;
    P.cadera.position.copy(M.pelvis.p).add(V3(0, .02 * this.s, 0).applyQuaternion(q)); P.cadera.quaternion.copy(q);
    P.cinto.position.copy(M.pelvis.p).add(V3(0, .1 * this.s, 0).applyQuaternion(q));
    P.cinto.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), Math.PI / 2));
    P.panza.position.copy(M.abdomen.p).add(V3(0, .03 * this.s, 0).applyQuaternion(M.abdomen.q)); P.panza.quaternion.copy(M.abdomen.q);
    P.pecho.position.copy(base).add(V3(0, .1 * this.s, 0).applyQuaternion(qPe)); P.pecho.quaternion.copy(qPe);
    this.hueso(P.cuello, base.clone().add(V3(0, L.hombro * .9, 0).applyQuaternion(qPe)), M.cabeza.p);
    P.cabeza.position.copy(M.cabeza.p); P.cabeza.quaternion.copy(M.cabeza.q);
    P.pelo.position.copy(M.cabeza.p).add(V3(0, .012 * this.s, -.012 * this.s).applyQuaternion(M.cabeza.q));
    P.pelo.quaternion.copy(M.cabeza.q).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -.35));
    P.nariz.position.copy(M.cabeza.p).add(V3(0, -.01 * this.s, .1 * this.s).applyQuaternion(M.cabeza.q));
    for (const lado of ['i', 'd']) {
      const { hombro, codo, mu, cad, rod, tob } = J.lado[lado];
      this.hueso(P['brazo' + lado], hombro, codo);
      this.hueso(P['antebrazo' + lado], codo, mu);
      P['hombro' + lado].position.copy(hombro);
      P['codo' + lado].position.copy(codo);
      P['mano' + lado].position.copy(mu).add(mu.clone().sub(codo).setLength(.045 * this.s));
      this.hueso(P['muslo' + lado], cad, rod);
      this.hueso(P['tibia' + lado], rod, tob);
      P['rodilla' + lado].position.copy(rod);
      // Pie: perpendicular a la tibia, hacia donde apunta la rodilla
      const tib = tob.clone().sub(rod).normalize();
      let dir = rod.clone().sub(cad);
      dir.sub(tib.clone().multiplyScalar(dir.dot(tib)));
      if (dir.lengthSq() < 1e-6) dir = V3(0, 0, 1).applyQuaternion(q);
      dir.normalize();
      // Si el pie quedaría debajo del piso, que apunte hacia atrás (empeine apoyado)
      const fin = tob.clone().add(dir.clone().multiplyScalar(.15 * this.s)).add(tib.clone().multiplyScalar(.03 * this.s));
      if (fin.y < .03) { fin.copy(tob).add(tib.clone().multiplyScalar(.16 * this.s)); fin.y = Math.max(fin.y, .03); }
      this.hueso(P['pie' + lado], tob, fin);
    }
  }

  hueso(malla, a, b) {
    const d = b.clone().sub(a), len = d.length();
    malla.position.copy(a).add(b).multiplyScalar(.5);
    if (len > 1e-6) malla.quaternion.setFromUnitVectors(ARRIBA, d.divideScalar(len));
  }

  setVisible(v) { this.grupo.visible = v; }
}

// Cinemática inversa de dos huesos: devuelve [articulación media, extremo].

// Límites articulares (grados de flexión máxima)
const LIM = { codo: 150, rodilla: 155 };

// Cinemática inversa de dos huesos: devuelve [articulación media, extremo].
// flexMax limita cuánto se puede doblar (un codo no se cierra más de ~150°).
function ik(raiz, objetivo, a, b, polo, flexMax = 160) {
  const d = objetivo.clone().sub(raiz);
  let dist = d.length();
  const n = dist > 1e-6 ? d.clone().divideScalar(dist) : V3(0, -1, 0);
  const minDist = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos((180 - flexMax) * DEG));
  dist = Math.max(minDist, Math.min(a + b - 1e-4, dist));
  const cosA = (a * a + dist * dist - b * b) / (2 * a * dist);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  let perp = polo.clone().sub(n.clone().multiplyScalar(polo.dot(n)));
  if (perp.lengthSq() < 1e-6) perp = Math.abs(n.y) < .9 ? V3(0, 1, 0).sub(n.clone().multiplyScalar(n.y)) : V3(1, 0, 0);
  perp.normalize();
  const medio = raiz.clone().add(n.clone().multiplyScalar(a * cosA)).add(perp.multiplyScalar(a * sinA));
  const fin = raiz.clone().add(n.multiplyScalar(dist));
  return [medio, fin];
}

// Dirección del muslo en el marco de la pelvis (+y cabeza, +z frente). Devuelve null si está dentro del rango.
function limitarCadera(d, sx) {
  const o = d.clone();
  let cambio = false;
  // Extensión (muslo hacia atrás): máx. 25°
  if (o.z < 0) {
    const ext = Math.atan2(-o.z, Math.max(1e-3, -o.y));
    if (o.y < 0 && ext > 25 * DEG) { const k = Math.tan(25 * DEG) * -o.y; o.z = -k; cambio = true; }
    if (o.y >= 0) { o.z = Math.max(o.z, 0); cambio = true; }
  }
  // Flexión: el muslo puede subir hasta ~135° (casi contra el pecho)
  const flex = Math.acos(Math.max(-1, Math.min(1, -o.y / Math.max(1e-6, Math.hypot(o.y, o.z)))));
  if (o.z > 0 && flex > 135 * DEG) { const r = Math.hypot(o.y, o.z); o.y = -Math.cos(135 * DEG) * r; o.z = Math.sin(135 * DEG) * r; cambio = true; }
  // Abducción (hacia afuera) máx. 55°, aducción (cruzar) máx. 30°
  const lat = sx * o.x, resto = Math.hypot(o.y, o.z);
  const ang = Math.atan2(lat, resto);
  if (ang > 55 * DEG) { o.x = sx * Math.tan(55 * DEG) * resto; cambio = true; }
  if (ang < -30 * DEG) { o.x = -sx * Math.tan(30 * DEG) * resto; cambio = true; }
  return cambio ? o.normalize() : null;
}

// ---------- Poses ----------
// Una pose describe a cada luchador (T = arriba / atacante, B = abajo; en posiciones neutras A y B).
// raiz: { f, p, r }: f = marco ('w' mundo, 'o:pelvis', 'o:pecho', 'o:cabeza' del rival), p = posición, r = giro (grados).
// col: flexión de la columna [adelante, giro, lateral]; cue: cuello.
// mi, md, pi, pd: objetivos de mano izq/der y pie izq/der: { f, p, polo }.
//   f: 'pelvis', 'pecho', 'suelo' (propios) u 'o:pelvis', 'o:pecho', 'o:cabeza' (del rival), o 'w'.
//   polo: hacia dónde apunta el codo/rodilla, en el marco de la pelvis propia.
const POLO_DEF = { mi: [.8, -.3, -.6], md: [-.8, -.3, -.6], pi: [.15, 0, 1], pd: [-.15, 0, 1] };
const OBJ_DEF = {
  mi: { f: 'pecho', p: [.25, -.3, .15] }, md: { f: 'pecho', p: [-.25, -.3, .15] },
  pi: { f: 'pelvis', p: [.12, -.82, .08] }, pd: { f: 'pelvis', p: [-.12, -.82, .08] },
};

function marcoDe(ref, propio, rival, luchProp, luchRiv) {
  if (ref === 'w') return { p: V3(), q: new THREE.Quaternion(), s: 1 };
  if (ref.startsWith('o:')) return { ...rival[ref.slice(2)], s: luchRiv.s };
  return { ...propio[ref], s: luchProp.s };
}
function enMarco(m, p, escalar = true) {
  const k = escalar ? m.s : 1;
  return V3(p[0] * k, p[1] * k, p[2] * k).applyQuaternion(m.q).add(m.p);
}

// Resuelve una pose para dos luchadores. asign = { T: luchadorA, B: luchadorB } (o A/B).
function resolverPose(pose, asign) {
  const roles = Object.keys(asign);
  const est = new Map(), M = new Map();
  const raizDe = (rol) => {
    const sp = pose[rol], L = asign[rol];
    const r = sp.raiz;
    let p, q;
    if (!r.f || r.f === 'w') {
      p = V3(r.p[0], r.p[1] * L.s, r.p[2]);
      q = qEuler(r.r || [0, 0, 0]);
    } else {
      const otro = roles.find(x => x !== rol);
      const m = marcoDe(r.f, null, M.get(otro), L, asign[otro]);
      p = enMarco(m, r.p);
      q = m.q.clone().multiply(qEuler(r.r || [0, 0, 0]));
    }
    if (r.g) q.multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA, r.g * DEG));   // rolar sobre la columna
    const e = { p, q, col: (sp.col || [0, 0, 0]).slice(), cue: (sp.cue || [0, 0, 0]).slice(), obj: {}, polo: {} };
    est.set(rol, e);
    M.set(rol, L.marcos(e));
  };
  // Primero el que está en coordenadas de mundo
  const orden = roles.slice().sort((a, b) => ((pose[a].raiz.f || 'w') === 'w' ? -1 : 1) - ((pose[b].raiz.f || 'w') === 'w' ? -1 : 1));
  orden.forEach(raizDe);
  for (const rol of roles) {
    const sp = pose[rol], L = asign[rol], e = est.get(rol), otro = roles.find(x => x !== rol);
    for (const k of ['mi', 'md', 'pi', 'pd']) {
      const o = sp[k] || OBJ_DEF[k];
      const m = marcoDe(o.f, M.get(rol), M.get(otro), L, asign[otro]);
      e.obj[k] = enMarco(m, o.p);
      const polo = o.polo || POLO_DEF[k];
      const mq = (k[0] === 'm' ? M.get(rol).pecho.q : M.get(rol).pelvis.q);
      e.polo[k] = V3(...polo).normalize().applyQuaternion(mq);
    }
  }
  const out = {};
  for (const rol of roles) out[rol] = est.get(rol);
  return out;
}

function copiarEst(e) {
  const o = { p: e.p.clone(), q: e.q.clone(), col: e.col.slice(), cue: e.cue.slice(), obj: {}, polo: {} };
  for (const k in e.obj) { o.obj[k] = e.obj[k].clone(); o.polo[k] = e.polo[k].clone(); }
  return o;
}

// Mezcla dos estados resueltos. arco: cuánto se levantan manos y pies en el medio del movimiento.
function mezclar(a, b, t, arco = .12) {
  const s = t * t * (3 - 2 * t);
  const bump = Math.sin(Math.PI * s);
  const o = { p: a.p.clone().lerp(b.p, s), q: a.q.clone().slerp(b.q, s), col: [], cue: [], obj: {}, polo: {} };
  o.p.y += bump * arco * .5;
  for (let i = 0; i < 3; i++) { o.col[i] = a.col[i] + (b.col[i] - a.col[i]) * s; o.cue[i] = a.cue[i] + (b.cue[i] - a.cue[i]) * s; }
  for (const k in a.obj) {
    o.obj[k] = a.obj[k].clone().lerp(b.obj[k], s);
    o.obj[k].y += bump * arco;
    o.polo[k] = a.polo[k].clone().lerp(b.polo[k], s).normalize();
  }
  return o;
}

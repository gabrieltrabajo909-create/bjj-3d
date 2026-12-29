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

// The rigged human model (X Bot), decoded from base64 so it also works when opened as a local file.
let MODELO_BASE = null;
function cargarModelo() {
  return new Promise((res, rej) => {
    const txt = atob(XBOT_B64), n = txt.length, u = new Uint8Array(n);
    for (let i = 0; i < n; i++) u[i] = txt.charCodeAt(i);
    new THREE.GLTFLoader().parse(u.buffer, '', g => { MODELO_BASE = g; res(g); }, rej);
  });
}

class Luchador {
  constructor(escena, cfg) {
    this.escena = escena;
    this.grupo = new THREE.Group();
    escena.add(this.grupo);
    this.configurar(cfg);
  }

  // Builds the fighter from the rigged human model (X Bot, Mixamo skeleton).
  configurar({ altura = 175, peso = 80, fuerza = 5, color = '#d62828' }) {
    this.cfg = { altura, peso, fuerza, color };
    const s = this.s = altura / 175;
    const imc = peso / Math.pow(altura / 100, 2);
    const g = this.g = Math.max(.8, Math.min(1.45, Math.sqrt(imc / 24)));
    const mus = this.mus = .88 + fuerza * .024;
    const L = this.L = {};
    for (const k in MEDIDAS) L[k] = MEDIDAS[k] * s;
    L.cadera *= g; L.anchoHombro *= Math.sqrt(g) * Math.sqrt(mus);

    if (this.modelo) this.grupo.remove(this.modelo);
    const m = this.modelo = THREE.SkeletonUtils.clone(MODELO_BASE.scene);
    const esc = altura / 180;
    m.scale.setScalar(esc);
    this.grupo.add(m);
    const c = new THREE.Color(color).convertSRGBToLinear();
    m.traverse(o => {
      if (o.isSkinnedMesh) {
        o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
        o.material = o.material.clone();
        pintarCuerpo(o, c, /Surface/.test(o.name));
      }
    });
    const B = this.B = {};
    m.traverse(o => { if (o.isBone) B[o.name.replace(/^mixamorig:?/, '')] = o; });
    m.updateMatrixWorld(true);
    const wp = b => b.getWorldPosition(V3());
    // Real bone lengths of the model at this height (so the IK matches the mesh exactly)
    L.brazo = wp(B.LeftForeArm).distanceTo(wp(B.LeftArm));
    L.antebrazo = wp(B.LeftHand).distanceTo(wp(B.LeftForeArm));
    L.muslo = wp(B.LeftLeg).distanceTo(wp(B.LeftUpLeg));
    L.tibia = wp(B.LeftFoot).distanceTo(wp(B.LeftLeg));
    const medio = wp(B.LeftUpLeg).add(wp(B.RightUpLeg)).multiplyScalar(.5);
    this.offCadera = wp(B.Hips).sub(medio);                         // hips bone relative to the hip-joint center
    this.dirPieBind = wp(B.LeftToeBase).sub(wp(B.LeftFoot)).normalize();
    // Width by weight (trunk) and by strength (shoulders); children are counter-scaled so arm and neck lengths don't change
    const gT = 1 + (g - 1) * .8, gH = gT * (1 + (mus - 1) * .6);
    for (const n of ['Spine', 'Spine1']) B[n].scale.set(gT, 1, gT);
    B.Spine2.scale.set(gH / gT, 1, 1);
    for (const n of ['Neck', 'LeftShoulder', 'RightShoulder']) B[n].scale.set(1 / gH, 1, 1 / gT);
    // Bone positions in T-pose, used to build the simulated body
    m.updateMatrixWorld(true);
    this.bind = {}; for (const n in B) this.bind[n] = wp(B[n]);
    this.cara(c);
    this.mango = { i: null, d: null }; this.dedo = { i: DEDOS.relajada.slice(), d: DEDOS.relajada.slice() };
    this.cerrarDedos('i', null, 1); this.cerrarDedos('d', null, 1);
  }

  // Fingers take the shape of the grip: around a wrist, cupped behind the neck, flat on the mat or closed on the cloth
  cerrarDedos(l, tipo, vel = .2) {
    const m = DEDOS[tipo] || DEDOS.relajada, v = this.dedo[l], sg = l === 'i' ? -1 : 1, La = l === 'i' ? 'Left' : 'Right';
    for (let k = 0; k < 6; k++) v[k] += (m[k] - v[k]) * vel;
    ['Index', 'Middle', 'Ring', 'Pinky'].forEach((f, n) => [1, 2, 3].forEach(k => { const b = this.B[`${La}Hand${f}${k}`]; if (b) b.rotation.z = sg * v[k - 1] * (1 + n * .05); }));
    [1, 2, 3].forEach(k => { const b = this.B[`${La}HandThumb${k}`]; if (b) { const q = b.userData.q0 || (b.userData.q0 = b.quaternion.clone()); b.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(k === 1 ? v[3] : 0, -sg * v[3 + k - 1] * (k === 1 ? .4 : 1), 0))); } });
  }

  // Simple face, so it is always clear where each fighter looks
  cara(c) {
    const H = this.B.Head, e = this.cfg.altura / 180, inv = H.matrixWorld.clone().invert(), b = this.bind.Head;
    const g = this.rasgos = new THREE.Group(); H.add(g);
    const k = H.getWorldScale(V3()).x;
    const pieza = (geo, color, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .5 })); o.position.copy(V3(x, y, z).multiplyScalar(e).add(b).applyMatrix4(inv)); o.scale.set(sx * e / k, sy * e / k, sz * e / k); g.add(o); };
    const bola = Luchador.bola || (Luchador.bola = new THREE.SphereGeometry(1, 12, 8));
    for (const s of [1, -1]) { pieza(bola, '#ffffff', s * .034, .1, CARA_Z, .017, .012, .009); pieza(bola, '#15151c', s * .034, .1, CARA_Z + .006, .0075, .0085, .006); pieza(bola, '#d9a27c', s * .086, .075, .005, .012, .026, .018); }
    const S1 = this.B.Spine, i1 = S1.matrixWorld.clone().invert(), k1 = S1.getWorldScale(V3()).x, cint = new THREE.Mesh(bola, new THREE.MeshStandardMaterial({ color: c, roughness: .7 }));   // waist
    cint.position.copy(this.bind.Spine.clone().add(V3(0, .045 * e, .012 * e)).applyMatrix4(i1)); cint.scale.set(.128 * e / k1, .115 * e / k1, .098 * e / k1); cint.castShadow = true; S1.add(cint);
    pieza(bola, '#d9a27c', 0, .07, CARA_Z + .013, .012, .022, .018); pieza(bola, '#8d4a3c', 0, .025, CARA_Z + .002, .026, .006, .008);
  }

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

  // Moves the real bones of the model to match the solved pose.
  aplicar(est, J = this.esqueleto(est)) {
    const B = this.B, M = J.M;
    this.M = M; this.J = J;
    const ponerMundo = (hueso, qMundo) => {
      const qp = hueso.parent.getWorldQuaternion(new THREE.Quaternion());
      hueso.quaternion.copy(qp.invert().multiply(qMundo));
      hueso.updateMatrixWorld(true);
    };
    // Trunk: hips, three spine bones, neck and head follow the frames of the pose
    const qPel = M.pelvis.q, qAb = M.abdomen.q, qPe = M.pecho.q, qCab = M.cabeza.q;
    const pH = M.pelvis.p.clone().add(this.offCadera.clone().applyQuaternion(qPel));
    this.modelo.updateMatrixWorld(true);
    B.Hips.position.copy(B.Hips.parent.worldToLocal(pH));
    ponerMundo(B.Hips, qPel);
    ponerMundo(B.Spine, qPel.clone().slerp(qAb, .7));
    ponerMundo(B.Spine1, qAb.clone().slerp(qPe, .5));
    ponerMundo(B.Spine2, qPe);
    ponerMundo(B.Neck, qPe.clone().slerp(qCab, .5));
    ponerMundo(B.Head, qCab);
    const ejeX = V3(1, 0, 0).applyQuaternion(qPe), ejeY = V3(0, 1, 0).applyQuaternion(qPe), ejeZ = V3(0, 0, 1).applyQuaternion(qPe);
    const wp = b => b.getWorldPosition(V3());

    for (const [lado, Lado, sx] of [['i', 'Left', 1], ['d', 'Right', -1]]) {
      // Clavicle rises a little when the arm goes up (shoulder girdle)
      const hombro0 = wp(B[Lado + 'Arm']);
      const dirBrazo = est.obj['m' + lado].clone().sub(hombro0).normalize();
      const sube = Math.max(0, dirBrazo.dot(ejeY)), adelante = dirBrazo.dot(ejeZ);
      const aClav = ejeX.clone().multiplyScalar(sx).addScaledVector(ejeY, .35 * sube).addScaledVector(ejeZ, .25 * adelante);
      ponerMundo(B[Lado + 'Shoulder'], rotBase(V3(sx, 0, 0), V3(0, 1, 0), aClav, ejeY));
      // Arm: two-bone IK from the real shoulder of the model
      const hombro = wp(B[Lado + 'Arm']);
      const polo = est.polo['m' + lado];
      const [codo, mu] = ik(hombro, est.obj['m' + lado], this.L.brazo, this.L.antebrazo, polo, LIM.codo);
      const a1 = codo.clone().sub(hombro), a2 = mu.clone().sub(codo);
      let s1 = perpA(a2, a1); if (!s1) s1 = perpA(polo.clone().negate(), a1) || ejeZ.clone();
      ponerMundo(B[Lado + 'Arm'], rotBase(V3(sx, 0, 0), V3(0, 0, 1), a1, s1));
      let s2 = perpA(a1.clone().negate(), a2); if (!s2) s2 = perpA(s1, a2) || ejeZ.clone();
      ponerMundo(B[Lado + 'ForeArm'], rotBase(V3(sx, 0, 0), V3(0, 0, 1), a2, s2));
      ponerMundo(B[Lado + 'Hand'], B[Lado + 'ForeArm'].getWorldQuaternion(new THREE.Quaternion()));
      // Leg: IK from the real hip joint
      const cad = wp(B[Lado + 'UpLeg']);
      const poloP = est.polo['p' + lado].clone();
      const adel = V3(0, 0, 1).applyQuaternion(qPel), atras = poloP.dot(adel);
      if (atras < -.25) poloP.addScaledVector(adel, -.25 - atras);
      let [rod, tob] = ik(cad, est.obj['p' + lado], this.L.muslo, this.L.tibia, poloP, LIM.rodilla);
      const dl = rod.clone().sub(cad).normalize().applyQuaternion(qPel.clone().invert());
      const lim = limitarCadera(dl, sx);
      if (lim) { rod = cad.clone().add(lim.applyQuaternion(qPel).multiplyScalar(this.L.muslo)); tob = rod.clone().add(est.obj['p' + lado].clone().sub(rod).setLength(this.L.tibia)); }
      const l1 = rod.clone().sub(cad), l2 = tob.clone().sub(rod);
      let t1 = perpA(l2, l1); if (!t1) t1 = perpA(poloP.clone().negate(), l1) || V3(0, 0, -1).applyQuaternion(qPel);
      ponerMundo(B[Lado + 'UpLeg'], rotBase(V3(0, -1, 0), V3(0, 0, -1), l1, t1));
      let t2 = perpA(l1.clone().negate(), l2); if (!t2) t2 = perpA(t1, l2) || t1.clone();
      ponerMundo(B[Lado + 'Leg'], rotBase(V3(0, -1, 0), V3(0, 0, -1), l2, t2));
      // Foot: points where the knee points; if that would go into the mat, rest it on the instep
      const tib = l2.clone().normalize();
      let dir = l1.clone(); dir.sub(tib.clone().multiplyScalar(dir.dot(tib)));
      if (dir.lengthSq() < 1e-6) dir = adel.clone();
      dir.normalize().addScaledVector(tib, .55).normalize();
      if (tob.y + dir.y * .15 * this.s < .02) { dir = tib.clone().addScaledVector(V3(0, 1, 0), .3).normalize(); }
      ponerMundo(B[Lado + 'Foot'], rotBase(this.dirPieBind, V3(0, 1, 0), dir, tib.clone().negate()));
      J.lado[lado] = { hombro, codo, mu, cad, rod, tob };
    }
  }

  setVisible(v) { this.grupo.visible = v; }
}

const CARA_Z = .127;
// Bend of the finger joints (3) and of the thumb (3), in radians
const DEDOS = { relajada: [.35, .45, .3, .1, .2, .2], agarra: [.75, .95, .6, .7, .5, .5], gancho: [.5, .5, .3, 0, .1, .1], palma: [.02, .05, .05, 0, 0, 0], puno: [1.25, 1.55, 1, .8, .6, .7] };
// Paints every part of the body in its own color: skin on head, hands and feet, colored top and leggings, dark shorts and a light
// stripe on the back, so arms and legs of the two fighters can be told apart in any tangle.
function pintarCuerpo(o, equipo, superficie) {
  const g = o.geometry = o.geometry.clone(), n = g.attributes.position.count, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, col = new Float32Array(n * 3);
  const lin = h => new THREE.Color(h).convertSRGBToLinear(), piel = lin('#e2ad88'), pelo = lin('#2b1d16'), oscuro = equipo.clone().multiplyScalar(.16).add(lin('#0d0f16'));
  const claro = equipo.clone().lerp(lin('#ffffff'), .5), sombra = equipo.clone().multiplyScalar(.6), v = V3();
  const inv = o.skeleton.boneInverses.map(m => m.clone().multiply(o.bindMatrix)), esc = V3().setFromMatrixScale(inv[0]).x, nombres = o.skeleton.bones.map(b => b.name.replace(/^mixamorig:?/, ''));
  g.computeBoundingBox(); const alto = g.boundingBox.max.y - g.boundingBox.min.y;
  for (let i = 0; i < n; i++) {
    let k = 0; for (let j = 1; j < 4; j++) if (sw.array[i * 4 + j] > sw.array[i * 4 + k]) k = j;
    const b = si.array[i * 4 + k], h = nombres[b]; v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(inv[b]).multiplyScalar(1 / esc);
    const L = Luchador.escalaHueso, y = v.y * L, z = v.z * L, x = v.x * L;   // metres in the frame of the bone
    let c = equipo;
    if (/Head|Neck/.test(h)) c = /Head/.test(h) && (y > .155 || (z < -.015 && y > .03)) ? pelo : piel;
    else if (/Hand/.test(h)) c = piel;
    else if (/Foot|Toe/.test(h)) c = piel;
    else if (/Hips/.test(h)) c = oscuro;
    else if (/UpLeg/.test(h)) c = y > -.2 ? oscuro : equipo;
    else if (/Leg$/.test(h)) c = sombra;
    else if (/ForeArm/.test(h)) c = sombra;
    else if (/Spine/.test(h)) c = z < -.03 && Math.abs(x) < .035 ? claro : equipo;
    if (!superficie && !/Head|Neck|Hand|Foot|Toe/.test(h)) c = /Hips|UpLeg/.test(h) ? oscuro : sombra;
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  o.material.vertexColors = true; o.material.color.set('#ffffff'); o.material.map = null; o.material.roughness = .7; o.material.metalness = 0;
}
Luchador.escalaHueso = 1;

// Component of v perpendicular to axis a (null if too small).
function perpA(v, a) {
  const n = a.clone().normalize();
  const p = v.clone().sub(n.multiplyScalar(v.dot(n)));
  return p.lengthSq() > 1e-6 ? p.normalize() : null;
}

// Rotation that takes the bind basis (primary aB, secondary sB) to the target basis (aT, sT).
function rotBase(aB, sB, aT, sT) {
  const x1 = aB.clone().normalize(), z1 = x1.clone().cross(sB).normalize(), y1 = z1.clone().cross(x1);
  const x2 = aT.clone().normalize();
  let z2 = x2.clone().cross(sT);
  if (z2.lengthSq() < 1e-8) z2 = x2.clone().cross(Math.abs(x2.y) < .9 ? V3(0, 1, 0) : V3(1, 0, 0));
  z2.normalize();
  const y2 = z2.clone().cross(x2);
  const m1 = new THREE.Matrix4().makeBasis(x1, y1, z1), m2 = new THREE.Matrix4().makeBasis(x2, y2, z2);
  return new THREE.Quaternion().setFromRotationMatrix(m2.multiply(m1.transpose()));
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

// Kneeling leg: { f: 'rodilla', ab, pie }. The knee and the shin rest on the mat; ab = how far the knee
// opens outward (degrees), pie = how much the foot turns inward behind the knee.
function arrodillar(e, k, o, L, M) {
  const sx = k === 'pi' ? 1 : -1, s = L.s;
  const cad = e.p.clone().add(V3(sx * L.L.cadera, -.03 * s, 0).applyQuaternion(e.q));
  const giro = g => V3(0, 0, 1).applyAxisAngle(ARRIBA, sx * g * DEG).applyQuaternion(M.suelo.q);
  const baja = Math.min(L.L.muslo, Math.max(0, cad.y - .06 * s));
  const rod = cad.clone().addScaledVector(giro(o.ab || 0), Math.sqrt(L.L.muslo ** 2 - baja ** 2));
  rod.y = cad.y - baja;
  e.obj[k] = rod.clone().addScaledVector(giro(o.pie || 0), -L.L.tibia);
  e.obj[k].y = .05 * s;
  e.polo[k] = rod.sub(cad.clone().add(e.obj[k]).multiplyScalar(.5)).normalize();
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
      if (o.f === 'rodilla') { arrodillar(e, k, o, L, M.get(rol)); continue; }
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
  o.ang = e.ang || []; o.enl = e.enl || [];
  return o;
}

// Mezcla dos estados resueltos. arco: cuánto se levantan manos y pies en el medio del movimiento.
// op: how the body travels. recoge = tuck the knees when turning, lado = shoulder it rolls over (1 left, -1 right).
function mezclar(a, b, t, arco = .12, op = { recoge: 1, lado: 1 }) {
  const s = t * t * (3 - 2 * t);
  const bump = Math.sin(Math.PI * s);
  const o = { p: a.p.clone().lerp(b.p, s), q: a.q.clone().slerp(b.q, s), col: [], cue: [], obj: {}, polo: {} };
  o.p.y += bump * arco * .5;
  // Exact joint angles and contacts: the ones of the old position let go at the start, the new ones close at the end
  const wa = Math.max(0, 1 - s / .3), wb = Math.max(0, Math.min(1, (s - .55) / .4)), junta = {};
  o.ang = (a.ang || []).map(x => ({ ...x, w: x.w * wa })).concat((b.ang || []).map(x => ({ ...x, w: x.w * wb }))).filter(x => x.w > .01);
  for (const [l, w] of [[a.enl || [], wa], [b.enl || [], wb]]) for (const x of l) { const t = x.e.txt; if (junta[t]) junta[t].w = 1; else junta[t] = { e: x.e, w: x.w * w }; }
  o.enl = Object.values(junta).filter(x => x.w > .01);
  for (let i = 0; i < 3; i++) { o.col[i] = a.col[i] + (b.col[i] - a.col[i]) * s; o.cue[i] = a.cue[i] + (b.cue[i] - a.cue[i]) * s; }
  const ang = a.q.angleTo(b.q) / DEG;
  if (ang > 125) {   // turning over: go through lying on one side, rolling over the shoulder
    const lado = op.lado;
    const m = a.q.clone().slerp(b.q, .5), g = a.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA, lado * Math.PI / 2));
    const med = m.slerp(g, .7);
    o.q = s < .5 ? a.q.clone().slerp(med, s * 2) : med.slerp(b.q, s * 2 - 1);
  }
  // When the body turns a lot, the limbs travel WITH the body, and the knees tuck toward the chest on the way
  const w = op.recoge * Math.max(0, Math.min(1, (ang - 40) / 45)), ia = a.q.clone().invert(), ib = b.q.clone().invert();
  for (const k in a.obj) {
    o.obj[k] = a.obj[k].clone().lerp(b.obj[k], s);
    o.obj[k].y += bump * arco;
    o.polo[k] = a.polo[k].clone().lerp(b.polo[k], s).normalize();
    if (w > 0) {
      const la = a.obj[k].clone().sub(a.p).applyQuaternion(ia), lb = b.obj[k].clone().sub(b.p).applyQuaternion(ib);
      const l = la.lerp(lb, s), sx = k[1] === 'i' ? 1 : -1;
      if (k[0] === 'p') l.lerp(V3(sx * .2, -.38, .36), bump * .75);
      o.obj[k].lerp(l.applyQuaternion(o.q).add(o.p), w);
      const pa = a.polo[k].clone().applyQuaternion(ia), pb = b.polo[k].clone().applyQuaternion(ib);
      const p = pa.lerp(pb, s); if (k[0] === 'p') p.lerp(V3(sx * .35, .3, 1).normalize(), bump * .75);
      o.polo[k].lerp(p.applyQuaternion(o.q), w).normalize();
    }
  }
  return o;
}

// Makes the position readable: who holds what (in words and with numbers on the bodies), pictures of where a move ends, and the best angle to see it.

// ---------- In words ----------
const LADO = { i: ['left', 'izquierd'], d: ['right', 'derech'] };
// Names: [English, Spanish, gender, has left/right]
function nombrePunto(pt, grip) {
  const m = /^(brazo|antebrazo|mano|muslo|pierna|pie|hombro)([id])$/.exec(pt.parte), t = pt.t, d = pt.dir || '';
  if (m) {
    const [, p, l] = m;
    const n = p === 'antebrazo' ? ((t ?? .85) > .7 ? ['wrist', 'muñeca', 'a'] : ['forearm', 'antebrazo', 'o']) : p === 'brazo' ? ((t ?? .85) > .85 ? ['elbow', 'codo', 'o'] : (t ?? .85) > .55 ? ['biceps', 'bíceps', 'o'] : ['upper arm', 'brazo', 'o'])
      : p === 'mano' ? ['hand', 'mano', 'a'] : p === 'hombro' ? ['shoulder', 'hombro', 'o'] : p === 'muslo' ? ((t ?? .5) > .88 ? ['knee', 'rodilla', 'a'] : ['thigh', 'muslo', 'o'])
      : p === 'pierna' ? ((t ?? .5) > .78 ? ['ankle', 'tobillo', 'o'] : (t ?? .5) < .2 ? (d === 'b' ? ['leg, behind the knee', 'pierna, detrás de la rodilla', 'a'] : ['knee', 'rodilla', 'a']) : d === 'b' ? ['calf', 'pantorrilla', 'a'] : ['shin', 'canilla', 'a']) : d === 'b' ? ['heel', 'talón', 'o'] : ['foot', 'pie', 'o'];
    const [en, ...x1] = n[0].split(','), [es, ...x2] = n[1].split(',');
    return { en: `${LADO[l][0]} ${en}${x1.length ? ',' + x1 : ''}`, es: `${n[2] === 'a' ? 'la' : 'el'} ${es} ${LADO[l][1]}${n[2]}${x2.length ? ',' + x2 : ''}` };
  }
  const b = d.includes('b'), f = d.includes('f');
  const n = pt.parte === 'cuello' ? (b ? ['back of the neck', 'la nuca'] : f ? ['throat', 'la garganta'] : ['neck', 'el cuello'])
    : pt.parte === 'cabeza' ? (b ? ['back of the head', 'la parte de atrás de la cabeza'] : ['head', 'la cabeza']) : pt.parte === 'pecho' ? (b ? ['back', 'la espalda'] : ['chest', 'el pecho'])
    : pt.parte === 'abdomen' ? (b ? ['lower back', 'la cintura, por atrás'] : ['waist', 'la cintura']) : b ? ['hips, from behind', 'la cadera, por atrás'] : ['hip', 'la cadera'];
  return { en: n[0], es: n[1] };
}
const VERBO = { agarra: ['holds', 'agarra'], gancho: ['hooks', 'engancha'], palma: ['presses on', 'se apoya en'], puno: ['presses the fist on', 'apoya el puño en'] };
// One contact in words, or null when it is not worth a label (knees on the mat, chest on chest...)
function frase(e) {
  const m = /^(mano|pie|pierna|antebrazo)([id])$/.exec(e.A.parte);
  if (!m || e.suelo) return null;
  const [, p, l] = m, B = e.B, propio = !B.rival, otro = /^([a-z]+)([id])$/.exec(B.parte), quien = nombrePunto(B, e.grip);
  const de = [propio ? 'their own ' : 'the opponent\'s ', propio ? '' : ' del rival'];
  if (propio && p === 'mano' && otro && otro[1] === 'mano') return ['Hands locked together', 'Las manos cerradas entre sí'];
  if (propio && p === 'pierna') return otro && otro[1] === 'pierna' ? ((B.t ?? .5) < .35 ? ['Legs locked in a triangle: ankle behind the knee', 'Las piernas cerradas en triángulo: el tobillo detrás de la rodilla'] : ['Ankles crossed: the legs are locked', 'Los tobillos cruzados: las piernas están cerradas']) : null;
  if (propio && p === 'mano' && B.parte === 'pecho') return ['Hand', 'Mano'].map((x, k) => k ? `La mano ${LADO[l][1]}a, pegada a su propio pecho para no soltar` : `${LADO[l][0][0].toUpperCase() + LADO[l][0].slice(1)} hand tight to their own chest, so the hold does not open`);
  if (propio && p !== 'mano') return null;
  const May = s => s[0].toUpperCase() + s.slice(1);
  let v = VERBO[e.grip] || ['is against', 'va contra'], sEn = `${LADO[l][0]} ${p === 'mano' ? 'hand' : p === 'pie' ? 'foot' : p === 'pierna' ? 'leg' : 'forearm'}`, sEs = { mano: 'la mano ', pie: 'el pie ', pierna: 'la pierna ', antebrazo: 'el antebrazo ' }[p] + LADO[l][1] + (p === 'mano' || p === 'pierna' ? 'a' : 'o');
  if (p === 'pie') v = e.A.dir === 'up' ? ['hooks', 'engancha'] : e.A.dir === 'dn' ? ['pushes on', 'empuja'] : ['is against', 'va contra'];
  if (p === 'pierna') { if ((e.A.t ?? .5) < .2) return null; v = e.A.dir === 'f' ? ['presses across', 'cruza sobre'] : ['wraps around', 'envuelve']; }
  if (p === 'antebrazo') { if (!/cuello|cabeza/.test(B.parte) && !/pierna|pie/.test(B.parte)) return null; v = (B.dir || '').includes('b') ? ['goes behind', 'pasa por detrás de'] : /cuello|cabeza/.test(B.parte) ? ['squeezes', 'aprieta'] : ['clamps', 'traba']; }
  // "the back of the opponent's neck", and a forearm that goes behind a neck simply goes behind the neck
  if (v[0] === 'goes behind') { quien.en = quien.en.replace('back of the ', ''); quien.es = quien.es.replace('la nuca', 'el cuello'); }
  const en = !propio && /^back of the (\w+)$/.exec(quien.en), obj = en ? `the back of the opponent's ${en[1]}` : de[0] + quien.en;
  return [May(`${sEn} ${v[0]} ${obj}`), May(`${sEs} ${v[1]} ${propio ? quien.es.replace(/^(el|la) /, 'su propi' + (/^la/.test(quien.es) ? 'a ' : 'o ')) : quien.es.includes(',') ? quien.es.replace(',', de[1] + ',') : quien.es + de[1]}`.replace(' de el ', ' del '))];
}
// Contacts worth a label in a state, hands first: [{ i, e, txt: [en, es] }]
function contactos(est, primero = 0) {
  const o = [];
  for (const i of [primero, 1 - primero]) {
    const vistos = new Set(), mios = (est[i].enl || []).map(x => ({ i, e: x.e, txt: frase(x.e) })).filter(x => x.txt && !vistos.has(x.txt[0]) && vistos.add(x.txt[0]));
    const orden = x => /^mano/.test(x.e.A.parte) ? 0 : /^antebrazo/.test(x.e.A.parte) ? 1 : 2;
    // a leg says the same as its foot: keep one line for each limb
    const uno = new Set(), corto = mios.sort((a, b) => orden(a) - orden(b)).filter(x => { const k = orden(x) + x.e.A.parte.slice(-1); return !uno.has(k) && uno.add(k); });
    o.push(...corto);
  }
  return o;
}
const listaAgarres = (cs, color, nombre) => [0, 1].map(j => { const mios = cs.map((c, k) => ({ ...c, k })).filter(c => c.i === j); return mios.length ? `<div class="agq"><b><i class="punto" style="background:${color(j)}"></i>${nombre(j)}</b>${mios.map(c => `<div class="ag"><span class="num" style="--c:${color(j)}">${c.k + 1}</span>${tr(...c.txt)}</div>`).join('')}</div>` : ''; }).join('');

// ---------- Numbers on the bodies ----------
class Marcas {
  constructor(escena) { this.g = new THREE.Group(); escena.add(this.g); this.s = []; this.tex = new Map(); }
  textura(n, color) {
    const id = n + color; if (this.tex.has(id)) return this.tex.get(id);
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fillStyle = color; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
    const v = new THREE.Color(color), claro = v.r * .3 + v.g * .59 + v.b * .11 > .6;
    g.fillStyle = claro ? '#111' : '#fff'; g.font = '800 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 32, 34);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; this.tex.set(id, t); return t;
  }
  // puntos: [{ p, n, color }]
  poner(puntos, camara, alto) {
    while (this.s.length < puntos.length) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true, sizeAttenuation: false })); s.renderOrder = 10; this.g.add(s); this.s.push(s); }
    const k = 2 * Math.tan(camara.fov * Math.PI / 360) * 21 / alto;    // always 21 px
    this.s.forEach((s, j) => { const q = puntos[j]; s.visible = !!q; if (!q) return; s.position.copy(q.p); s.scale.set(k, k, 1); const t = this.textura(q.n, q.color); if (s.material.map !== t) { s.material.map = t; s.material.needsUpdate = true; } });
  }
}

// ---------- Best angle ----------
const TUBOS = [['Hips', 'Spine2', .13], ['Spine2', 'Neck', .12], ['Neck', 'Head', .08], ...['Left', 'Right'].flatMap(l => [[l + 'Arm', l + 'ForeArm', .045], [l + 'ForeArm', l + 'Hand', .038], [l + 'UpLeg', l + 'Leg', .075], [l + 'Leg', l + 'Foot', .05]])];
// Looks for the direction from which hands, feet and heads of both fighters are least hidden. Returns { az, el } in radians.
// sumas: scores of other moments of the same video, to find one angle that works for all of them.
function mejorVista(dos, azAhora = null, elevaciones = [.42, .7], sumas = null, peso = 1) {
  const seg = [], pts = [], P = (L, b) => L.B[b].getWorldPosition(new THREE.Vector3());
  dos.forEach((L, i) => {
    for (const [a, b, r] of TUBOS) seg.push({ a: P(L, a), b: P(L, b), r, i, n: a + b });
    for (const [b, w] of [['LeftHand', 1.6], ['RightHand', 1.6], ['LeftFoot', .8], ['RightFoot', .8], ['Head', 1.4], ['LeftLeg', .5], ['RightLeg', .5], ['LeftForeArm', .7], ['RightForeArm', .7], ['Spine2', .6]]) pts.push({ p: P(L, b), w, i, b });
  });
  let mejor = null; const d = new THREE.Vector3(), rayo = new THREE.Ray();
  for (const el of elevaciones) for (let k = 0; k < 16; k++) {
    const az = k * Math.PI / 8; d.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    let n = 0;
    for (const q of pts) {
      rayo.origin.copy(q.p); rayo.direction.copy(d); let tapa = 0;
      for (const s of seg) { if (s.i === q.i && s.n.includes(q.b)) continue; const e = new THREE.Vector3(), f = new THREE.Vector3(), h = Math.sqrt(rayo.distanceSqToSegment(s.a, s.b, e, f)); if (e.distanceTo(q.p) > .06 && h < s.r) { tapa = 1; break; } }
      n += q.w * (1 - tapa);
    }
    // long bodies look better from the side, and nobody likes a camera that spins half a turn for little
    for (const L of dos) { const eje = L.B.Head.getWorldPosition(new THREE.Vector3()).sub(L.B.Hips.getWorldPosition(new THREE.Vector3())); eje.y = 0; const l = eje.length(); if (l > .01) n -= (sumas ? 2.4 : .6) * Math.abs(eje.dot(d)); }
    if (azAhora != null) n -= .55 * Math.abs(Math.atan2(Math.sin(az - azAhora), Math.cos(az - azAhora)));
    if (sumas) { const c = el + '/' + k; n = sumas[c] = (sumas[c] || 0) + n * peso; }
    if (!mejor || n > mejor.n) mejor = { n, az, el };
  }
  return mejor;
}

// ---------- Pictures of a position ----------
// Two extra fighters in their own little scene take the solved position exactly and get photographed with the main renderer.
class Fotos {
  constructor(renderer, personajes) { this.r = renderer; this.pj = personajes; this.cache = new Map(); this.cola = []; }
  preparar() {
    const firma = JSON.stringify(this.pj.map(p => [p.altura, p.peso, p.fuerza, p.color]));
    if (this.firma === firma) return;
    this.firma = firma; this.cache.clear();
    if (!this.esc) {
      this.esc = new THREE.Scene(); this.esc.background = new THREE.Color('#2b3b63');
      this.esc.add(new THREE.HemisphereLight('#ffffff', '#4a5a80', .62)); const l = new THREE.DirectionalLight('#ffffff', .6); l.position.set(1.5, 4, 2.5); this.esc.add(l);
      const s = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color('#6b7390').convertSRGBToLinear(), roughness: 1 })); s.rotation.x = -Math.PI / 2; this.esc.add(s);
      this.cam = new THREE.PerspectiveCamera(30, 1, .1, 20); this.l = this.pj.map(p => new Luchador(this.esc, p));
    } else this.l.forEach((L, i) => L.configurar(this.pj[i]));
  }
  posar(L, e) {
    const pon = (h, q) => { const w = h.parent.getWorldQuaternion(new THREE.Quaternion()); h.quaternion.copy(w.invert().multiply(q)); h.updateMatrixWorld(true); }, B = L.B, W = e.W;
    L.modelo.updateMatrixWorld(true); B.Hips.position.copy(B.Hips.parent.worldToLocal(e.X.pelvis.clone()));
    pon(B.Hips, W.pelvis); pon(B.Spine, W.pelvis.clone().slerp(W.abdomen, .5)); pon(B.Spine1, W.abdomen); pon(B.Spine2, W.pecho); pon(B.Neck, W.pecho.clone().slerp(W.cabeza, .5)); pon(B.Head, W.cabeza);
    for (const [l, La] of [['i', 'Left'], ['d', 'Right']]) {
      pon(B[La + 'Shoulder'], W.pecho);
      for (const [h, p] of [['Arm', 'brazo'], ['ForeArm', 'antebrazo'], ['Hand', 'mano'], ['UpLeg', 'muslo'], ['Leg', 'pierna'], ['Foot', 'pie']]) pon(B[La + h], W[p + l]);
      const x = e.enl.find(x => x.e.A.parte === 'mano' + l); L.cerrarDedos(l, x ? x.e.grip : null, 1);
    }
  }
  // Asks for a picture of clave with fighter `top` in the first role; img gets its src when it is ready
  pedir(img, clave, top) { const id = clave + '/' + (top ?? 0); this.preparar(); if (this.cache.has(id)) { img.src = this.cache.get(id); return; } this.cola.push({ img, clave, top: top ?? 0, id }); }
  // Takes one pending picture (called once per frame, just before the main drawing covers the canvas)
  una() {
    let c; while ((c = this.cola.shift())) { if (!c.img.isConnected) continue; if (this.cache.has(c.id)) { c.img.src = this.cache.get(c.id); continue; } break; }
    if (!c || !POSTURAS[c.clave]) return;
    this.preparar();
    const [r1, r2] = Object.keys(POSTURAS[c.clave]), est = []; est[c.top] = estadoDe(c.clave, r1, this.l[c.top]); est[1 - c.top] = estadoDe(c.clave, r2, this.l[1 - c.top]);
    this.l.forEach((L, i) => this.posar(L, est[i]));
    const v = mejorVista(this.l), caja = new THREE.Box3(); this.l.forEach(L => { for (const b of ['Head', 'Hips', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'LeftLeg', 'RightLeg', 'Spine2']) caja.expandByPoint(L.B[b].getWorldPosition(new THREE.Vector3())); });
    const cv = this.r.domElement, W = Math.min(400, cv.width - cv.width % 4), H = W * .75, m = caja.getCenter(new THREE.Vector3()), dir = new THREE.Vector3(Math.cos(v.el) * Math.sin(v.az), Math.sin(v.el), Math.cos(v.el) * Math.cos(v.az));
    this.cam.aspect = W / H; this.cam.updateProjectionMatrix();
    // as close as possible with everybody inside
    const esq = []; this.l.forEach(L => { for (const b of ['Head', 'Hips', 'LeftHand', 'RightHand', 'LeftToeBase', 'RightToeBase', 'LeftLeg', 'RightLeg', 'Spine2']) if (L.B[b]) esq.push(L.B[b].getWorldPosition(new THREE.Vector3())); });
    let D = 1.6; for (; D < 7; D += .15) { this.cam.position.copy(m).addScaledVector(dir, D); this.cam.lookAt(m); this.cam.updateMatrixWorld(true); if (esq.every(p => { const q = p.clone().project(this.cam); return Math.abs(q.x) < .78 && Math.abs(q.y) < .7; })) break; }
    const o = this.tomar(W, H);
    const u = o.toDataURL('image/jpeg', .82); this.cache.set(c.id, u); c.img.src = u;
  }
  // Draws the little scene in a corner of the main canvas and copies it (the main drawing covers it in the same frame)
  tomar(W, H) {
    const r = this.r, cv = r.domElement, pr = r.getPixelRatio(), som = r.shadowMap.autoUpdate, o = this.lienzo || (this.lienzo = document.createElement('canvas'));
    const f = Math.min(1, cv.width / W, cv.height / H), w = Math.floor(W * f), h = Math.floor(H * f);
    r.shadowMap.autoUpdate = false; r.setViewport(0, 0, w / pr, h / pr); r.setScissor(0, 0, w / pr, h / pr); r.setScissorTest(true); r.render(this.esc, this.cam);
    if (o.width !== W || o.height !== H) { o.width = W; o.height = H; }
    o.getContext('2d').drawImage(cv, 0, cv.height - h, w, h, 0, 0, W, H);
    r.setScissorTest(false); const t = r.getSize(new THREE.Vector2()); r.setViewport(0, 0, t.x, t.y); r.shadowMap.autoUpdate = som;
    return o;
  }
}

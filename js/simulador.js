// Real physics: both fighters are simulated in MuJoCo (Google DeepMind's rigid-body engine).
//  - Every body segment has the mass a real person has there (de Leva 1996).
//  - Every joint has the range of motion of a healthy adult (AAOS / Norkin & White) and cannot leave it.
//  - Every segment collides with the mat, with the opponent and with the fighter's own body.
//  - Muscles are motors with limited torque: the jiu-jitsu pose is only what the fighter TRIES to do.
// The world uses the same axes as three.js (y up) and the body frames are the bones of the model in T-pose,
// so the orientation of each simulated body can be copied directly to its bone.

let MJ = null;
async function cargarMujoco() {
  const bin = Uint8Array.from(atob(MUJOCO_WASM_GZ), c => c.charCodeAt(0));
  const wasm = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  MJ = await loadMujoco({ wasmBinary: wasm });
}

// Ranges in degrees [min, max] for the LEFT side; the right side is mirrored for z and y axes.
// x: flexion axis, z: side bending / abduction, y: rotation about the long axis.
const ROM = {
  columna: { x: [-15, 42], z: [-18, 18], y: [-23, 23] },   // ×2 joints = 84 flexion, 30 extension, 36 lateral, 46 rotation
  cuello:  { x: [-60, 50], z: [-42, 42], y: [-75, 75] },
  hombro:  { x: [-180, 60], z: [-45, 120], y: [-80, 85] }, // flexion 180, extension 60, abduction, internal/external rotation
  codo:    [0, 148],
  antebrazo: [-80, 80],                                    // pronation / supination
  muneca:  [-70, 75],
  cadera:  { x: [-130, 20], z: [-30, 48], y: [-40, 50] },  // flexion 130, extension 20, adduction 30, abduction 48, rotation
  rodilla: [0, 148],
  tobillo: { x: [-18, 50], z: [-20, 32] },                 // dorsiflexion 18, plantar flexion 50, eversion 20, inversion 32
};
// Muscles: [stiffness Nm/rad, maximum torque Nm] for an average (strength 5) fighter
const MUSCULO = {
  columna: [520, 260], cuello: [70, 50], hombro: [170, 95], codo: [130, 75], antebrazo: [14, 12], muneca: [14, 12],
  cadera: [420, 230], rodilla: [320, 200], tobillo: [80, 110],
};
// Segment masses (fraction of body weight)
const MASA = { pelvis: .1117, abdomen: .1633, pecho: .1596, cabeza: .0694, brazo: .0271, antebrazo: .0162, mano: .0061, muslo: .1416, pierna: .0433, pie: .0137 };

const HUESO = { pelvis: 'Hips', abdomen: 'Spine1', pecho: 'Spine2', cabeza: 'Neck', brazo: 'Arm', antebrazo: 'ForeArm', mano: 'Hand', muslo: 'UpLeg', pierna: 'Leg', pie: 'Foot' };

function xmlLuchador(pre, L, actuadores, excl) {
  const b = L.bind, P = L.cfg.peso, e = L.cfg.altura / 180, g = L.g, f = .7 + L.cfg.fuerza * .06;
  const n = (...v) => v.map(x => (+x).toFixed(4)).join(' ');
  const rel = (h, p) => n(b[h].x - b[p].x, b[h].y - b[p].y, b[h].z - b[p].z);
  const cap = (nom, x1, y1, z1, x2, y2, z2, r, m) => `<geom name="${pre}${nom}" type="capsule" fromto="${n(x1 * e, y1 * e, z1 * e, x2 * e, y2 * e, z2 * e)}" size="${n(r * e)}" mass="${n(m * P)}" contype="${pre === 'a_' ? 10 : 12}" conaffinity="${pre === 'a_' ? 11 : 13}"/>`;
  const jnt = (nom, eje, rango, grupo) => {
    const [kp, mx] = MUSCULO[grupo];
    actuadores.push(`<position name="${pre}${nom}" joint="${pre}${nom}" kp="${n(kp * f)}" kv="${n(kp * f * .09)}" forcerange="${n(-mx * f, mx * f)}"/>`);
    return `<joint name="${pre}${nom}" axis="${eje}" range="${rango[0]} ${rango[1]}" damping="${n(kp * .012)}" armature="${grupo === 'antebrazo' || grupo === 'muneca' ? .004 : .012}"/>`;
  };
  const esp = (r, sx) => sx > 0 ? r : [-r[1], -r[0]];
  const tres = (nom, R, grupo, sx = 1, ejes = ['1 0 0', '0 0 1', '0 1 0']) =>
    jnt(nom + '_x', ejes[0], R.x, grupo) + jnt(nom + '_z', ejes[1], esp(R.z, sx), grupo) + jnt(nom + '_y', ejes[2], esp(R.y, sx), grupo);

  const lado = (l, Lado, sx) => {
    // Arms hang down at zero: the T-pose bone frame is turned -90 (left) / +90 (right) about z.
    const h = Math.SQRT1_2, ejes = sx > 0 ? ['0 1 0', '0 0 1', '-1 0 0'] : ['0 -1 0', '0 0 1', '1 0 0'];
    const lb = L.L.brazo / e, la = L.L.antebrazo / e;
    const brazo = `<body name="${pre}brazo${l}" pos="${rel(Lado + 'Arm', 'Spine2')}" quat="${n(h, 0, 0, -sx * h)}">
      ${tres('hombro' + l, ROM.hombro, 'hombro', sx, ejes)}
      ${cap('brazo' + l, sx * .03, 0, 0, sx * (lb - .02), 0, 0, .043 * Math.sqrt(g), MASA.brazo)}
      <body name="${pre}antebrazo${l}" pos="${n(sx * L.L.brazo, 0, 0)}">
        ${jnt('codo' + l, `0 ${-sx} 0`, ROM.codo, 'codo')}
        ${cap('antebrazo' + l, sx * .02, 0, 0, sx * (la - .03), 0, 0, .036, MASA.antebrazo)}
        <body name="${pre}mano${l}" pos="${n(sx * L.L.antebrazo, 0, 0)}">
          ${jnt('giro' + l, `${sx} 0 0`, ROM.antebrazo, 'antebrazo')}${jnt('muneca' + l, `0 0 ${-sx}`, ROM.muneca, 'muneca')}
          ${cap('mano' + l, sx * .03, 0, 0, sx * .085, -.005, 0, .036, MASA.mano)}
        </body></body></body>`;
    const lm = L.L.muslo / e, lt = L.L.tibia / e;
    const pierna = `<body name="${pre}muslo${l}" pos="${rel(Lado + 'UpLeg', 'Hips')}">
      ${tres('cadera' + l, ROM.cadera, 'cadera', sx)}
      ${cap('muslo' + l, 0, -.05, 0, 0, -(lm - .04), 0, .068 * Math.sqrt(g), MASA.muslo)}
      <body name="${pre}pierna${l}" pos="${rel(Lado + 'Leg', Lado + 'UpLeg')}">
        ${jnt('rodilla' + l, '1 0 0', ROM.rodilla, 'rodilla')}
        ${cap('pierna' + l, 0, -.03, 0, 0, -(lt - .06), -.015, .05, MASA.pierna)}
        <body name="${pre}pie${l}" pos="${rel(Lado + 'Foot', Lado + 'Leg')}">
          ${jnt('tobillo' + l + '_x', '1 0 0', ROM.tobillo.x, 'tobillo')}${jnt('tobillo' + l + '_z', '0 0 1', esp(ROM.tobillo.z, -sx), 'tobillo')}
          ${cap('pie' + l, 0, -.05, -.03, 0, -.052, .13, .034, MASA.pie)}
        </body></body></body>`;
    excl.push([`${pre}abdomen`, `${pre}muslo${l}`]);
    return [brazo, pierna];
  };
  const [bi, pi] = lado('i', 'Left', 1), [bd, pd] = lado('d', 'Right', -1);
  excl.push([`${pre}pelvis`, `${pre}pecho`]);
  return `<body name="${pre}pelvis" pos="${n(b.Hips.x, b.Hips.y, b.Hips.z)}"><freejoint name="${pre}raiz"/>
    ${cap('pelvis', -.075 * g, -.045, -.01, .075 * g, -.045, -.01, .1, MASA.pelvis)}
    <body name="${pre}abdomen" pos="${rel('Spine1', 'Hips')}">
      ${tres('lumbar', ROM.columna, 'columna')}
      ${cap('abdomen', -.05 * g, -.02, .01, .05 * g, -.02, .01, .098, MASA.abdomen)}
      <body name="${pre}pecho" pos="${rel('Spine2', 'Spine1')}">
        ${tres('dorsal', ROM.columna, 'columna')}
        ${cap('pecho', -.075 * g, .02, .01, .075 * g, .02, .01, .108, MASA.pecho * .6)}
        ${cap('hombros', -.11 * g, .095, -.02, .11 * g, .095, -.02, .07, MASA.pecho * .4)}
        <body name="${pre}cabeza" pos="${rel('Neck', 'Spine2')}">
          ${tres('cuello', ROM.cuello, 'cuello')}
          ${cap('cabeza', 0, .15, .02, 0, .2, .025, .092, MASA.cabeza)}
        </body>${bi}${bd}
      </body></body>${pi}${pd}</body>`;
}

const PARTES = ['pelvis', 'abdomen', 'pecho', 'cabeza', 'brazoi', 'antebrazoi', 'manoi', 'brazod', 'antebrazod', 'manod', 'musloi', 'piernai', 'piei', 'muslod', 'piernad', 'pied'];
const huesoDe = p => { const m = /^(brazo|antebrazo|mano|muslo|pierna|pie)([id])$/.exec(p); return m ? (m[2] === 'i' ? 'Left' : 'Right') + HUESO[m[1]] : HUESO[p]; };
const clampG = (v, r) => Math.max(r[0] * DEG, Math.min(r[1] * DEG, v));

// Hands that can hold the opponent: [fighter, side]
const AGARRES = [[0, 'i'], [0, 'd'], [1, 'i'], [1, 'd']];

class Simulador {
  constructor(luch) { this.construir(luch); }

  construir(luch) {
    this.liberar();
    this.luch = luch;
    const act = [], excl = [];
    const cuerpos = luch.map((L, i) => xmlLuchador('ab'[i] + '_', L, act, excl)).join('\n');
    this.xml = `<mujoco model="bjj"><compiler angle="degree" autolimits="true"/>
      <option timestep="0.005" gravity="0 -9.81 0" integrator="implicitfast" cone="pyramidal" iterations="12" ls_iterations="8"/>
      <default><geom condim="3" friction=".75 .01 .001" solref=".015 1" solimp=".9 .97 .004"/><joint solreflimit=".012 1" solimplimit=".95 .99 .01"/></default>
      <worldbody><geom name="tatami" type="plane" size="6 6 .1" zaxis="0 1 0" friction=".9 .01 .001" contype="1" conaffinity="0"/>
      ${cuerpos}</worldbody>
      <contact>${excl.map(([a, b]) => `<exclude body1="${a}" body2="${b}"/>`).join('')}</contact>
      <equality>${AGARRES.map(([i, l]) => `<connect name="agarre_${i}${l}" body1="${'ab'[i]}_mano${l}" body2="${'ab'[1 - i]}_pecho" anchor="0 0 0" active="false" solref=".04 1" solimp=".5 .9 .03"/>`).join('')}</equality>
      <actuator>${act.join('')}</actuator></mujoco>`;
    this.m = MJ.MjModel.from_xml_string(this.xml);
    this.d = new MJ.MjData(this.m);
    const id = (tipo, n) => MJ.mj_name2id(this.m, tipo, n);
    const O = MJ.mjtObj, val = x => x.value ?? x;
    const jq = this.m.jnt_qposadr;
    this.F = luch.map((L, i) => {
      const pre = 'ab'[i] + '_', cuerpo = {}, act = {}, q = {};
      for (const p of PARTES) cuerpo[p] = id(val(O.mjOBJ_BODY), pre + p);
      for (const base of ['lumbar', 'dorsal', 'cuello', 'hombroi', 'hombrod', 'caderai', 'caderad', 'tobilloi', 'tobillod'])
        for (const e of ['x', 'z', 'y']) { const n = base + '_' + e; const a = id(val(O.mjOBJ_ACTUATOR), pre + n); if (a >= 0) { act[n] = a; q[n] = jq[id(val(O.mjOBJ_JOINT), pre + n)]; } }
      for (const n of ['codoi', 'codod', 'giroi', 'girod', 'munecai', 'munecad', 'rodillai', 'rodillad']) { act[n] = id(val(O.mjOBJ_ACTUATOR), pre + n); q[n] = jq[id(val(O.mjOBJ_JOINT), pre + n)]; }
      return { cuerpo, act, q, raiz: jq[id(val(O.mjOBJ_JOINT), pre + 'raiz')], peso: L.cfg.peso };
    });
    // Geoms of each limb, to free a limb that got trapped behind the opponent (see soltar)
    this.geoms = luch.map((L, i) => {
      const o = {}, g = n => id(val(O.mjOBJ_GEOM), 'ab'[i] + '_' + n);
      for (const l of ['i', 'd']) { o['mano' + l] = ['mano', 'antebrazo', 'brazo'].map(n => g(n + l)); o['pie' + l] = ['pie', 'pierna', 'muslo'].map(n => g(n + l)); }
      o.todo = ['pelvis', 'abdomen', 'pecho', 'hombros', 'cabeza'].map(g).concat(o.manoi, o.manod, o.piei, o.pied);
      return o;
    });
    this.geomMano = new Set(this.geoms.flatMap(o => [o.manoi[0], o.manod[0]]));
    this.mano = AGARRES.map(() => ({ t: 0, activo: false, mal: 0 })); this.agarrados = 0;
    this.traba = luch.map(() => ({})); this.alza = [0, 0];
    this.libre = 0;
    this.resto = 0;
    this.listo = false;
  }
  liberar() { if (this.d) { this.d.delete(); this.m.delete(); this.d = this.m = null; } }

  // Reads what each fighter is trying to do from the posed model: joint angles (inside the human range) and segment positions.
  referencia(L) {
    const B = L.B, Q = {}, X = {};
    for (const p of PARTES) { const h = B[huesoDe(p)]; Q[p] = h.getWorldQuaternion(new THREE.Quaternion()); X[p] = h.getWorldPosition(V3()); }
    Q.cabeza = B.Head.getWorldQuaternion(new THREE.Quaternion());
    const a = {}, eul = new THREE.Euler();
    const relq = (p, h) => Q[p].clone().invert().multiply(Q[h]);
    const tres = (nom, q, R, sx) => {
      eul.setFromQuaternion(q, 'XZY');
      let x = eul.x; if (nom.startsWith('hombro') && x > 1.9) x -= 2 * Math.PI;
      a[nom + '_x'] = clampG(x, R.x);
      a[nom + '_z'] = clampG(eul.z, sx > 0 ? R.z : [-R.z[1], -R.z[0]]);
      if (R.y) a[nom + '_y'] = clampG(eul.y, sx > 0 ? R.y : [-R.y[1], -R.y[0]]);
    };
    // The lumbar joint and the thoracic joint share the bend of the trunk
    const medio = Q.pelvis.clone().slerp(Q.pecho, .5); Q.abdomen = medio;
    tres('lumbar', relq('pelvis', 'abdomen'), ROM.columna, 1);
    tres('dorsal', relq('abdomen', 'pecho'), ROM.columna, 1);
    tres('cuello', relq('pecho', 'cabeza'), ROM.cuello, 1);
    for (const [l, sx] of [['i', 1], ['d', -1]]) {
      const r0inv = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), sx * Math.PI / 2);
      tres('hombro' + l, relq('pecho', 'brazo' + l).multiply(r0inv), ROM.hombro, sx);
      const flex = (p, h) => 2 * Math.acos(Math.min(1, Math.abs(relq(p, h).w)));
      a['codo' + l] = clampG(flex('brazo' + l, 'antebrazo' + l), ROM.codo);
      a['giro' + l] = 0; a['muneca' + l] = .15;
      tres('cadera' + l, relq('pelvis', 'muslo' + l), ROM.cadera, sx);
      a['rodilla' + l] = clampG(flex('muslo' + l, 'pierna' + l), ROM.rodilla);
      tres('tobillo' + l, relq('pierna' + l, 'pie' + l), { x: ROM.tobillo.x, z: ROM.tobillo.z }, -sx);
    }
    return { a, Q, X };
  }

  // Puts the bodies directly in the reference (only at the start of a match or demo).
  colocar(refs) {
    const qpos = this.d.qpos, qvel = this.d.qvel;
    refs.forEach((r, i) => {
      const f = this.F[i], k = f.raiz, p = r.X.pelvis, q = r.Q.pelvis;
      qpos.set([p.x, p.y, p.z, q.w, q.x, q.y, q.z], k);
      for (const n in f.q) qpos[f.q[n]] = r.a[n];
    });
    qvel.fill(0);
    MJ.mj_forward(this.m, this.d);
    this.listo = true;
  }

  // Advances the simulation. ayuda[i]: 0..1, how much fighter i keeps control of the body (0 = being thrown / limp).
  paso(refs, dt, ayuda = [1, 1]) {
    if (!this.listo) this.colocar(refs);
    this.resto = Math.min(this.resto + dt, .05);
    const h = .005, n = Math.floor(this.resto / h + 1e-6);
    this.resto -= n * h;
    refs.forEach((r, i) => { const f = this.F[i], c = this.d.ctrl; for (const k in f.act) c[f.act[k]] = r.a[k]; });
    if (n) {
      this.agarrar(refs, n * h, ayuda);
      this.soltar(refs, n * h);
      // A leg folded under the body: lift the hips to pull it out, as anyone would
      refs.forEach((r, i) => {
        const mal = ['piei', 'pied'].some(p => this.traba[i][p].libre > .3 && r.X[p].distanceTo(this.posicion(i, p)) > .3);
        this.alza[i] += ((mal ? .24 : 0) - this.alza[i]) * Math.min(1, n * h * 6);
        r.X.pelvis.y += this.alza[i]; r.X.pecho.y += this.alza[i] * .7;
      });
    }
    for (let s = 0; s < n; s++) { this.empujar(refs, ayuda); MJ.mj_step(this.m, this.d); }
    // Safety net: if the simulation ever blew up, start again from the intended pose
    const q = this.d.qpos, v = this.d.qvel; let mal = false;
    for (const f of this.F) if (!(Math.abs(q[f.raiz]) < 6 && Math.abs(q[f.raiz + 1]) < 4 && Math.abs(q[f.raiz + 2]) < 6)) mal = true;
    for (let i = 0; i < v.length; i += 7) if (!(Math.abs(v[i]) < 200)) mal = true;
    if (mal) { this.fallas = (this.fallas || 0) + 1; MJ.mj_resetData(this.m, this.d); this.mano.forEach(g => { g.activo = false; g.t = 0; }); this.agarrados = 0; this.colocar(refs); }
    return n;
  }

  // Grips: a hand that reaches the place it wants on the opponent closes and really holds that body part, so pulling moves the opponent.
  // It opens when the technique takes the hand somewhere else, when the load is more than a hand can hold, or when the fighter is falling.
  agarrar(refs, dt, ayuda) {
    if (Simulador.sinAgarres) return;
    const { m, d } = this, { xpos, xquat, eq_active: act } = d;
    AGARRES.forEach(([i, l], e) => {
      const g = this.mano[e], b = this.F[i].cuerpo['mano' + l], X = refs[i].X['mano' + l], aca = this.posicion(i, 'mano' + l), err = X.distanceTo(aca);
      const local = (c, p) => { const q = new THREE.Quaternion(xquat[c * 4 + 1], xquat[c * 4 + 2], xquat[c * 4 + 3], xquat[c * 4]); return p.clone().sub(V3(xpos[c * 3], xpos[c * 3 + 1], xpos[c * 3 + 2])).applyQuaternion(q.invert()); };
      if (g.activo) {
        const o = g.cuerpo, q = new THREE.Quaternion(xquat[o * 4 + 1], xquat[o * 4 + 2], xquat[o * 4 + 3], xquat[o * 4]);
        const alla = g.p2.clone().applyQuaternion(q).add(V3(xpos[o * 3], xpos[o * 3 + 1], xpos[o * 3 + 2])), qb = new THREE.Quaternion(xquat[b * 4 + 1], xquat[b * 4 + 2], xquat[b * 4 + 3], xquat[b * 4]);
        const palma = g.p1.clone().applyQuaternion(qb).add(aca), estira = palma.distanceTo(alla);
        g.mal = err > .17 || estira > .05 || ayuda[i] < .5 ? g.mal + dt : 0;
        if (g.mal > .08 || this.traba[i]['mano' + l]?.libre) { g.activo = false; g.t = -.35; act[e] = 0; this.agarrados--; }
        return;
      }
      if (err > .1 || ayuda[i] < .9 || this.traba[i]['mano' + l]?.libre) { g.t = Math.min(g.t + dt, 0); return; }
      // nearest part of the opponent under the palm
      let mejor = .02, geo = -1;
      for (const o of this.geoms[1 - i].todo) { if (this.geomMano.has(o)) continue; const D = MJ.mj_geomDistance(m, d, this.geoms[i]['mano' + l][0], o, .03, null); if (D < mejor) { mejor = D; geo = o; } }
      g.t = geo < 0 ? Math.min(g.t + dt, 0) : g.t + dt;
      if (g.t < .12) return;
      const o = m.geom_bodyid[geo], sx = l === 'i' ? 1 : -1, qb = new THREE.Quaternion(xquat[b * 4 + 1], xquat[b * 4 + 2], xquat[b * 4 + 3], xquat[b * 4]);
      const palma = V3(sx * .07, 0, 0).applyQuaternion(qb).add(aca);
      g.p1 = local(b, palma); g.p2 = local(o, palma); g.cuerpo = o; g.activo = true; g.mal = 0;
      const N = m.eq_data.length / AGARRES.length;
      m.eq_obj2id[e] = o; m.eq_data.set([g.p1.x, g.p1.y, g.p1.z, g.p2.x, g.p2.y, g.p2.z], e * N); act[e] = 1; this.agarrados++;
    });
  }

  // Real grapplers free a trapped leg by wiggling around the other body; the simulated ones cannot plan that.
  // If a limb stays far from where it should be, it slips past the other limbs (never past the mat) until it is clear, and then it collides again.
  soltar(refs, dt) {
    const ct = this.m.geom_contype, ca = this.m.geom_conaffinity;
    refs.forEach((r, i) => {
      const X = i ? 12 : 10;      // everything except the mat
      for (const p of ['manoi', 'manod', 'piei', 'pied']) {
        const t = this.traba[i], e = t[p] || (t[p] = { t: 0, libre: 0 }), err = r.X[p].distanceTo(this.posicion(i, p)), G = this.geoms[i][p];
        if (!e.libre) {
          e.t = err > (p[0] === 'p' ? .2 : .28) ? e.t + dt : 0;
          if (e.t > .45) { e.libre = 1e-6; e.t = 0; for (const g of G) { ct[g] &= ~X; ca[g] &= ~X; } }
        } else {
          e.libre += dt; this.libre += dt;
          const otros = this.geoms[1 - i].todo.concat(p[0] === 'p' ? this.geoms[i][p === 'piei' ? 'pied' : 'piei'].slice(0, 2) : []);
          const limpio = () => G.every(g => otros.every(o => MJ.mj_geomDistance(this.m, this.d, g, o, .02, null) > -.012));
          if (e.libre > 3 || (e.libre > .15 && (err < .12 || e.libre > 1.2) && limpio())) { e.libre = 0; e.t = -.8; for (const g of G) { ct[g] |= X; ca[g] |= X; } }
        }
      }
    });
  }

  // Balance and intent: limited forces that carry the pelvis, chest, hands and feet toward where the technique wants them.
  empujar(refs, ayuda) {
    const { xfrc_applied: fx, xpos, xquat, cvel, subtree_com: com, body_rootid: _ } = this.d;
    const root = this.m.body_rootid;
    fx.fill(0);
    refs.forEach((r, i) => {
      const f = this.F[i], P = f.peso, k0 = ayuda[i];
      const tirar = (parte, k, c, max) => {
        const b = f.cuerpo[parte], j = b * 3, v = b * 6, ro = root[b] * 3, t = r.X[parte];
        // linear velocity at the body frame origin (cvel is given at the subtree centre of mass)
        const rx = xpos[j] - com[ro], ry = xpos[j + 1] - com[ro + 1], rz = xpos[j + 2] - com[ro + 2];
        const wx = cvel[v], wy = cvel[v + 1], wz = cvel[v + 2];
        const vx = cvel[v + 3] + wy * rz - wz * ry, vy = cvel[v + 4] + wz * rx - wx * rz, vz = cvel[v + 5] + wx * ry - wy * rx;
        let a = k * (t.x - xpos[j]) - c * vx, bb = k * (t.y - xpos[j + 1]) - c * vy, cc = k * (t.z - xpos[j + 2]) - c * vz;
        const m = Math.hypot(a, bb, cc), e = (m > max ? max / m : 1) * k0;
        fx[v] += a * e; fx[v + 1] += bb * e; fx[v + 2] += cc * e;
      };
      const girar = (parte, k, c, max) => {
        const b = f.cuerpo[parte], v = b * 6, q = b * 4, t = r.Q[parte];
        const act = new THREE.Quaternion(xquat[q + 1], xquat[q + 2], xquat[q + 3], xquat[q]);
        const e = t.clone().multiply(act.invert()); if (e.w < 0) e.set(-e.x, -e.y, -e.z, -e.w);
        const ang = 2 * Math.acos(Math.min(1, e.w)), s = Math.sqrt(Math.max(1e-9, 1 - e.w * e.w)), kk = k * ang / s;
        let a = kk * e.x - c * cvel[v], bb = kk * e.y - c * cvel[v + 1], cc = kk * e.z - c * cvel[v + 2];
        const m = Math.hypot(a, bb, cc), g = (m > max ? max / m : 1) * k0;
        fx[v + 3] += a * g; fx[v + 4] += bb * g; fx[v + 5] += cc * g;
      };
      tirar('pelvis', 28 * P, 5 * P, 14 * P); girar('pelvis', 5 * P, .6 * P, 3 * P);
      tirar('pecho', 14 * P, 2.5 * P, 8 * P); girar('pecho', 2.5 * P, .3 * P, 2 * P);
      for (const l of ['i', 'd']) { tirar('mano' + l, 900, 60, 140); tirar('pie' + l, 900, 60, 180); tirar('pierna' + l, 400, 40, 120); }
    });
  }

  // Copies the simulated bodies to the bones of the 3D model.
  dibujar() {
    const { xpos, xquat } = this.d;
    this.luch.forEach((L, i) => {
      const f = this.F[i], B = L.B;
      const quat = p => { const q = f.cuerpo[p] * 4; return new THREE.Quaternion(xquat[q + 1], xquat[q + 2], xquat[q + 3], xquat[q]); };
      const poner = (h, q) => { const w = h.parent.getWorldQuaternion(new THREE.Quaternion()); h.quaternion.copy(w.invert().multiply(q)); h.updateMatrixWorld(true); };
      const j = f.cuerpo.pelvis * 3;
      L.modelo.updateMatrixWorld(true);
      B.Hips.position.copy(B.Hips.parent.worldToLocal(V3(xpos[j], xpos[j + 1], xpos[j + 2])));
      const pel = quat('pelvis'), ab = quat('abdomen'), pe = quat('pecho'), ca = quat('cabeza');
      poner(B.Hips, pel); poner(B.Spine, pel.clone().slerp(ab, .5)); poner(B.Spine1, ab); poner(B.Spine2, pe);
      poner(B.Neck, pe.clone().slerp(ca, .5)); poner(B.Head, ca);
      for (const [l, La] of [['i', 'Left'], ['d', 'Right']]) {
        poner(B[La + 'Shoulder'], pe);
        poner(B[La + 'Arm'], quat('brazo' + l)); poner(B[La + 'ForeArm'], quat('antebrazo' + l)); poner(B[La + 'Hand'], quat('mano' + l));
        poner(B[La + 'UpLeg'], quat('muslo' + l)); poner(B[La + 'Leg'], quat('pierna' + l)); poner(B[La + 'Foot'], quat('pie' + l));
      }
    });
  }

  // One number for how well a technique came out (lower is better)
  nota(refs) {
    let n = this.libre * 6;
    refs.forEach((f, i) => { for (const [p, w, tol] of [['pelvis', 1.5, 8], ['pecho', 1.5, 8], ['piei', 1, 10], ['pied', 1, 10], ['manoi', .5, 14], ['manod', .5, 14]]) n += w * Math.max(0, 100 * f.X[p].distanceTo(this.posicion(i, p)) - tol); });
    const c = this.d.contact; for (let i = 0; i < this.d.ncon; i++) { const k = c.get(i); n += Math.max(0, -k.dist * 100 - 1) * 15; k.delete(); } c.delete();
    for (const v of this.d.qvel) n += Math.max(0, Math.abs(v) - 3) * 2;
    return n;
  }

  // Quality numbers for testing: deepest overlap (cm), worst joint past its range (degrees), distance to the intended pose (cm).
  medir(refs) {
    let pen = 0, quien = '', lim = 0, cual = '';
    const c = this.d.contact, nc = this.d.ncon, nom = (t, i) => MJ.mj_id2name(this.m, t, i);
    for (let i = 0; i < nc; i++) { const k = c.get(i); if (k.dist < pen) { pen = k.dist; quien = nom(5, k.geom1 ?? k.geom[0]) + '/' + nom(5, k.geom2 ?? k.geom[1]); } k.delete(); } c.delete();
    const r = this.m.jnt_range, a = this.m.jnt_qposadr, q = this.d.qpos;
    for (let j = 0; j < this.m.njnt; j++) { if (r[2 * j] === r[2 * j + 1]) continue; const e = Math.max(r[2 * j] - q[a[j]], q[a[j]] - r[2 * j + 1]); if (e > lim) { lim = e; cual = nom(3, j); } }
    const err = refs.map((f, i) => ['pelvis', 'pecho', 'manoi', 'manod', 'piei', 'pied'].map(p => p + ' ' + Math.round(100 * f.X[p].distanceTo(this.posicion(i, p)))).join(' '));
    let vmax = 0; for (const v of this.d.qvel) vmax = Math.max(vmax, Math.abs(v));
    return `agarres ${this.agarrados} pen ${(-pen * 100).toFixed(1)}cm ${quien} | rom ${(lim / DEG).toFixed(1)}° ${cual} | con ${nc} | v ${vmax.toFixed(1)} | T: ${err[0]} | B: ${err[1]}`;
  }

  posicion(i, parte) { const j = this.F[i].cuerpo[parte] * 3, x = this.d.xpos; return V3(x[j], x[j + 1], x[j + 2]); }
}

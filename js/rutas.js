// The way AROUND the other body. Contacts are never switched off, so a limb that starts on the wrong side has to go around, as in real life:
// for a moment the bodies open a little space, the limb in the way folds, opens or stretches, and then it goes in.
// Route: { s: metres of space, r: direction in degrees (0 = where the fighter who acts looks), y: metres that one rises (+ the one who acts, - the other),
//          m: what each limb does (hands i d, feet i d of the one who acts, then of the other), a, b: when it starts and ends (0..1), d: how much longer it takes, c: way to travel }
const MIEMBROS = ['manoi', 'manod', 'piei', 'pied'];
const GESTOS = {   // joint angles in degrees for the left side: z and y are mirrored
  mano: [null, { hombro_x: -35, hombro_z: 10, hombro_y: 0, codo: 138 }, { hombro_x: -20, hombro_z: 85, hombro_y: 0, codo: 25 }, { hombro_x: -150, hombro_z: 10, hombro_y: 0, codo: 25 }],
  pie: [null, { cadera_x: -115, cadera_z: 16, cadera_y: 0, rodilla: 135 }, { cadera_x: -75, cadera_z: 46, cadera_y: 0, rodilla: 70 }, { cadera_x: -8, cadera_z: 8, cadera_y: 0, rodilla: 8 }, { cadera_x: -105, cadera_z: 20, cadera_y: 0, rodilla: 12 }],
};
function conRuta(en, g, quien) {
  if (!g) return en;
  const e0 = en(0), h = conRuta.rumbo(e0[quien]), dir = h.clone().applyAxisAngle(ARRIBA, g.r * DEG).multiplyScalar(g.s / 2);
  const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  return k => {
    const es = en(k), w = suave((k - g.a) / .18) * suave((g.b + .18 - k) / .18);
    if (w < .002) return es;
    return es.map((e, j) => {
      const o = copiarEst(e), yo = j === quien, v = dir.clone().multiplyScalar(yo ? w : -w); v.y += w * Math.max(0, yo ? g.y : -g.y);
      o.p.add(v); for (const q in o.obj) o.obj[q].add(v);
      o.plie = {}; MIEMBROS.forEach((p, n) => { const t = +g.m[n + (yo ? 0 : 4)]; if (t) o.plie[p] = [t, w]; });
      const pliega = (i, parte) => { const m = /(mano|antebrazo|codo|brazo|pie|pierna|muslo|rodilla)([id])$/.exec(parte || ''); return m && +g.m[MIEMBROS.indexOf((/mano|brazo|codo/.test(m[1]) ? 'mano' : 'pie') + m[2]) + (i === quien ? 0 : 4)]; };
      o.enl = o.enl.map(x => pliega(j, x.e.A.parte) || (x.e.B && pliega(x.e.B.rival ? 1 - j : j, x.e.B.parte)) ? { ...x, w: x.w * (1 - w) } : x);
      return o;
    });
  };
}
// Random routes, always the same ones for the same seed
function azarDe(sem) { const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647; azar.de = l => l[Math.floor(azar() * l.length)]; return azar; }
function rutaAlAzar({ de }) {
  return { s: de([0, .1, .2, .3, .45, .6, .8]), r: de([0, 45, 90, 135, 180, 225, 270, 315]), y: de([0, 0, .1, .2, .35, -.15, -.3]), m: Array.from({ length: 8 }, (_, k) => k % 4 < 2 ? de([0, 0, 0, 1, 1, 2, 3]) : de([0, 0, 1, 1, 2, 3, 4])).join(''),
    a: de([0, .05, .15, .3]), b: de([.45, .55, .65, .75]), d: de([1, 1.25, 1.5]) };
}
// Tangled on arrival: tries, in a hidden simulation that starts exactly from here, ways to open the position and go in again. Yields often, so that it can run a little per frame.
function* buscarSalida(est, S0, S, L, intentos = 12) {
  const q0 = Float64Array.from(S0.d.qpos), azar = azarDe(4321), DUR = 1.3; let mejor = null;
  for (let n = 0; n < intentos; n++) {
    const g = rutaAlAzar(azar); if (g.s < .2) g.s = .3; g.a = 0; g.quien = n % 2; const en = conRuta(() => est.map(copiarEst), g, g.quien);
    S.construir(L); S.d.qpos.set(q0); MJ.mj_forward(S.m, S.d); S.listo = true; let r;
    for (let t = 0, c = 0; t < DUR * g.d + .7; t += .02) {
      const k = Math.min(1, t / (DUR * g.d)), e = k < 1 ? en(k) : est.map(copiarEst), J = resolverContactos(e, L); L.forEach((l, i) => l.aplicar(e[i], J[i]));
      S.ponerEnlaces(e.flatMap((x, i) => x.enl.map(y => ({ i, e: y.e, w: y.w })))); S.llega = k > .85; r = L.map((l, i) => S.referencia(l, e[i])); S.paso(r, .02);
      if (++c % 5 === 0) yield;
    }
    const lejos = S.lejos(r); if (!mejor || lejos < mejor.lejos) mejor = { g, lejos, dur: DUR * g.d };
    if (lejos < .95) break;
  }
  return mejor;
}

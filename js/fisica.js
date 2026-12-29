// Physics layer for the bodies:
//  1) Inertia: every body part follows its target through a damped spring, so movements have
//     weight, acceleration and a little follow-through instead of moving like a robot.
//  2) Contacts: the trunk and head never go through the mat; hands, feet, elbows and knees
//     are pushed out of the opponent's body (and of their own trunk); trunks can press into
//     each other only a little (soft tissue), like real bodies.

function puntoCercano(p, a, b) {
  const ab = b.clone().sub(a), l2 = ab.lengthSq();
  if (l2 < 1e-9) return a.clone();
  const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / l2));
  return a.clone().addScaledVector(ab, t);
}

// Closest points between two segments (p1-q1 and p2-q2).
function segmentosCercanos(p1, q1, p2, q2) {
  const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2);
  const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
  let s, t;
  if (a < 1e-9 && e < 1e-9) return [p1.clone(), p2.clone()];
  if (a < 1e-9) { s = 0; t = Math.max(0, Math.min(1, f / e)); }
  else {
    const c = d1.dot(r);
    if (e < 1e-9) { t = 0; s = Math.max(0, Math.min(1, -c / a)); }
    else {
      const b = d1.dot(d2), den = a * e - b * b;
      s = den > 1e-9 ? Math.max(0, Math.min(1, (b * f - c * e) / den)) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = Math.max(0, Math.min(1, -c / a)); }
      else if (t > 1) { t = 1; s = Math.max(0, Math.min(1, (b - c) / a)); }
    }
  }
  return [p1.clone().addScaledVector(d1, s), p2.clone().addScaledVector(d2, t)];
}

function normalSegura(v, def = V3(0, 1, 0)) { const l = v.length(); return l > 1e-6 ? v.divideScalar(l) : def.clone(); }

// Damped spring: a = w²(target - x) - 2ζw·v
function resorte(x, v, obj, w, z, dt) {
  const a = obj.clone().sub(x).multiplyScalar(w * w).addScaledVector(v, -2 * z * w);
  v.addScaledVector(a, dt);
  x.addScaledVector(v, dt);
}

class Inercia {
  constructor() { this.est = null; }
  reset(est) {
    this.est = copiarEst(est);
    this.vel = { p: V3(), obj: {} };
    for (const k in est.obj) this.vel.obj[k] = V3();
  }
  // peso: the heavier the fighter, the slower the trunk accelerates.
  paso(obj, dt, peso = 80) {
    if (!this.est) { this.reset(obj); return this.est; }
    const e = this.est;
    const wRaiz = 11 * Math.sqrt(80 / peso), wExt = 17;
    const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
    for (let i = 0; i < n; i++) {
      resorte(e.p, this.vel.p, obj.p, wRaiz, 1, h);
      for (const k in obj.obj) resorte(e.obj[k], this.vel.obj[k], obj.obj[k], wExt, .82, h);
    }
    const kq = 1 - Math.exp(-9 * dt), kc = 1 - Math.exp(-11 * dt), kp = 1 - Math.exp(-14 * dt);
    e.q.slerp(obj.q, kq);
    for (let i = 0; i < 3; i++) { e.col[i] += (obj.col[i] - e.col[i]) * kc; e.cue[i] += (obj.cue[i] - e.cue[i]) * kc; }
    for (const k in obj.polo) e.polo[k].lerp(obj.polo[k], kp).normalize();
    return e;
  }
}

// Corrects the commanded states (copies) so the bodies do not go through the mat or each other.
// Returns the final skeletons.
function resolverContactos(ests, luch) {
  for (let it = 0; it < 2; it++) {
    const J = ests.map((e, i) => luch[i].esqueleto(e));
    const V = J.map((j, i) => luch[i].volumenes(j));

    // Trunk against trunk: they may press in a little (soft tissue) but not pass through.
    const fijo = ests.map(e => (e.ang || []).reduce((s, x) => s + x.w, 0) > .9);   // solved positions already respect the contacts
    if (it === 0 && !(fijo[0] && fijo[1])) {
      const [A, B] = [V[0][0], V[1][0]];
      const [c1, c2] = segmentosCercanos(A.a, A.b, B.a, B.b);
      const d = c1.distanceTo(c2), min = (A.r + B.r) * .72;
      if (d < min) {
        const n = normalSegura(c1.clone().sub(c2));
        const k = (min - d) / 2;
        ests[0].p.addScaledVector(n, k); ests[1].p.addScaledVector(n, -k);
      }
    }

    for (const i of [0, 1]) {
      if (fijo[i]) continue;
      const e = ests[i], L = luch[i], s = L.s, g = L.g, Ji = J[i], M = Ji.M;
      // Mat: trunk, shoulders and head stay above the floor.
      const pts = [[M.pelvis.p, .11 * s * g], [M.abdomen.p, .115 * s * g], [M.pecho.p, .12 * s * g], [M.cabeza.p, .1 * s],
        [Ji.lado.i.hombro, .06 * s], [Ji.lado.d.hombro, .06 * s]];
      let minY = Infinity;
      for (const [p, r] of pts) minY = Math.min(minY, p.y - r);
      if (minY < 0) e.p.y -= minY;
      // Hands and feet on or above the mat.
      for (const k of ['mi', 'md']) e.obj[k].y = Math.max(e.obj[k].y, .045 * s);
      for (const k of ['pi', 'pd']) e.obj[k].y = Math.max(e.obj[k].y, .04 * s);
      // Knees and elbows below the floor: turn them upward.
      for (const l of ['i', 'd']) {
        const x = Ji.lado[l];
        if (x.rod.y < .055 * s) e.polo['p' + l].y += (.055 * s - x.rod.y) * 12;
        if (x.codo.y < .045 * s) e.polo['m' + l].y += (.045 * s - x.codo.y) * 12;
        e.polo['p' + l].normalize(); e.polo['m' + l].normalize();
      }

      // Hands and feet: out of the opponent's trunk, head and thighs, and out of their own trunk.
      const otro = V[1 - i].filter(v => v.tipo === 'tronco' || v.tipo === 'cabeza' || v.tipo === 'muslo');
      const propio = [V[i][0], V[i][1]];
      for (const k of ['mi', 'md', 'pi', 'pd']) {
        const rEf = (k[0] === 'm' ? .045 : .04) * s;
        for (const v of k[0] === 'm' ? otro.concat(propio) : otro.concat([V[i][0]])) {
          const c = puntoCercano(e.obj[k], v.a, v.b);
          const dif = e.obj[k].clone().sub(c), d = dif.length(), min = v.r + rEf * .6;
          if (d < min) e.obj[k].addScaledVector(normalSegura(dif), min - d);
        }
      }
      // Elbows and knees that would go through the opponent: rotate them out of the way.
      for (const l of ['i', 'd']) {
        const x = Ji.lado[l];
        for (const [p, key] of [[x.codo, 'm' + l], [x.rod, 'p' + l]]) {
          for (const v of otro) {
            if (v.tipo === 'muslo') continue;            // legs tangle with legs all the time in grappling
            const c = puntoCercano(p, v.a, v.b);
            const dif = p.clone().sub(c), d = dif.length(), min = v.r * .8;
            if (d < min) e.polo[key].addScaledVector(normalSegura(dif), 1.2 * (min - d) / min).normalize();
          }
        }
      }
    }
  }
  return ests.map((e, i) => luch[i].esqueleto(e));
}

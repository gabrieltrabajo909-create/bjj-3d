// Pure match rules (no drawing): success chance, energy, what each option leaves behind, and the value of every situation.
// st = { pos, top, en: [e0, e1] (0-100), marca: [m0, m1], quieto: [n0, n1] }
const VAL_SUB = 16, GAMMA = .9;
// Marks a fighter carries until the next turn
const M = { nada: 0, defSub: 1, defPos: 2, hold: 3, prepSub: 4, prepPos: 5 };
// Energy each option costs (tech.c overrides) and what it costs the opponent to deal with it
const COSTO = { Takedown: 9, Sweep: 8, Submission: 8, 'Guard pass': 8, 'Back take': 7, Escape: 8, Transition: 4, Guard: 4, Control: 6, 'Leg attack': 6, Hold: 0, Defend: 2, Setup: 3 };
const costo = t => t.c ?? COSTO[t.tipo];
// Energy lost every turn just for being there [top, bottom]
const PESA = { pie: [0, 0], clinch: [0, 2], gc: [1, 0], ga: [0, 0], dlr: [1, 0], mariposa: [0, 1], media: [0, 2], cien: [0, 3], ns: [0, 3], rodilla: [1, 4], montada: [0, 4], espalda: [0, 4], tortuga: [0, 2], frente: [0, 3], ashi: [2, 0], silla: [3, 0], cincuenta: [1, 1] };
// Extra energy a good hold takes from the opponent, by position and role of who holds
const EXPRIME = { pie: 2, clinch: { top: 6, bot: 1 }, gc: { top: 2, bot: 6 }, ga: { top: 3, bot: 4 }, dlr: { top: 2, bot: 5 }, mariposa: { top: 4, bot: 3 }, media: { top: 7, bot: 4 }, cien: { top: 9, bot: 1 }, ns: { top: 9, bot: 1 }, rodilla: { top: 10, bot: 1 }, montada: { top: 10, bot: 1 }, espalda: { top: 10, bot: 1 }, tortuga: { top: 7, bot: 1 }, frente: { top: 8, bot: 1 }, ashi: { top: 1, bot: 6 }, silla: { top: 1, bot: 7 }, cincuenta: { top: 3, bot: 3 } };

const rolEn = (pos, top, i) => POSICIONES[pos].neutral ? 'n' : top === i ? 'top' : 'bot';
const PORROL = {};
for (const t of TECNICAS) for (const p of t.desde) (PORROL[p + '/' + t.rol] = PORROL[p + '/' + t.rol] || []).push(t);
const opcionesPara = (pos, rol) => PORROL[pos + '/' + rol] || [];
const grupo = t => t.a === 'SUB' ? 'sub' : t.clase ? null : 'pos';

// log-odds that do not change during the match (technique and bodies)
function baseLogit(t, i, pj) {
  const a = pj[i], b = pj[1 - i];
  return Math.log(t.p / (1 - t.p)) + (t.m.f || 0) * (a.fuerza - b.fuerza) / 3 + (t.m.w || 0) * (a.peso - b.peso) / 20 + (t.m.h || 0) * (a.altura - b.altura) / 15 + ((a.oficio || 0) - (b.oficio || 0)) * (t.clase ? .5 : 1);
}
// what the moment adds: fatigue of both, my setup, the opponent's defence
const CANSA = 1.5;
const FRIO = { espalda: .1, silla: .75, cincuenta: .6, ashi: .5, montada: 1.05, cien: 1.15, rodilla: 1.2, ns: .9, pie: .9 };
function extraLogit(t, eYo, eRival, mYo, mRival) {
  const g = grupo(t);
  let x = -CANSA * (1 - eYo / 100) * (t.clase ? .5 : 1);
  if (!g) return x;
  x += CANSA * (1 - eRival / 100);
  // The published submission rates count real attempts, with the arm or the neck already won. Without that work first it is harder,
  // most of all where the measured finishing rate of the POSITION is low (mount 8-11%, side control 3-6%, against 35-42% from the back; checked by simulating thousands of matches).
  if (g === 'sub') { x += mYo === M.prepSub ? .6 : -(FRIO[t.desde[0]] ?? .7); if (mRival === M.defSub) x -= 1.4; }
  else { if (mYo === M.prepPos) x += .8; if (mRival === M.defPos) x -= 1.2; else if (mRival === M.hold) x -= .35; }
  return x;
}
const sigma = x => Math.max(.02, Math.min(.97, 1 / (1 + Math.exp(-x))));
const prob = (t, i, st, pj) => sigma(baseLogit(t, i, pj) + extraLogit(t, st.en[i], st.en[1 - i], st.marca[i], st.marca[1 - i]));

// New position after a technique
function resultado(t, i, exito, st) {
  if (t.clase) return { pos: st.pos, top: st.top };
  if (exito) {
    if (t.a === 'SUB') return { sub: true };
    return { pos: t.a, top: POSICIONES[t.a].neutral ? null : (t.up === 'yo' ? i : 1 - i) };
  }
  if (!t.fallo) return { pos: st.pos, top: st.top };
  return { pos: t.fallo.a, top: POSICIONES[t.fallo.a].neutral ? null : (t.fallo.up === 'yo' ? i : 1 - i) };
}
const lim100 = x => Math.max(0, Math.min(100, x));
// Full state after a technique: position, energy and marks
function siguiente(t, i, exito, st, pj) {
  const j = 1 - i, r = resultado(t, i, exito, st), en = [...st.en], marca = [0, 0];
  if (r.sub) return { sub: true, pos: st.pos, top: st.top, en, marca, quieto: [0, 0] };
  const rol = rolEn(st.pos, st.top, i), igual = r.pos === st.pos && r.top === st.top, g = grupo(t);
  let yo = 1, el = 1;                                   // everyone recovers a little by breathing
  const w = Math.max(.6, Math.min(1.5, 1 + (pj[i].peso - pj[j].peso) / 60));
  if (t.clase === 'hold' || t.clase === 'esperar') {
    yo += t.clase === 'hold' ? 9 : 7;
    const x = EXPRIME[st.pos]; el -= (x[rol] ?? x) * w * (exito ? 1 : .4);
  } else {
    yo -= costo(t) + (exito ? 0 : 2);
    if (g) {
      el -= g === 'sub' ? 5 : 4;
      const listo = g === 'sub' ? M.defSub : M.defPos;
      if (st.marca[j] === listo) { el += 3; if (!exito) yo -= 4; }      // forcing a prepared defence is expensive
    }
  }
  const pesa = PESA[r.pos], dos = POSICIONES[r.pos].neutral ? [0, 0] : r.top === i ? [pesa[0], pesa[1] * w] : [pesa[1] / w, pesa[0]];
  en[i] = lim100(en[i] + yo - dos[0]); en[j] = lim100(en[j] + el - dos[1]);
  if (igual) {
    if (t.clase && exito) marca[i] = M[t.clase] || 0;
    else if (!g && st.marca[i] >= M.prepSub) marca[i] = st.marca[i];     // a setup survives while I defend or hold
    if (st.marca[j] >= M.prepSub) marca[j] = st.marca[j];                // theirs is still waiting for their turn
  }
  const quieto = igual ? [...st.quieto] : [0, 0];
  quieto[i] = t.clase === 'hold' ? quieto[i] + 1 : 0;
  return { pos: r.pos, top: r.top, en, marca, quieto };
}
// Stalling: the third hold in a row in the same position gives 2 points to the opponent (simplified from the IBJJF rule).
const multa = (t, i, st) => t.clase === 'hold' && st.quieto[i] >= 2 ? 2 : 0;

// ---------- Value of every situation (zero-sum value iteration) ----------
// Situation = who moves, position, role, energy of both on a grid, my setup (3) and the opponent's mark (6).
const REJA = [0, 33.34, 66.67, 100], NE = REJA.length, NM1 = 3, NM2 = 6;
const LUGARES = [];
for (const p in POSICIONES) for (const r of POSICIONES[p].neutral ? ['n'] : ['top', 'bot']) LUGARES.push([p, r]);
const NLUG = {}; LUGARES.forEach(([p, r], k) => { NLUG[p + '/' + r] = k; });
const TAM = NE * NE * NM1 * NM2;
const m1 = m => m >= M.prepSub ? m - 3 : 0;
let VAL = null, valListo = -1;
const clave = (i, pos, top) => (i * LUGARES.length + NLUG[pos + '/' + rolEn(pos, top, i)]) * TAM;
function valor(i, st) {      // value for fighter i, who is about to move
  const j = 1 - i, b = clave(i, st.pos, st.top) + m1(st.marca[i]) * NM2 + st.marca[j];
  const x = st.en[i] / 100 * (NE - 1), y = st.en[j] / 100 * (NE - 1), a = Math.min(NE - 2, x | 0), c = Math.min(NE - 2, y | 0), fx = x - a, fy = y - c, S = NM1 * NM2;
  const g = (p, q) => VAL[b + (p * NE + q) * S];
  return (1 - fx) * ((1 - fy) * g(a, c) + fy * g(a, c + 1)) + fx * ((1 - fy) * g(a + 1, c) + fy * g(a + 1, c + 1));
}
function calcularValores(pj, vueltas = 45) {
  const nS = 2 * LUGARES.length * TAM;
  if (!VAL || VAL.length !== nS) VAL = new Float32Array(nS);
  // Compile: for each situation and option, reward and the 4 grid points of each outcome
  const ini = new Int32Array(nS + 1), P = [], R = [], IX = [], W = [];
  let s = 0;
  const punta = (r, i, sig) => {
    const j = 1 - i, S = NM1 * NM2, b = clave(j, sig.pos, sig.top) + m1(sig.marca[j]) * NM2 + sig.marca[i];
    const x = sig.en[j] / 100 * (NE - 1), y = sig.en[i] / 100 * (NE - 1), a = Math.min(NE - 2, x | 0), c = Math.min(NE - 2, y | 0), fx = x - a, fy = y - c;
    IX.push(b + (a * NE + c) * S); W.push(fx, fy);
  };
  for (const i of [0, 1]) for (const [pos, rol] of LUGARES) {
    const top = rol === 'n' ? null : rol === 'top' ? i : 1 - i, ops = opcionesPara(pos, rol), bl = ops.map(t => baseLogit(t, i, pj));
    for (let a = 0; a < NE; a++) for (let c = 0; c < NE; c++) for (let q = 0; q < NM1; q++) for (let r = 0; r < NM2; r++) {
      ini[s++] = P.length;
      const st = { pos, top, en: i ? [REJA[c], REJA[a]] : [REJA[a], REJA[c]], marca: i ? [r, q ? q + 3 : 0] : [q ? q + 3 : 0, r], quieto: [0, 0] };
      ops.forEach((t, k) => {
        const p = sigma(bl[k] + extraLogit(t, REJA[a], REJA[c], q ? q + 3 : 0, r));
        const ko = siguiente(t, i, false, st, pj), ok = t.a === 'SUB' ? null : siguiente(t, i, true, st, pj);
        P.push(p); R.push(p * (ok ? t.pts : VAL_SUB) - (t.clase === 'hold' ? .35 : 0));
        if (ok) punta(p, i, ok); else { IX.push(-1); W.push(0, 0); }
        punta(1 - p, i, ko);
      });
    }
  }
  ini[s] = P.length;
  const p_ = Float32Array.from(P), r_ = Float32Array.from(R), ix = Int32Array.from(IX), w = Float32Array.from(W), S = NM1 * NM2, N = NE * S;
  const leer = k => { const b = ix[k]; if (b < 0) return 0; const fx = w[2 * k], fy = w[2 * k + 1]; return (1 - fx) * ((1 - fy) * VAL[b] + fy * VAL[b + S]) + fx * ((1 - fy) * VAL[b + N] + fy * VAL[b + N + S]); };
  for (let v = 0; v < vueltas; v++) {
    let cambio = 0;
    for (let z = 0; z < nS; z++) {
      let m = -1e9;
      for (let k = ini[z]; k < ini[z + 1]; k++) { const q = r_[k] - GAMMA * (p_[k] * leer(2 * k) + (1 - p_[k]) * leer(2 * k + 1)); if (q > m) m = q; }
      cambio = Math.max(cambio, Math.abs(m - VAL[z])); VAL[z] = m;
    }
    if (cambio < .02) break;
  }
}
// Expected value of choosing t now
function calidad(t, i, st, pj) {
  const p = prob(t, i, st, pj), j = 1 - i;
  const ko = -GAMMA * valor(j, siguiente(t, i, false, st, pj));
  const ok = t.a === 'SUB' ? VAL_SUB : t.pts - GAMMA * valor(j, siguiente(t, i, true, st, pj));
  return p * ok + (1 - p) * ko - (t.clase === 'hold' ? .35 : 0) - multa(t, i, st);
}

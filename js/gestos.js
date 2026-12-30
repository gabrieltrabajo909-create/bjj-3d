// What each way to hold, defend or set up really looks like: one line per option, in the same order as in acciones.js.
//   contacts (format in enlaces.js) separated by ';' — each one replaces what that hand or foot was doing
//   'R ...' = a contact of the opponent · col, cue = extra bend of the trunk and the neck · p = the hips move (left, toward the head, forward, in metres) · g = turn on the long axis
//   mi, md, pi, pd = place of a hand or foot measured from the hips · with an r in front (rcol, rcue, rp) = the opponent
const GESTO = {
  'pie/n': ['manod > o.brazoi:.7 | agarra; manoi > o.brazod:.7 | agarra; p=0,0,-.05; cue=-6', 'manoi > o.brazod:.7 | palma; p=0,-.04,-.04; col=8', 'manoi > o.brazod:.8 | agarra; manod > o.brazoi:.8 | agarra; cue=14', 'manoi > o.antebrazoi:.95 | agarra; manod > o.brazoi:.7 | agarra; p=0.05,0,0.11; g=8', 'manod > o.cuello:.5:b | gancho fuerte; manoi > o.brazod:.8 | agarra; rcol=14; rcue=22'],
  'clinch/top': ['p=0,-.05,0; col=7', 'p=0,0,.03; cue=8', 'cabeza:.6:f > o.hombrod:f; cue=14', 'p=0,-.03,.05; col=8; rcol=-14'],
  'clinch/bot': ['manoi > o.cuello:.5:b | gancho; cue=12', 'manod > o.pelvis:.95:fi | palma; p=0,0,0.06; g=8; col=0,0,12', 'manod > o.antebrazoi:.75 | agarra; manoi > o.antebrazod:.75 | agarra; col=-4'],
  'gc/bot': ['manod > o.pecho:.95:b | palma; manoi > o.cuello:.35:b | gancho; rcol=18; rcue=10', 'manoi > o.antebrazod:.86 | agarra; manod > o.antebrazoi:.86 | agarra', 'manod > o.antebrazod:.95 | agarra; manoi > o.brazod:.65 | agarra; rcol=8; g=28; cue=-6', 'manod > o.antebrazoi:.86 | agarra; manoi > o.muslod:.75 | gancho; col=4,14; g=18', 'manoi > o.brazod:.95 | agarra; manod > o.brazoi:.3 | agarra; col=-12,0,18; g=28; cue=-6; p=0,0,0.04'],
  'gc/top': ['manoi > o.abdomen:.05:fd | palma; manod > o.abdomen:.6:fd | palma; cue=2; col=0,18,0; p=0,0,0.08', 'manod > o.abdomen:.65:fi | palma; manoi > o.abdomen:.75:fd | palma; cue=-2; p=0,0.04,0.08', 'manod > o.musloi:.4 | palma; manoi > o.muslod:.4 | palma; p=0,-0.05,0.05; col=8', 'manod > o.abdomen:.5:f | palma; manoi > o.antebrazod:.85 | agarra; col=-4'],
  'ga/bot': ['rp=0,0,-.05', 'manoi > o.brazod:.95 | palma; manod > o.brazod:.95 | palma; col=28,-6,0; p=0,-0.08,-0.04', 'manoi > o.antebrazod:.84 | agarra; manod > o.antebrazoi:.84 | agarra', 'manoi > o.antebrazod:.84 | agarra; piei:.6:dn > o.brazoi:.7 | gira', 'manoi > piernai:.05:f | palma; manod > piernad:.05:f | palma; col=4,-6,0; p=0,-0.04,0'],
  'ga/top': ['manod > o.piernai:.05:f | palma; manoi > o.piernad:.18:f | palma; p=0.04,-0.04,0.16; col=12,0,-12; g=18', 'manoi > o.muslod:.9 | palma; manod > o.piernai:.3 | palma; p=0,0,0.03', 'manoi > o.muslod:.95:f | palma; manod > o.muslod:.75:f | palma; col=12,0,0; p=0,-0.16,0.04; g=10', 'manoi > o.piernad:.4 | agarra; via=0,180,0,100000200; col=0,-6,0', 'p=0,0,-.08; rcol=12; rcue=10'],
  'dlr/bot': ['rp=0,0,-.04; col=-4', 'manod > o.piernad:.15 | agarra; col=-6,-6,-6; cue=-6; p=0,0,-0.04', 'manod > o.antebrazoi:.85 | agarra fuerte; rcol=14; rp=0,0,.04', 'manoi > o.antebrazod:.85 | agarra; manod > o.antebrazoi:.85 | agarra'],
  'dlr/top': ['p=0,-.06,0; col=5', 'manod > o.piei:.95:up | agarra; p=0,-0.08,0.08; col=6,0,0', 'manod > muslod:.65:f | palma; manoi > muslod:.95:f | palma; g=-20; p=0,0,0.12', 'manod > o.piernad:.45 | agarra; manoi > o.piernad:.3 | agarra; g=-18; cue=6'],
  'mariposa/bot': ['manoi > o.abdomen:.5:bd | palma; manod > o.brazoi:.8 | agarra', 'manod > suelo | palma; md=-.3,.05,-.32; col=0,0,18', 'manoi > o.abdomen:.7:bd | palma; manod > o.brazoi:.75 | agarra', 'manod > o.cuello:.5:b | gancho fuerte; manoi > o.brazod:.8 | agarra; rcue=20; rcol=12', 'manoi > o.brazod:.75 | agarra; manod > o.brazoi:.75 | agarra; cue=18'],
  'mariposa/top': ['p=0,-.03,.04; col=5', 'manoi > suelo | palma; mi=.34,-.3,.3; manod > o.brazod:.4 | agarra; g=-10; cue=-6; p=0,-0.04,0.04; col=0,0,12', 'manoi > o.brazod:.6 | palma; manod > o.brazoi:.6 | palma; cue=18', 'manoi > o.pelvis:.95:b | palma; manod > manod:.5:up | agarra; col=28,-12,18; cue=-6'],
  'media/bot': ['manod > o.brazoi:.7 | agarra', 'manod > o.brazoi:.6 | palma', 'manod > o.hombroi:u | palma; cue=12', 'manod > o.abdomen:.6:bi | palma; g=-4; col=6,0,0', 'manod > o.antebrazoi:.85 | agarra; manoi > o.antebrazod:.5 | agarra; cue=6; g=-28; col=-6,0,0; p=0,-0.08,0'],
  'media/top': ['col=5; cue=6', 'manod > o.brazoi:.7 | gancho; via=0.1,45,0.1,102003000; cue=-6; col=0,6,6; g=-10', 'manoi > o.hombroi:b | gancho; cue=10; col=0,0,-18', 'manoi > o.hombroi:f | palma; col=-1,18,6; g=-8; p=-0.04,0,0.04', 'manod > o.antebrazoi:.05 | gancho; g=28'],
  'cien/top': ['col=5; cue=6', 'manoi > o.pelvis:.6:d | palma; p=0,0.04,0.16', 'manoi > o.antebrazod:.55 | agarra; col=18,-6,0', 'manoi > o.muslod:.6 | palma; col=0,-12,-12; g=-10', 'manoi > o.hombrod:b | gancho; g=-28'],
  'cien/bot': ['cue=0,10', 'manod > pecho:.8:f | palma', 'manod > o.cuello:.5:f | palma; manoi > o.pelvis:.6:fd | palma; pi=.16,-.34,.34; g=-18; col=0,0,-6; p=0,0.04,0; cue=6', 'p=0,0,.14; col=-10'],
  'rodilla/top': ['manod > o.cuello:.5:b | gancho; manoi > o.musloi:.85 | agarra; col=5', 'manoi > o.musloi:.9 | palma; manod > o.hombroi:f | palma', 'manod > o.brazod:.92 | agarra; manoi > o.antebrazod:.7 | agarra; col=0,-12,0; cue=-6; g=10', 'manoi > o.piernad:.1:f | palma; manod > o.hombroi:f | palma; p=0,0,-0.04; col=6,0,0; g=10', 'manod > o.hombrod:f | palma; col=-4'],
  'rodilla/bot': ['cue=0,14', 'manod > pecho:.35:fi | palma', 'manoi > o.piernad:.35 | palma; manod > o.piernai:.05:f | palma; pi=.12,-.32,.34', 'manoi > o.pelvis:.05:f | palma; manod > o.piernad:.2:f | palma; g=-26; col=0,-24,0'],
  'ns/top': ['col=5', 'manoi > o.pelvis:.4:i | palma; manod > o.pelvis:.4:d | palma', 'manoi > o.brazoi:.9 | gancho; manod > o.pecho:.4:d | gancho', 'manoi > o.antebrazoi:.85 | agarra'],
  'ns/bot': ['cue=0,16', 'manod > antebrazoi:.75 | agarra; manoi > antebrazod:.75 | agarra; cue=2; col=-6,18,0; g=-10; p=0,-0.04,-0.08', 'manoi > o.pelvis:.6:i | palma; manod > o.pelvis:.6:d | palma', 'g=18; manoi > o.abdomen:.4:i | palma'],
  'montada/top': ['manod > o.cuello:.15:b | gancho; manoi > suelo | palma; col=10,0,0; p=0,0,0.16', 'manoi > suelo | palma; manod > suelo | palma; mi=.42,.2,.4; md=-.42,.2,.4; col=6', 'manoi > o.antebrazod:.85 | agarra; manod > o.antebrazoi:.85 | agarra; p=0,.02,.04', 'manoi > o.antebrazod:.6 | agarra; manod > o.cuello:.2:b | gancho; R manod > cuello:.05:fd | palma; col=14,6,0; g=28', 'manod > o.pecho:.55:f | palma; col=-6'],
  'montada/bot': ['manoi > pecho:.3:fd | palma; manod > pecho:.05:fd | palma', 'manod > cuello:.3:fd | palma; manoi > cuello:.3:fi | palma; cue=8; col=6,0,0', 'manod > o.musloi:.5 | palma; cue=6; p=0.04,0,0', 'manod > o.antebrazod:.75 | agarra; manoi > o.brazod:.95 | agarra'],
  'espalda/top': ['col=5; cue=6', 'g=10', 'manoi > o.antebrazoi:.85 | agarra; manod > o.pecho:.7:f | palma', 'col=3; p=0,0,.02'],
  'espalda/bot': ['manoi > o.antebrazod:.85 | agarra; manod > o.antebrazod:.6 | agarra; cue=5', 'manoi > o.antebrazod:.85 | agarra fuerte; manod > o.antebrazod:.5 | agarra fuerte; cue=18; col=5', 'manoi > o.piernad:.75 | agarra; col=-8; p=0,0,0.08', 'manoi > o.piernad:.9 | agarra; col=17,0,0; p=0,0,-0.08'],
  'tortuga/top': ['col=5', 'manod > o.pelvis:.95:d | gancho; manoi > o.abdomen:.95:f | palma; g=28', 'manoi > o.brazod:.95 | agarra; manod > o.pelvis:.95:b | palma; cue=12; col=6,0,-6', 'manod > o.hombrod:u | gancho; col=12,0,-12', 'manoi > o.abdomen:.5:f | palma; manod > manoi:.4:up | agarra; p=-0.08,0,0.12'],
  'tortuga/bot': ['p=0,-.03,0; cue=6', 'manoi > cuello:.65:i | palma; manod > cuello:.1:i | palma; cue=-2; p=0,0,0.04; col=0,28,0', 'manod > o.antebrazod:.95 | agarra; col=6,0,0; p=0.08,0.08,0', 'manoi > o.antebrazoi:.8 | agarra; col=0,0,28; g=-10'],
  'frente/top': ['col=5', 'manoi > o.brazod:.95 | palma; p=0,-0.04,0.04', 'manod > o.cabeza:.05:f | gancho fuerte; manoi > o.brazod:.95 | agarra; col=6', 'manoi > o.brazod:.9 | agarra; p=.08,0,0; rcue=12', 'p=0,-.06,0; col=-4'],
  'frente/bot': ['manoi > o.antebrazod:.8 | agarra; cue=4', 'manoi > o.antebrazod:.85 | agarra; manod > o.antebrazod:.6 | agarra; cue=10', 'manoi > o.muslod:.35 | palma; cue=2', 'manoi > o.muslod:.75 | gancho'],
  'ashi/bot': ['col=4', 'manod > o.piernai:.85 | agarra', 'manod > o.pied:.5 | agarra', 'p=0,0,.06; manod > o.piernad:.7 | agarra', 'manod > muslod:.65:f | palma'],
  'ashi/top': ['manod > o.piernai:.7 | agarra; col=14; g=12', 'col=12; p=0,0,-.03', 'manod > o.musloi:.95 | palma; p=0,0,-0.08', 'manod > o.piernai:.75 | agarra; g=12'],
  'silla/bot': ['col=4', 'manod > o.piernai:.85 | agarra', 'manod > o.pied:.4 | agarra; manoi > o.piernad:.7 | agarra', 'p=0,0,.06', 'manod > muslod:.4:f | palma; manoi > musloi:.65:f | palma; col=18,0,0'],
  'silla/top': ['manod > piernad:.05 | agarra; manoi > piernai:.65 | agarra; col=22,0,0; p=-0.04,0.04,0; g=8', 'manoi > piernai:.65 | agarra; manod > piernai:.1 | agarra; col=28,12,0; p=0,0.04,0.08; cue=6', 'manoi > suelo | palma; manod > o.musloi:.8 | palma; col=-6', 'manoi > o.piernad:.8 | agarra'],
  'cincuenta/bot': ['manoi > o.piernad:.6 | agarra', 'manoi > o.piernad:.7 | agarra; manod > o.piernad:.45 | agarra; cue=8', 'manoi > musloi:.6:f | palma; manod > muslod:.6:f | palma', 'manoi > o.piernad:.6 | agarra; manod > o.piernad:.3 | agarra; col=-10', 'manoi > o.pied:.5 | agarra; manod > o.piernad:.6 | agarra'],
  'cincuenta/top': ['manod > o.piernai:.2:f | palma; manoi > o.piernai:.6 | palma; col=10,0,-12', 'manoi > o.piei:.25 | agarra; manod > o.piernai:.5 | agarra; col=14,0,12', 'manod > o.piernai:.1:f | palma; manoi > suelo | palma; mi=.3,.05,-.2; col=6', 'manod > o.piernai:.2:f | palma; manoi > o.piernai:.6 | palma; col=0,-6,-12', 'manoi > o.pied:.9 | agarra; manod > o.piernad:.65 | agarra; col=12,0,0; p=0,0,-0.08'],
};
// Two foot locks that only exist when the opponent makes a mistake (R = what the opponent does: cross the feet)
const FINAL = {
  pie_esp: 'R pied:.16 > piei:.05; rpd=0.16,-0.3,0.44; rpi=0.01,-0.45,0.4; piernai:.62:b > o.pied:.84:up; pi=0.02,-0.28,0.5; col=-6; p=0,0,-0.12; rg=14; via=0,45,-0.1,100100040; g=0; rcol=-14,-14,0',
  pie_mont: 'R pied:.05 > piei:.05; rpd=0.15,-0.53,-0.21; rpi=0.09,-0.45,-0.2; piernad:.52:b > o.pied:.05:dn; pd=0.09,-0.45,0.45; p=0,0,-0.04; col=0,-7,0; rcol=0,0,0',
};
const cacheGesto = new Map();
function leerGesto(txt) {
  if (!cacheGesto.has(txt)) {
    const g = { enl: [], rival: [], lug: {}, lugR: {}, m: {} };
    for (const x of txt.split(';').map(x => x.trim()).filter(Boolean)) {
      const m = /^([a-z]+)=([-\d.,]+)$/.exec(x);
      if (!m) x.startsWith('R ') ? g.rival.push(leerEnlace(x.slice(2))) : g.enl.push(leerEnlace(x));
      else if (/^[mp][id]$/.test(m[1])) g.lug[m[1]] = m[2].split(',').map(Number); else if (/^r[mp][id]$/.test(m[1])) g.lugR[m[1].slice(1)] = m[2].split(',').map(Number); else g.m[m[1]] = m[2].split(',').map(Number);
    }
    cacheGesto.set(txt, g);
  }
  return cacheGesto.get(txt);
}
// 'via=space,direction,height,1mmmmmmmm' in a spec: the way around the other body (see rutas.js), for hands that have an arm or a leg in front
const rutaGesto = txt => { const v = leerGesto(txt).m.via; return v ? { s: v[0], r: v[1], y: v[2], m: String(v[3]).slice(1), a: .05, b: .5, d: 1 } : null; };
// base: the position · i: who does it · luch: the bodies
function hacerGesto(txt, base, i, luch) {
  const G = leerGesto(txt), est = base.map(copiarEst), nuevo = new Set([...G.enl, ...G.rival]), mas = (v, d) => d && d.forEach((x, k) => { v[k] += x; });
  for (const [k, r] of [[i, ''], [1 - i, 'r']]) {
    const e = est[k], M = G.m, toca = M[r + 'col'] || M[r + 'cue'];
    mas(e.col, M[r + 'col']); mas(e.cue, M[r + 'cue']);
    if (M[r + 'p']) { const d = M[r + 'p'], v = V3(...d).multiplyScalar(luch[k].s).applyQuaternion(e.q); e.p.add(v); }
    if (M[r + 'g']) e.q.multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA, M[r + 'g'][0] * DEG));
    if (toca) e.ang = e.ang.map(x => { const a = { ...x.a }; for (const [n, d] of [['col', M[r + 'col']], ['cue', M[r + 'cue']]]) if (d) ['x', 'z', 'y'].forEach((ax, j) => { const val = (d[[0, 2, 1][j]] || 0) * DEG; if (n === 'cue') a['cuello_' + ax] += val; else { a['lumbar_' + ax] += val / 2; a['dorsal_' + ax] += val / 2; } }); return { ...x, a }; });
  }
  luch.forEach((L, k) => L.aplicar(copiarEst(est[k])));
  const marco = (k, c) => { const h = luch[k].B[huesoDe(c)]; return { p: h.getWorldPosition(V3()), q: h.getWorldQuaternion(new THREE.Quaternion()) }; };
  const poner = (k, e) => {
    const x = est[k], m = /^(mano|pie)([id])$/.exec(e.A.parte), o = m && m[1][0] + m[2], miembro = m && new RegExp(m[1] === 'mano' ? `^(mano|antebrazo)${m[2]}$` : `^(pie|pierna)${m[2]}$`);
    x.enl = x.enl.filter(y => nuevo.has(y.e) || !(m ? miembro.test(y.e.A.parte) : y.e.A.parte === e.A.parte)).concat({ e, w: 1 });
    if (!m) return;
    x.ang = x.ang.map(y => ({ ...y, sin: new Set([...(y.sin || []), o]) }));
    if ((k === i ? G.lug : G.lugR)[o]) return;
    if (e.suelo) { x.obj[o].y = .045; return; }
    const b = puntoLocal(luch[e.B.rival ? 1 - k : k], e.B), d = extremo(b, marco(e.B.rival ? 1 - k : k, b.cuerpo), marco(k, o[0] === 'm' ? 'brazo' + m[2] : 'muslo' + m[2]).p);
    x.obj[o] = d.p.addScaledVector(d.n, .03);
  };
  G.enl.forEach(e => poner(i, e)); G.rival.forEach(e => poner(1 - i, e));
  for (const [k, lug] of [[i, G.lug], [1 - i, G.lugR]]) for (const o in lug) { const e = est[k]; e.obj[o] = V3(...lug[o]).multiplyScalar(luch[k].s).applyQuaternion(e.q).add(e.p); if (o[0] === 'm') e.obj[o].y = .045; e.ang = e.ang.map(y => ({ ...y, sin: new Set([...(y.sin || []), o]) })); if (o[0] === 'p') e.enl = e.enl.filter(y => nuevo.has(y.e) || !new RegExp('^(pie|pierna)' + o[1] + '$').test(y.e.A.parte)); }
  // a limb only goes where it can reach
  for (const k of ['mi', 'md']) { const h = marco(i, 'brazo' + k[1]).p, d = est[i].obj[k].clone().sub(h), mx = .56 * luch[i].s; if (d.length() > mx) est[i].obj[k] = h.clone().addScaledVector(d, mx / d.length()); }
  return est;
}

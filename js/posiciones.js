// The positions in detail: where every hand and foot goes, what it holds and how the legs lock.
// POSES gives the starting shape of the bodies; ENLACES gives the exact contacts (format in enlaces.js). The solved result is posturas.js.
// Reminder: when T faces B, the left side of T is in front of the right side of B.
const ENLACES = {};
// S = how firmly the trunks keep the starting shape while the contacts close (standing positions need it high)
const posicion = (id, roles, S) => { POSES[id] = {}; ENLACES[id] = {}; if (S != null) ENLACES[id].S = S; for (const r in roles) { const { enl = [], ...p } = roles[r]; POSES[id][r] = p; ENLACES[id][r] = enl; } };
// Same position with some changes: { T: { ...pose parts, enl: [...] (replaces), mas: [...] (adds), sin: /regexp/ (removes) } }
const variante = (id, base, cambios, S = ENLACES[base].S) => {
  const o = {}; for (const r in POSES[base]) { const { mas = [], sin, enl, ...p } = cambios[r] || {}; o[r] = { ...POSES[base][r], ...p, enl: (enl || ENLACES[base][r].filter(x => !sin || !sin.test(x))).concat(mas) }; }
  posicion(id, o, S);
};
const KNEEL = (ab = 20, pie = 0) => ({ pi: { f: 'rodilla', ab, pie }, pd: { f: 'rodilla', ab, pie } });
const PLANTADOS = ['piei:.5:dn > suelo | gira', 'pied:.5:dn > suelo | gira'];
const ACOSTADO = { pi: { f: 'pelvis', p: [.16, -.6, -.06], polo: [.25, 0, 1] }, pd: { f: 'pelvis', p: [-.16, -.6, -.06], polo: [-.25, 0, 1] } };

// ---------- Standing ----------
// Collar tie: right hand behind the neck, left hand cups the elbow
const PARADO = (z, y) => ({ raiz: { p: [0, .9, z], r: [14, y, 0] }, col: [14, 0, 0], cue: [-14, 0, 0],
  pi: { f: 'suelo', p: [.16, .08, .16], polo: [.2, 0, 1] }, pd: { f: 'suelo', p: [-.16, .08, -.2], polo: [-.2, 0, 1] },
  mi: { f: 'o:pecho', p: [-.25, -.05, .1], polo: [.7, -.6, -.2] }, md: { f: 'o:cabeza', p: [.02, -.08, -.08], polo: [-.4, -.8, .1] },
  enl: ['manod > o.cuello:.6:b | gancho', 'manoi > o.brazod:.8 | agarra', 'piei:.5:dn > suelo | gira'] });
posicion('pie', { A: PARADO(-.42, 0), B: PARADO(.42, 180) }, 2);

posicion('clinch', {
  T: { raiz: { p: [.05, .84, -.17], r: [16, 0, 0] }, col: [8, 0, 0], cue: [6, 40, 0],
    pi: { f: 'suelo', p: [.2, .08, .16], polo: [.3, 0, 1] }, pd: { f: 'suelo', p: [-.17, .08, -.24], polo: [-.2, 0, 1] },
    mi: { f: 'o:pelvis', p: [-.05, .13, -.16], polo: [1, -.3, -.1] }, md: { f: 'o:pelvis', p: [.05, .12, -.17], polo: [-1, -.3, -.1] },
    enl: ['manoi > o.abdomen:.2:b | palma', 'manod > manoi:.4:up | agarra', 'pecho:.3:f > o.pecho:.1:f', 'pelvis:.6:f > o.pelvis:.5:f', ...PLANTADOS.slice(0, 1)] },
  B: { raiz: { p: [0, .88, .17], r: [2, 180, 0] }, col: [2, 0, 0], cue: [8, 0, 0],
    pi: { f: 'suelo', p: [.19, .08, .0], polo: [.2, 0, 1] }, pd: { f: 'suelo', p: [-.2, .08, -.16], polo: [-.2, 0, 1] },
    mi: { f: 'o:pecho', p: [-.18, .05, -.15], polo: [1, .1, .2] }, md: { f: 'o:pecho', p: [.2, .08, -.12], polo: [-1, .1, .2] },
    enl: ['manoi > o.pecho:.5:bd | palma', 'manod > o.brazoi:.6 | agarra', ...PLANTADOS] },
}, 2.5);

// ---------- Guards ----------
posicion('gc', {
  B: { raiz: { p: [0, .12, 0], r: [-86, 0, 0] }, col: [22, 0, 0], cue: [25, 0, 0],
    pi: { f: 'o:pelvis', p: [-.05, .05, -.2], polo: [.9, 0, .5] }, pd: { f: 'o:pelvis', p: [.05, .1, -.24], polo: [-.9, 0, .5] },
    mi: { f: 'o:pecho', p: [-.25, -.2, .2], polo: [.9, -.4, 0] }, md: { f: 'o:cabeza', p: [0, 0, -.1], polo: [-.8, -.2, .2] },
    enl: ['piernai:.9 > o.pelvis:1:b', 'piernad:.9:b > piernai:.93:f', 'musloi:.7:in > o.abdomen:.1:d', 'muslod:.7:in > o.abdomen:.1:i', 'manoi > o.antebrazod:.86 | agarra', 'manod > o.cuello:.5:b | gancho'] },
  T: { raiz: { p: [0, .46, .36], r: [22, 180, 0] }, col: [14, 0, 0], cue: [-8, 0, 0], ...KNEEL(24, 4),
    mi: { f: 'o:pelvis', p: [-.11, .14, .13], polo: [.9, -.3, 0] }, md: { f: 'o:pecho', p: [.05, 0, .13], polo: [-.9, -.3, 0] },
    enl: ['manod > o.pecho:.3:f | palma libre', 'manoi > o.abdomen:.3:fd | palma libre'] },
});

posicion('ga', {
  B: { raiz: { p: [0, .12, 0], r: [-88, 0, 0] }, col: [28, 0, 0], cue: [28, 0, 0],
    pi: { f: 'o:pelvis', p: [-.12, 0, .14], polo: [.7, 0, .7] }, pd: { f: 'o:pelvis', p: [.12, 0, .14], polo: [-.7, 0, .7] },
    mi: { f: 'w', p: [.22, .5, .22], polo: [.8, -.4, 0] }, md: { f: 'w', p: [-.22, .5, .22], polo: [-.8, -.4, 0] },
    enl: ['piei:.6:dn > o.muslod:.1:f | gira', 'pied:.6:dn > o.musloi:.1:f | gira', 'manoi > o.antebrazod:.84 | agarra', 'manod > o.antebrazoi:.84 | agarra'] },
  T: { raiz: { p: [0, .84, .66], r: [30, 180, 0] }, col: [36, 0, 0], cue: [-28, 0, 0], pi: { f: 'suelo', p: [.24, .08, .06], polo: [.3, 0, 1] }, pd: { f: 'suelo', p: [-.24, .08, -.16], polo: [-.3, 0, 1] },
    mi: { f: 'w', p: [-.2, .55, .35], polo: [.9, 0, -.4] }, md: { f: 'w', p: [.2, .55, .35], polo: [-.9, 0, -.4] },
    enl: ['manod > o.piernai:.15 | agarra', 'manoi > o.piernad:.15 | agarra', ...PLANTADOS] },
}, 2.5);

// Half guard: both legs of B lock the right leg of T; underhook of B, crossface of T
posicion('media', {
  B: { raiz: { p: [0, .13, 0], r: [-88, 0, 0], g: -42 }, col: [18, 0, 0], cue: [22, 0, 0],
    pi: { f: 'w', p: [.05, .22, .62], polo: [.9, 0, .5] }, pd: { f: 'w', p: [.2, .12, .55], polo: [-.4, 0, .9] },
    mi: { f: 'o:pecho', p: [-.12, -.02, -.12], polo: [1, .2, .2] }, md: { f: 'o:pecho', p: [.12, -.1, .12], polo: [-.6, -.4, .4] },
    enl: ['piernai:.75:b > o.piernad:.35:b', 'piernad:.9 > piernai:.95 ', 'muslod:.75:in > o.muslod:.7:in', 'manoi > o.pecho:.4:bd | palma', 'manod > o.brazoi:.7 | agarra'] },
  T: { raiz: { p: [.0, .32, .12], r: [66, 180, 0] }, col: [10, 0, 0], cue: [-4, 0, 0],
    pi: { f: 'w', p: [-.42, .06, .68], polo: [.6, 0, 1] }, pd: { f: 'w', p: [.12, .08, .72], polo: [-.1, 0, 1] },
    mi: { f: 'o:cabeza', p: [.05, -.05, -.1], polo: [1, -.3, .1] }, md: { f: 'o:pelvis', p: [.16, .05, 0], polo: [-1, 0, -.2] },
    enl: ['pecho:.4:f > o.pecho:.5:fi', 'antebrazoi:.6 > o.cuello:.5:b', 'manoi > o.hombroi:b | gancho', 'manod > o.pelvis:.8:i | gancho', 'piernad:.02:f > suelo', 'piernai:.02:f > suelo', 'piei:.6:dn > suelo'] },
});

// Butterfly: both insteps hooked under the thighs, underhook on one side and overhook on the other
posicion('mariposa', {
  B: { raiz: { p: [0, .13, .02], r: [-10, 0, 0] }, col: [26, 0, 0], cue: [-4, 0, 0],
    pi: { f: 'w', p: [.13, .16, .46], polo: [1, .4, .3] }, pd: { f: 'w', p: [-.13, .16, .46], polo: [-1, .4, .3] },
    mi: { f: 'o:pecho', p: [-.14, -.08, -.12], polo: [.9, -.5, 0] }, md: { f: 'o:pecho', p: [.25, -.1, 0], polo: [-1, .1, .2] },
    enl: ['piei:.4:up > o.muslod:.7:b,in', 'pied:.4:up > o.musloi:.7:b,in', 'manoi > o.pecho:.3:bd | palma', 'manod > o.brazoi:.75 | agarra', 'cabeza:.6 > o.pecho:.8:fd'] },
  T: { raiz: { p: [0, .47, .76], r: [30, 180, 0] }, col: [14, 0, 0], cue: [-10, 0, 0], ...KNEEL(26, 0),
    mi: { f: 'o:pecho', p: [-.2, .08, .08], polo: [.8, -.4, 0] }, md: { f: 'o:pecho', p: [.12, .1, -.14], polo: [-.9, .2, 0] },
    enl: ['manoi > o.hombrod:f | palma', 'manod > o.pecho:.7:bi | palma', 'piernad:.02:f > suelo', 'piernai:.02:f > suelo'] },
});

// De la Riva: left leg wraps the lead leg from the outside, hand on the ankle, other foot on the hip
posicion('dlr', {
  B: { raiz: { p: [.04, .13, 0], r: [-86, 0, -6], g: 14 }, col: [30, 0, 0], cue: [26, 0, 0],
    pi: { f: 'w', p: [.02, .42, .78], polo: [1, .25, -.1] }, pd: { f: 'o:pelvis', p: [.12, 0, .14], polo: [-.5, 0, .9] },
    mi: { f: 'w', p: [.31, .16, .4], polo: [1, -.2, -.2] }, md: { f: 'w', p: [-.14, .5, .3], polo: [-1, -.3, 0] },
    enl: ['piei:.4:up > o.muslod:.85:in', 'piernai:.8:f > o.muslod:.9:b', 'piernai:.4 > o.muslod:1:out', 'manoi > o.piernad:.88 | agarra', 'pied:.6:dn > o.pelvis:.35:fi | gira', 'manod > o.antebrazoi:.85 | agarra'] },
  T: { raiz: { p: [0, .84, .84], r: [30, 180, 0] }, col: [20, 0, 0], cue: [-25, 0, 0],
    pi: { f: 'suelo', p: [.22, .08, -.28], polo: [.2, 0, 1] }, pd: { f: 'suelo', p: [-.18, .08, .32], polo: [-.1, 0, 1] },
    mi: { f: 'w', p: [-.18, .56, .36], polo: [.9, 0, -.4] }, md: { f: 'w', p: [.2, .52, .4], polo: [-.9, 0, -.4] },
    enl: ['manod > o.piernai:.08 | agarra', 'manoi > o.piernad:.2 | agarra', ...PLANTADOS] },
}, 2.5);

// ---------- Pins ----------
// Side control on the left side of B: right arm under the head (crossface), left arm under the far arm, hands locked, knees tight
posicion('cien', {
  B: { raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [5, 0, 0], cue: [12, -14, 0], ...ACOSTADO,
    mi: { f: 'o:pelvis', p: [.05, .05, .12], polo: [1, -.3, 0] }, md: { f: 'o:cabeza', p: [.1, -.06, .02], polo: [-1, 0, .3] },
    enl: [...PLANTADOS, 'manoi > o.pelvis:.6:fd | palma', 'manod > o.cuello:.5:i | palma'] },
  T: { raiz: { p: [.52, .36, -.27], r: [84, -90, 0] }, col: [6, 0, 0], cue: [-6, 0, 0],
    pi: { f: 'rodilla', ab: 12, pie: 0 }, pd: { f: 'rodilla', ab: 14, pie: 0 },
    mi: { f: 'w', p: [-.26, .1, -.34], polo: [.6, .2, .4] }, md: { f: 'w', p: [-.22, .08, -.5], polo: [-1, 0, .1] },
    enl: ['pecho:.5:f > o.pecho:.6:f', 'antebrazod:.45 > o.cuello:.4:b', 'manod > manoi:.5:dn | agarra', 'antebrazoi:.6 > o.hombrod:b', 'piernai:.02:f > o.pelvis:.4:i', 'piernad:.04:f > o.brazoi:.4', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
});

// Knee on belly: left shin across the stomach, instep on the hip, right foot posted wide near the head
posicion('rodilla', {
  B: { raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [8, 0, 0], cue: [14, 0, 0], ...ACOSTADO,
    mi: { f: 'o:pelvis', p: [0, -.05, .14], polo: [1, -.3, 0] }, md: { f: 'w', p: [-.1, .36, .02], polo: [-1, .1, .2] },
    enl: [...PLANTADOS, 'manoi > o.muslod:.35 | palma', 'manod > o.piernai:.05:f | palma'] },
  T: { raiz: { p: [.33, .55, -.12], r: [30, -112, 0] }, col: [30, 0, 0], cue: [-20, 0, 0],
    pi: { f: 'w', p: [.24, .28, .1], polo: [0, .1, 1] }, pd: { f: 'w', p: [.28, .08, -.72], polo: [-.6, 0, 1] },
    mi: { f: 'w', p: [-.1, .4, .42], polo: [1, 0, 0] }, md: { f: 'o:cabeza', p: [.05, -.05, .02], polo: [-1, 0, -.2] },
    enl: ['piernai:.12:f > o.abdomen:.5:f', 'piernai:.85:f > o.pelvis:.6:i', 'pied:.5:dn > suelo | gira', 'manod > o.cuello:.4:i | puno', 'manoi > o.musloi:.85 | agarra'] },
}, .7);

posicion('montada', {
  B: { raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [8, 0, 0], cue: [18, 0, 0], ...ACOSTADO,
    mi: { f: 'o:pelvis', p: [-.12, 0, .15], polo: [1, -.3, -.3] }, md: { f: 'o:pelvis', p: [.12, 0, .15], polo: [-1, -.3, -.3] },
    enl: [...PLANTADOS, 'manoi > o.pelvis:.6:d | palma', 'manod > o.pelvis:.6:i | palma'] },
  T: { raiz: { p: [0, .32, -.12], r: [26, 180, 0] }, col: [20, 0, 0], cue: [-14, 0, 0], ...KNEEL(28, 14),
    mi: { f: 'w', p: [-.3, .05, -.7], polo: [.7, .2, -.5] }, md: { f: 'o:cabeza', p: [.05, 0, 0], polo: [-.8, 0, -.4] },
    enl: ['musloi:.8:in > o.abdomen:.7:d', 'muslod:.8:in > o.abdomen:.7:i', 'manod > o.cuello:.4:i | puno', 'manoi > suelo | palma', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
});

// North-south: chest on chest, arms under the shoulders holding the hips
posicion('ns', {
  B: { raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [5, 0, 0], cue: [6, 28, 0], ...ACOSTADO,
    mi: { f: 'o:pelvis', p: [.16, .1, .05], polo: [1, .2, .3] }, md: { f: 'o:pelvis', p: [-.16, .1, .05], polo: [-1, .2, .3] },
    enl: [...PLANTADOS, 'manoi > o.abdomen:.4:i | palma', 'manod > o.abdomen:.4:d | palma'] },
  T: { raiz: { p: [0, .42, -1.0], r: [94, 0, 0] }, col: [6, 0, 0], cue: [-6, 26, 0], ...KNEEL(32, 0),
    mi: { f: 'o:pelvis', p: [.21, .12, .02], polo: [1, -.2, -.3] }, md: { f: 'o:pelvis', p: [-.21, .12, .02], polo: [-1, -.2, -.3] },
    enl: ['pecho:.5:f > o.pecho:.3:f', 'manoi > o.pelvis:.9:i | gancho', 'manod > o.pelvis:.9:d | gancho', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
});

// ---------- Back and turtle ----------
// Seat belt: right arm over the shoulder, left arm under the armpit, hands locked on the chest; both hooks in
posicion('espalda', {
  T: { raiz: { p: [0, .13, -.27], r: [-34, 0, 0] }, col: [14, 0, 0], cue: [10, -20, 14],
    pi: { f: 'o:pelvis', p: [.1, -.22, .26], polo: [1, .1, 1] }, pd: { f: 'o:pelvis', p: [-.1, -.22, .26], polo: [-1, .1, 1] },
    mi: { f: 'o:pecho', p: [.0, .0, .15], polo: [1, -.5, .1] }, md: { f: 'o:pecho', p: [-.03, .06, .18], polo: [-.6, .5, .6] },
    enl: ['pecho:.5:f > o.pecho:.55:b', 'manoi > o.pecho:.45:f | palma', 'manod > manoi:.4:up | agarra', 'piernai:.93:b > o.musloi:.45:f,in', 'piernad:.93:b > o.muslod:.45:f,in'] },
  B: { raiz: { p: [0, .13, .02], r: [-34, 0, 0] }, col: [10, 0, 0], cue: [14, 0, -14],
    pi: { f: 'suelo', p: [.2, .06, .7], polo: [.2, .6, .6] }, pd: { f: 'suelo', p: [-.2, .06, .7], polo: [-.2, .6, .6] },
    mi: { f: 'pecho', p: [.0, .1, .2], polo: [.8, -.6, .2] }, md: { f: 'pecho', p: [-.1, .12, .2], polo: [-.8, -.6, .2] },
    enl: ['manoi > o.antebrazod:.8 | agarra', 'manod > o.antebrazod:.4 | agarra', ...PLANTADOS] },
}, 1);

// Turtle: elbows touch the knees and the hands guard the neck; T behind with the seat belt, one knee down and the other foot up
posicion('tortuga', {
  B: { raiz: { p: [0, .38, 0], r: [98, 180, 0] }, col: [34, 0, 0], cue: [26, 0, 0], ...KNEEL(16, 0),
    mi: { f: 'w', p: [-.13, .05, -.72], polo: [.3, -1, .2] }, md: { f: 'w', p: [.13, .05, -.72], polo: [-.3, -1, .2] },
    enl: ['antebrazoi:.08 > suelo', 'antebrazod:.08 > suelo', 'manoi > suelo | palma', 'manod > suelo | palma', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
  T: { raiz: { p: [.1, .57, .3], r: [74, 180, 0] }, col: [26, 0, 0], cue: [-6, -16, 0],
    pi: { f: 'w', p: [-.22, .08, .62], polo: [.5, 0, 1] }, pd: { f: 'w', p: [.42, .08, .5], polo: [-.6, 0, 1] },
    mi: { f: 'o:pecho', p: [.02, 0, .15], polo: [1, -.4, .2] }, md: { f: 'o:pecho', p: [-.02, .08, .16], polo: [-.8, .3, .6] },
    enl: ['pecho:.4:f > o.pecho:.35:b | fuerte', 'manoi > o.pecho:.4:f | palma', 'manod > manoi:.4:up | agarra', 'pied:.8:dn > suelo', 'piei:.8:dn > suelo', 'abdomen:.4:f > o.pelvis:.5:b'] },
}, 1.2);

// Front headlock: chest on the back of the neck, right arm around the head with the hand on the chin, left hand on the elbow
posicion('frente', {
  B: { raiz: { p: [0, .43, .28], r: [92, 180, 0] }, col: [10, 0, 0], cue: [18, 0, 0], ...KNEEL(18, 0),
    mi: { f: 'w', p: [.12, .2, -.45], polo: [1, -.4, .2] }, md: { f: 'w', p: [-.3, .05, -.35], polo: [-1, -.3, .2] },
    enl: ['manoi > o.antebrazod:.7 | agarra', 'manod > suelo | palma', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
  T: { raiz: { p: [.02, .5, -1.0], r: [70, 0, 0] }, col: [16, 0, 0], cue: [-10, 0, 0],
    pi: { f: 'rodilla', ab: 26, pie: 0 }, pd: { f: 'w', p: [-.3, .08, -1.28], polo: [-.5, 0, 1] },
    mi: { f: 'o:pecho', p: [-.24, -.08, .02], polo: [1, -.1, 0] }, md: { f: 'o:cabeza', p: [.02, .06, .13], polo: [-1, -.4, .2] },
    enl: ['pecho:.2:f > o.pecho:1:b', 'manod > o.cabeza:.05:f | gancho', 'manoi > o.brazod:.8 | agarra', 'piernai:.02:f > suelo', 'pied:.6:dn > suelo'] },
});

// ---------- Leg entanglements ----------
// Ashi garami: the right leg of T is trapped. Outside foot on the hip, inside leg hooked under the thigh, ankle under the armpit
posicion('ashi', {
  B: { raiz: { p: [0, .13, 0], r: [-70, 0, 0], g: 12 }, col: [20, 0, 0], cue: [22, 0, 0],
    pi: { f: 'o:pelvis', p: [-.14, 0, .12], polo: [.8, .5, .6] }, pd: { f: 'w', p: [.12, .14, .62], polo: [-.7, .2, .7] },
    mi: { f: 'w', p: [.12, .28, -.14], polo: [1, -.4, 0] }, md: { f: 'w', p: [.05, .3, -.16], polo: [-1, -.4, .1] },
    enl: ['piei:.6:dn > o.pelvis:.4:fd', 'pied:.4:up > o.muslod:.35:b', 'musloi:.85:in > o.muslod:.95:out', 'antebrazoi:.75 > o.piernad:.88:b', 'manod > manoi:.4:up | agarra', 'manoi > pecho:.4:f | palma libre'] },
  T: { raiz: { p: [.04, .13, .78], r: [-22, 180, 0] }, col: [22, 0, 0], cue: [6, 0, 0],
    pi: { f: 'w', p: [-.36, .08, .3], polo: [.2, .8, .6] }, pd: { f: 'w', p: [.2, .3, -.08], polo: [0, .8, .3] },
    mi: { f: 'w', p: [-.3, .05, 1.0], polo: [.5, 0, -.8] }, md: { f: 'w', p: [.2, .35, .6], polo: [-.9, 0, -.2] },
    enl: ['manoi > suelo | palma', 'manod > o.piernai:.85 | agarra', 'piei:.5:dn > suelo | gira'] },
});

// Saddle: the legs of B make a triangle around the right thigh of T, from the inside
posicion('silla', {
  B: { raiz: { p: [.02, .13, .02], r: [-74, 0, 0], g: 24 }, col: [20, 0, 0], cue: [20, 0, 0],
    pi: { f: 'w', p: [-.14, .3, .5], polo: [.8, .5, .5] }, pd: { f: 'w', p: [.2, .16, .5], polo: [-.8, .3, .6] },
    mi: { f: 'w', p: [.12, .28, -.14], polo: [1, -.4, 0] }, md: { f: 'w', p: [.05, .3, -.16], polo: [-1, -.4, .1] },
    enl: ['piernai:.45 > o.muslod:.35:f', 'pied:.4 > piernai:.9 ', 'musloi:.8:in > o.muslod:.7:out', 'muslod:.8:in > o.muslod:.7:in', 'antebrazoi:.75 > o.piernad:.88:b', 'manod > manoi:.4:up | agarra', 'manoi > pecho:.4:f | palma libre'] },
  T: { raiz: { p: [.04, .13, .72], r: [-24, 180, 0] }, col: [24, 0, 0], cue: [8, 0, 0],
    pi: { f: 'w', p: [-.42, .08, .4], polo: [.3, .8, .6] }, pd: { f: 'w', p: [.18, .3, -.1], polo: [0, .8, .3] },
    mi: { f: 'w', p: [-.3, .05, .96], polo: [.5, 0, -.8] }, md: { f: 'w', p: [.12, .4, .5], polo: [-.9, 0, -.2] },
    enl: ['manoi > suelo | palma', 'manod > o.piernai:.3 | agarra', 'piei:.5:dn > suelo | gira'] },
}, .8);

// 50/50: both right legs are trapped, each fighter closes a triangle around the other's thigh
posicion('cincuenta', {
  B: { raiz: { p: [.0, .13, .0], r: [-48, 0, 0], g: 10 }, col: [26, 0, 0], cue: [16, 0, 0],
    pi: { f: 'w', p: [-.05, .32, .56], polo: [.8, .5, .5] }, pd: { f: 'w', p: [-.1, .26, .62], polo: [-.4, .8, .5] },
    mi: { f: 'w', p: [.2, .3, .1], polo: [1, -.4, 0] }, md: { f: 'w', p: [.12, .34, .1], polo: [-1, -.4, .1] },
    enl: ['piernai:.4 > o.muslod:.4:f', 'musloi:.75:in > o.muslod:.75:out', 'muslod:.6:in > o.muslod:.6:in', 'manoi > o.piernad:.85 | agarra', 'manod > o.piernad:.6 | agarra'] },
  T: { raiz: { p: [.0, .13, .7], r: [-40, 180, 0], g: 10 }, col: [28, 0, 0], cue: [14, 0, 0],
    pi: { f: 'w', p: [.05, .32, .14], polo: [.8, .5, .5] }, pd: { f: 'w', p: [.1, .26, .08], polo: [-.4, .8, .5] },
    mi: { f: 'w', p: [-.2, .3, .6], polo: [1, -.4, 0] }, md: { f: 'w', p: [-.12, .34, .6], polo: [-1, -.4, .1] },
    enl: ['piernai:.4 > o.muslod:.4:f', 'musloi:.75:in > o.muslod:.75:out', 'manoi > o.piernad:.85 | agarra', 'manod > o.piernad:.6 | agarra'] },
});

// ================= Submissions: the moment of the tap =================
// ---------- From the closed guard (B attacks) ----------
// Triangle: right shin across the back of the neck, right ankle locked behind the left knee, right arm of T inside
posicion('sub_triangulo', {
  B: { raiz: { p: [0, .2, .1], r: [-88, 0, 0] }, col: [30, 0, 0], cue: [26, 0, 0],
    pi: { f: 'w', p: [.14, .56, .6], polo: [.7, .9, 1.4] }, pd: { f: 'w', p: [.28, .62, .2], polo: [-1, .1, 1] },
    mi: { f: 'o:cabeza', p: [-.06, .1, -.08], polo: [1, -.2, 0] }, md: { f: 'o:cabeza', p: [.06, .1, -.08], polo: [-1, -.2, 0] },
    enl: ['piernad:.55:b > o.cuello:.2:b', 'piernad:.94:f > piernai:.06:b | fuerte', 'muslod:.7:in > o.cuello:.3:i', 'musloi:.8:in > o.hombrod:out', 'piernai:.75:b > o.pecho:.1:b', 'manoi > o.cabeza:.75:b | gancho', 'manod > o.cabeza:.95:b | gancho'] },
  T: { raiz: { p: [0, .46, .64], r: [84, 180, 0] }, col: [14, 0, 0], cue: [10, 0, 0], ...KNEEL(24, 0),
    mi: { f: 'w', p: [-.42, .05, .2], polo: [1, 0, -.3] }, md: { f: 'w', p: [-.1, .4, -.18], polo: [-1, 0, .4] },
    enl: ['manoi > suelo | palma', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
}, .6);
// Armbar from guard: hips under the shoulder, right leg over the head, left leg over the back, elbow on the hips
posicion('sub_armbar_gc', {
  B: { raiz: { p: [.3, .2, .02], r: [-100, -90, 0] }, col: [20, 0, 0], cue: [22, 0, 0],
    pi: { f: 'w', p: [-.2, .72, .24], polo: [.2, .2, 1] }, pd: { f: 'w', p: [-.2, .74, -.08], polo: [-.2, .2, 1] },
    mi: { f: 'w', p: [.66, .42, .06], polo: [1, -.3, 0] }, md: { f: 'w', p: [.58, .42, .0], polo: [-1, -.3, 0] },
    enl: ['piernad:.25:b > o.cuello:.5:b', 'piernai:.25:b > o.pecho:.2:b', 'pelvis:.25:f > o.brazod:.92:b', 'manoi > o.antebrazod:.88 | agarra', 'manod > o.antebrazod:.65 | agarra'] },
  T: { raiz: { p: [-.02, .46, .5], r: [58, 180, 0] }, col: [16, 0, 0], cue: [16, 0, 0], ...KNEEL(24, 0),
    mi: { f: 'w', p: [-.34, .05, -.06], polo: [1, 0, -.3] }, md: { f: 'w', p: [.72, .42, .04], polo: [0, -1, 0] },
    enl: ['manoi > suelo | palma', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
}, .5);
// Kimura from guard: left hand on the right wrist of T, right arm over the shoulder and locked on the own wrist
variante('sub_kimura_gc', 'gc', {
  B: { raiz: { p: [-.04, .13, 0], r: [-62, 0, 18], g: 22 }, col: [38, 0, 0], cue: [16, 0, 0], sin: /^mano/,
    mi: { f: 'o:pelvis', p: [-.16, .12, -.1], polo: [1, -.2, 0] }, md: { f: 'o:pelvis', p: [-.13, .2, -.04], polo: [-.6, .4, .3] },
    mas: ['manoi > o.antebrazod:.88 | agarra', 'manod > antebrazoi:.82 | agarra', 'antebrazod:.15 > o.brazod:.7'] },
  T: { raiz: { p: [0, .46, .4], r: [30, 180, 0] }, col: [16, 0, 0], cue: [8, 0, 0], sin: /^manod/, md: { f: 'pelvis', p: [-.2, .16, -.16], polo: [-1, .2, .1] } },
}, .6);
// Omoplata: B sits beside T, left leg over the right shoulder, that arm bent behind the back, left arm over the waist
posicion('sub_omoplata', {
  B: { raiz: { p: [.4, .13, .3], r: [-16, 168, 0] }, col: [22, 0, 0], cue: [0, 20, 0],
    pi: { f: 'w', p: [.02, .12, -.42], polo: [.5, .6, .6] }, pd: { f: 'w', p: [.34, .12, -.36], polo: [-.6, .7, .5] },
    mi: { f: 'w', p: [-.04, .56, .42], polo: [.6, .4, -.5] }, md: { f: 'w', p: [.3, .42, .2], polo: [-1, -.2, 0] },
    enl: ['musloi:.75:b > o.hombrod:b', 'piernad:.15:b > piernai:.85:f', 'manoi > o.abdomen:.2:b | gancho', 'manod > o.antebrazod:.85 | agarra'] },
  T: { raiz: { p: [-.06, .4, .45], r: [96, 180, 0] }, col: [6, 0, 0], cue: [-6, 20, 0], ...KNEEL(26, 0),
    mi: { f: 'w', p: [-.42, .05, -.32], polo: [1, -.3, -.3] }, md: { f: 'pelvis', p: [-.24, .22, -.1], polo: [-1, .3, 0] },
    enl: ['manoi > suelo | palma', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
}, .8);
// Cross collar choke: each hand deep in the opposite collar, wrists crossed, elbows down
variante('sub_cruzada_gc', 'gc', {
  B: { col: [34, 0, 0], sin: /^mano/, mi: { f: 'o:cabeza', p: [.08, -.02, .02], polo: [1, -.3, -.2] }, md: { f: 'o:cabeza', p: [-.08, -.02, .02], polo: [-1, -.3, -.2] },
    mas: ['manod > o.cuello:0:d | puno', 'manoi > o.cuello:0:i | puno', 'antebrazoi:.7 > antebrazod:.7'] },
  T: { raiz: { p: [0, .45, .34], r: [42, 180, 0] }, col: [24, 0, 0], cue: [12, 0, 0] },
});
// Kimura-free front chokes inside the guard: arm triangle and Ezekiel
variante('sub_kata_gc', 'gc', {
  B: { col: [32, 0, 0], cue: [20, 0, 18], sin: /^mano/, mi: { f: 'o:pecho', p: [-.2, .1, -.1], polo: [1, .2, 0] }, md: { f: 'o:cabeza', p: [-.05, 0, -.1], polo: [-1, -.1, .2] },
    mas: ['antebrazod:.55 > o.cuello:.5:b', 'manod > manoi:dn | agarra', 'manoi > o.hombrod:b | gancho', 'cabeza:.4:i > o.brazod:.6'] },
  T: { raiz: { p: [0, .42, .32], r: [58, 180, 0] }, col: [22, 0, 0], cue: [10, 0, 0], sin: /^mano/, md: { f: 'w', p: [-.14, .24, -.62], polo: [0, .5, 1] }, mi: { f: 'w', p: [-.34, .05, -.1], polo: [1, 0, -.2] }, mas: ['manoi > suelo | palma'] },
});
variante('sub_ezequiel_gc', 'gc', {
  T: { raiz: { p: [0, .42, .3], r: [62, 180, 0] }, col: [20, 0, 0], cue: [-4, 0, 0], sin: /^mano/, mi: { f: 'o:cabeza', p: [.1, .0, -.08], polo: [1, .2, 0] }, md: { f: 'o:cabeza', p: [-.05, 0, .09], polo: [-1, .3, 0] },
    mas: ['antebrazoi:.6 > o.cuello:.5:b', 'manod:.6:b > o.cuello:.4:f | libre puno', 'manoi > antebrazod:.75 | agarra'] },
  B: { sin: /^mano/, mi: { f: 'o:pecho', p: [-.2, .1, .1], polo: [1, -.3, 0] }, md: { f: 'o:pecho', p: [.2, .1, .1], polo: [-1, -.3, 0] }, mas: ['manoi > o.hombrod:f | palma', 'manod > o.hombroi:f | palma'] },
});

// ---------- Pins (T attacks) ----------
// Arm triangle on the left side: left arm around the neck, the left arm of B trapped by the head of T, hands locked
const KATA_T = { cue: [10, 0, -16], sin: /^(mano|antebrazo|brazo|pecho)/, mi: { f: 'o:cabeza', p: [-.1, -.02, -.08], polo: [1, .1, .1] }, md: { f: 'o:pecho', p: [.2, .1, -.06], polo: [-1, .2, 0] },
  mas: ['antebrazoi:.55 > o.cuello:.5:b', 'manoi > manod:dn | agarra', 'manod > o.hombroi:b | gancho', 'cabeza:.4:i > o.brazoi:.6', 'pecho:.6:f > o.pecho:.8:f'] };
const KATA_B = { sin: /^mano/, mi: { f: 'cabeza', p: [-.12, .1, .2], polo: [.4, 1, .4] }, md: { f: 'o:pecho', p: [-.15, 0, -.14], polo: [-1, -.1, 0] }, cue: [6, 0, 0], mas: ['manod > o.pecho:.3:b | palma'] };
variante('sub_kata_cien', 'cien', { T: { ...KATA_T, raiz: { p: [.5, .26, .1], r: [84, -146, 0] }, col: [4, 0, 0], pi: { f: 'suelo', p: [.2, .08, -.78], polo: [.2, 0, 1] }, pd: { f: 'suelo', p: [-.24, .08, -.7], polo: [-.4, 0, 1] }, sin: /./ }, B: KATA_B });
variante('sub_kata_media', 'media', { T: { ...KATA_T, raiz: { p: [.06, .3, .12], r: [74, 180, 0] } }, B: { ...KATA_B, raiz: { p: [0, .13, 0], r: [-90, 0, 0], g: -10 }, } });
variante('sub_kata_mont', 'montada', { T: { ...KATA_T, raiz: { p: [.02, .3, -.06], r: [66, 180, 0] }, col: [12, 0, 0] }, B: KATA_B });
// Figure four on the far (right) arm. Americana: forearm pointing up. Kimura: forearm pointing to the hips
variante('sub_americana_cien', 'cien', {
  T: { sin: /^(mano|antebrazo)/, col: [12, 0, 0], md: { f: 'o:pecho', p: [-.36, .32, 0], polo: [-1, .3, 0] }, mi: { f: 'o:pecho', p: [-.34, .24, -.02], polo: [1, .2, 0] },
    mas: ['manod > o.antebrazod:.88 | agarra', 'manoi > antebrazod:.86 | agarra', 'antebrazoi:.45 > o.brazod:.7:b'] },
  B: { sin: /^manod/, md: { f: 'pecho', p: [-.42, .3, -.06], polo: [-1, -.4, -.3] }, mas: ['antebrazod:.05 > suelo', 'antebrazod:.95 > suelo'] },
});
variante('sub_kimura_cien', 'cien', {
  T: { sin: /^(mano|antebrazo)/, col: [18, 0, 0], mi: { f: 'o:pecho', p: [-.36, -.1, 0], polo: [1, .3, 0] }, md: { f: 'o:pecho', p: [-.34, 0, -.02], polo: [-1, .2, 0] },
    mas: ['manoi > o.antebrazod:.88 | agarra', 'manod > antebrazoi:.86 | agarra', 'antebrazod:.45 > o.brazod:.7:b'] },
  B: { sin: /^manod/, md: { f: 'pecho', p: [-.42, -.12, -.06], polo: [-1, .5, -.3] }, mas: ['antebrazod:.05 > suelo'] },
});
const LLAVE_MONT = (arriba) => ({
  T: { raiz: { p: [0, .33, -.08], r: [46, 180, 0] }, col: [34, 0, 0], cue: [-10, 0, 0], sin: /^mano/, mi: { f: 'o:pecho', p: [-.38, arriba ? .32 : -.06, .02], polo: [1, .3, 0] }, md: { f: 'o:pecho', p: [-.34, arriba ? .24 : .02, 0], polo: [-1, .2, 0] },
    mas: ['manoi > o.antebrazod:.88 | agarra', 'manod > antebrazoi:.86 | agarra', 'antebrazod:.45 > o.brazod:.7:b'] },
  B: { sin: /^manod/, md: { f: 'pecho', p: [-.42, arriba ? .3 : -.1, -.06], polo: [-1, arriba ? -.4 : .5, -.3] }, mas: ['antebrazod:.05 > suelo'] },
});
variante('sub_americana_mont', 'montada', LLAVE_MONT(true));
variante('sub_kimura_mont', 'montada', LLAVE_MONT(false));
variante('sub_cruzada_mont', 'montada', {
  T: { raiz: { p: [0, .33, -.1], r: [44, 180, 0] }, col: [40, 0, 0], cue: [14, 0, 0], sin: /^mano/, mi: { f: 'o:cabeza', p: [.08, -.02, .05], polo: [1, .1, 0] }, md: { f: 'o:cabeza', p: [-.08, -.02, .05], polo: [-1, .1, 0] },
    mas: ['manod > o.cuello:0:d | puno', 'manoi > o.cuello:0:i | puno', 'antebrazoi:.7 > antebrazod:.7'] },
  B: { sin: /^mano/, mi: { f: 'o:pecho', p: [-.2, -.1, .1], polo: [1, -.2, 0] }, md: { f: 'o:pecho', p: [.2, -.1, .1], polo: [-1, -.2, 0] }, mas: ['manoi > o.antebrazod:.4 | agarra', 'manod > o.antebrazoi:.4 | agarra'] },
});
// Ezekiel: left arm behind the neck, right fist across the throat, left hand holds the right sleeve
const EZEQUIEL = { sin: /^(mano|antebrazo)/, mi: { f: 'o:cabeza', p: [.1, 0, -.08], polo: [1, .2, 0] }, md: { f: 'o:cabeza', p: [-.05, 0, .09], polo: [-1, .3, 0] }, mas: ['antebrazoi:.6 > o.cuello:.5:b', 'manod:.6:b > o.cuello:.4:f | libre puno', 'manoi > antebrazod:.75 | agarra'] };
variante('sub_ezequiel_mont', 'montada', { T: { ...EZEQUIEL, raiz: { p: [0, .31, -.08], r: [58, 180, 0] }, col: [26, 0, 0], cue: [-4, 0, 0] } });
variante('sub_ezequiel_cien', 'cien', { T: { ...EZEQUIEL, mi: { f: 'o:cabeza', p: [-.05, 0, .09], polo: [1, .3, 0] }, md: { f: 'o:cabeza', p: [-.1, 0, -.08], polo: [-1, .2, 0] }, mas: ['antebrazod:.6 > o.cuello:.5:b', 'manoi:.6:b > o.cuello:.4:f | libre puno', 'manod > antebrazoi:.75 | agarra'] } });
// Baseball choke: both hands on the collar like holding a bat
variante('sub_beisbol', 'rodilla', { T: { sin: /^mano/, raiz: { p: [.36, .44, -.2], r: [56, -100, 0] }, col: [30, 0, 0], mi: { f: 'o:cabeza', p: [-.07, 0, .05], polo: [1, .2, 0] }, md: { f: 'o:cabeza', p: [.07, 0, -.02], polo: [-1, .2, 0] }, mas: ['manod > o.cuello:.3:bi | puno', 'manoi > o.cuello:.2:fd | puno'] } });
// Armbar on the mat: T perpendicular on the left side, both legs over chest and face, arm straight with the elbow on the hips
posicion('sub_armbar_suelo', {
  B: { raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [4, 0, 0], cue: [4, 0, 0], ...ACOSTADO,
    mi: { f: 'w', p: [.72, .34, -.42], polo: [0, -1, 0] }, md: { f: 'w', p: [.12, .3, -.42], polo: [-1, .2, 0] }, enl: [...PLANTADOS, 'manod > brazoi:.7 | agarra'] },
  T: { raiz: { p: [.34, .12, -.4], r: [-86, -90, 0] }, col: [22, 0, 0], cue: [26, 0, 0],
    pi: { f: 'w', p: [-.3, .16, -.2], polo: [.3, 0, 1] }, pd: { f: 'w', p: [-.3, .16, -.62], polo: [-.3, 0, 1] },
    mi: { f: 'w', p: [.68, .36, -.36], polo: [1, -.3, 0] }, md: { f: 'w', p: [.6, .36, -.46], polo: [-1, -.3, 0] },
    enl: ['piernai:.45:b > o.pecho:.45:f', 'piernad:.4:b > o.cuello:.6:f', 'pelvis:.3:f > o.brazoi:.92:b', 'musloi:.7:in > o.brazoi:.7', 'muslod:.7:in > o.brazoi:.7', 'manoi > o.antebrazoi:.88 | agarra', 'manod > o.antebrazoi:.68 | agarra'] },
}, .5);
variante('sub_triang_mont', 'montada', {
  T: { raiz: { p: [0, .32, -.4], r: [30, 180, 0] }, col: [40, 0, 0], cue: [14, 0, 0], sin: /./, pi: { f: 'w', p: [.2, .12, -.66], polo: [1, .1, .6] }, pd: { f: 'w', p: [.12, .1, -.1], polo: [-1, .1, .8] },
    mi: { f: 'o:cabeza', p: [.08, .1, -.06], polo: [1, .1, 0] }, md: { f: 'o:cabeza', p: [-.08, .1, -.06], polo: [-1, .1, 0] },
    mas: ['piernai:.5:f > o.cuello:.5:b', 'piernai:.94:f > piernad:.06:b | fuerte', 'musloi:.7:in > o.cuello:.4:d', 'muslod:.8:in > o.hombroi:out', 'manoi > o.cabeza:.75:b | gancho', 'manod > o.cabeza:.95:b | gancho'] },
  B: { cue: [34, 0, 0], sin: /^mano/, mi: { f: 'o:abdomen', p: [0, .0, .12], polo: [1, .4, 0] }, md: { f: 'o:pelvis', p: [-.2, 0, .1], polo: [-1, -.2, 0] }, mas: ['manoi > o.abdomen:.3:f | palma', 'manod > o.musloi:.3 | palma'] },
}, .5);
// North-south choke: right arm around the neck, biceps on the throat, hands locked; and the kimura from there
variante('sub_ns', 'ns', { T: { raiz: { p: [.06, .4, -1.06], r: [94, 0, 0] }, col: [0, 0, 0], cue: [14, 24, 0], sin: /^(mano|pecho)/, mi: { f: 'o:cabeza', p: [.14, 0, -.02], polo: [1, .1, 0] }, md: { f: 'o:cabeza', p: [.08, -.02, -.08], polo: [-1, .2, .1] }, mas: ['brazod:.85:f > o.cuello:.4:f', 'antebrazod:.6 > o.cuello:.5:bi', 'manod > manoi:dn | agarra', 'pecho:.7:f > o.pecho:.7:f'] } });
variante('sub_kimura_ns', 'ns', {
  T: { raiz: { p: [.02, .44, -.98], r: [66, 0, 0] }, col: [32, 0, 0], cue: [4, 0, 0], sin: /^(mano|pecho)/, md: { f: 'o:pecho', p: [-.32, 0, .16], polo: [-1, .2, 0] }, mi: { f: 'o:pecho', p: [-.3, .06, .12], polo: [1, .2, 0] }, mas: ['manod > o.antebrazod:.88 | agarra', 'manoi > antebrazod:.86 | agarra', 'antebrazoi:.4 > o.brazod:.7'] },
  B: { sin: /^manod/, md: { f: 'pecho', p: [-.34, 0, .18], polo: [-1, .2, .2] } },
});

// ---------- Back and turtle (T attacks) ----------
// Rear naked choke: elbow under the chin, right hand on the left biceps, left hand behind the head
variante('sub_mataleon', 'espalda', {
  T: { sin: /^mano/, md: { f: 'o:cabeza', p: [.16, .0, -.05], polo: [-.2, -.3, 1] }, mi: { f: 'o:cabeza', p: [0, .12, -.1], polo: [1, .3, .3] }, mas: ['antebrazod:.1:f > o.cuello:.45:f | fuerte', 'manod > brazoi:.78:f | agarra', 'manoi > o.cabeza:.5:b | gancho'] },
  B: { cue: [4, 0, 0], sin: /^mano/, mas: ['manoi > o.antebrazod:.75 | agarra', 'manod > o.antebrazod:.35 | agarra'] },
});
variante('sub_corta', 'espalda', {
  T: { sin: /^mano/, md: { f: 'o:cabeza', p: [.12, .0, .02], polo: [-.4, -.3, 1] }, mi: { f: 'o:cabeza', p: [.16, .0, -.06], polo: [1, -.2, 0] }, mas: ['antebrazod:.6:f > o.cuello:.45:f', 'manod > manoi:dn | agarra', 'manoi > o.hombroi:u | libre'] },
  B: { cue: [4, 0, 0], sin: /^mano/, mas: ['manoi > o.antebrazod:.8 | agarra', 'manod > o.antebrazod:.35 | agarra'] },
});
// Bow and arrow: right hand in the far collar, left hand pulls the leg, bodies like a drawn bow
variante('sub_arco', 'espalda', {
  T: { raiz: { p: [-.16, .13, -.2], r: [-58, 28, 0] }, col: [6, 0, 0], sin: /./, pi: { f: 'w', p: [.2, .3, .26], polo: [.6, .3, .8] }, pd: { f: 'w', p: [-.05, .5, -.25], polo: [-.8, .5, .6] },
    md: { f: 'o:cabeza', p: [.08, -.02, .04], polo: [-.3, -.2, 1] }, mi: { f: 'w', p: [.22, .3, .4], polo: [1, .2, .1] },
    mas: ['manod > o.cuello:.3:fi | puno', 'antebrazod:.5 > o.cuello:.4:f', 'manoi > o.musloi:.9 | agarra', 'piernad:.4:b > o.hombrod:u', 'piernai:.8:b > o.abdomen:.3:f'] },
  B: { raiz: { p: [.02, .14, .0], r: [-62, 0, 0] }, col: [2, 0, 0], sin: /^mano/, mas: ['manoi > o.antebrazod:.8 | agarra', 'manod > o.antebrazod:.4 | agarra'] },
});
// Triangle from the back: the legs close around the neck and the right arm
variante('sub_triang_esp', 'espalda', {
  T: { raiz: { p: [0, .13, -.5], r: [-52, 0, 0] }, col: [30, 0, 0], sin: /./, pi: { f: 'w', p: [-.1, .55, -.05], polo: [1, .4, .5] }, pd: { f: 'w', p: [.1, .4, .0], polo: [-1, .4, .5] },
    mi: { f: 'w', p: [.24, .4, .1], polo: [1, 0, 0] }, md: { f: 'o:cabeza', p: [0, .15, -.05], polo: [-1, 0, 0] },
    mas: ['piernai:.45:b > o.cuello:.4:f', 'piernai:.9:f > piernad:.1:b', 'muslod:.7:in > o.hombrod:out', 'musloi:.6:in > o.cuello:.4:i', 'manoi > o.antebrazoi:.85 | agarra', 'manod > piernai:.85 | agarra'] },
  B: { raiz: { p: [0, .13, .02], r: [-44, 0, 0] }, sin: /^mano/, mi: { f: 'w', p: [.24, .36, .16], polo: [1, -.3, 0] }, md: { f: 'w', p: [-.05, .5, .1], polo: [-1, 0, .3] }, mas: ['manod > o.piernai:.55 | agarra'] },
});
// Clock choke: chest on the shoulder, right hand in the collar, legs walk around the head
variante('sub_reloj', 'tortuga', {
  T: { raiz: { p: [.56, .3, -.1], r: [80, -72, 0] }, col: [6, 0, 0], cue: [0, 0, 0], sin: /./, pi: { f: 'suelo', p: [.26, .07, -.8], polo: [0, 0, 1] }, pd: { f: 'suelo', p: [-.26, .07, -.76], polo: [0, 0, 1] },
    md: { f: 'o:cabeza', p: [-.07, -.02, .06], polo: [-1, -.2, 0] }, mi: { f: 'o:pecho', p: [-.1, -.1, .15], polo: [1, -.2, 0] },
    mas: ['pecho:.6:f > o.pecho:.7:bi', 'manod > o.cuello:.3:fi | puno', 'manoi > o.antebrazod:.8 | agarra', 'piei:.7:dn > suelo', 'pied:.7:dn > suelo'] },
}, .5);
// Crucifix: the legs lock one arm, the arms lock the other one and the neck
posicion('sub_crucifijo', {
  B: { raiz: { p: [0, .13, 0], r: [-60, 0, 0] }, col: [6, 0, 0], cue: [0, 0, 0],
    pi: { f: 'suelo', p: [.2, .06, .7], polo: [.2, .6, .6] }, pd: { f: 'suelo', p: [-.2, .06, .7], polo: [-.2, .6, .6] },
    mi: { f: 'w', p: [.62, .34, -.2], polo: [0, -1, -.2] }, md: { f: 'w', p: [-.5, .3, -.1], polo: [0, -1, -.2] }, enl: PLANTADOS },
  T: { raiz: { p: [.28, .13, -.52], r: [-66, 62, 0] }, col: [16, 0, 0], cue: [10, 0, 0],
    pi: { f: 'w', p: [.72, .22, .1], polo: [.3, .4, 1] }, pd: { f: 'w', p: [.6, .3, -.1], polo: [-.3, .4, 1] },
    mi: { f: 'w', p: [.0, .5, -.2], polo: [1, .2, .2] }, md: { f: 'w', p: [-.3, .4, -.3], polo: [-1, 0, .2] },
    enl: ['musloi:.8:in > o.antebrazoi:.2', 'piernai:.6:b > o.antebrazoi:.8', 'pied:.4 > piernai:.9', 'antebrazoi:.5 > o.cuello:.4:f', 'manod > o.antebrazod:.8 | agarra', 'manoi > manod:.3:up | agarra'] },
}, .4);
variante('sub_kimura_tort', 'tortuga', {
  B: { raiz: { p: [0, .4, 0], r: [80, 180, 0] }, col: [18, 14, 0], sin: /./, mi: { f: 'o:pecho', p: [-.24, -.2, .12], polo: [1, .2, 0] }, md: { f: 'o:pecho', p: [-.18, -.1, .16], polo: [-1, .2, 0] },
    mas: ['manod > o.antebrazoi:.88 | agarra', 'manoi > antebrazod:.86 | agarra', 'piernai:.02:f > suelo', 'piernad:.02:f > suelo'] },
  T: { sin: /^mano/, mi: { f: 'o:pecho', p: [-.2, -.1, .2], polo: [1, .2, 0] }, md: { f: 'o:pecho', p: [.2, -.1, .1], polo: [-1, 0, 0] }, mas: ['manod > o.abdomen:.4:i | gancho'] },
});

// ---------- Front headlock ----------
// Guillotine: closed guard, right forearm under the chin, hands locked, the head under the right armpit
const GUILLOTINA = ['antebrazod:.75 > o.cuello:.45:f | fuerte', 'manoi > manod:dn | agarra', 'brazod:.6 > o.cabeza:.6'];
variante('sub_guillotina_b', 'gc', {
  B: { raiz: { p: [.02, .13, 0], r: [-60, 0, 0], g: -8 }, col: [30, 0, 0], cue: [10, 0, 0], sin: /^mano/, md: { f: 'o:cabeza', p: [.05, -.02, .09], polo: [-1, .3, -.1] }, mi: { f: 'o:cabeza', p: [-.02, -.04, .12], polo: [1, -.3, 0] }, mas: GUILLOTINA },
  T: { raiz: { p: [0, .46, .4], r: [58, 180, 0] }, col: [34, 0, 0], cue: [26, 0, 0], sin: /^mano/, mi: { f: 'o:pelvis', p: [-.15, .05, .05], polo: [1, -.2, 0] }, md: { f: 'o:pelvis', p: [.15, .05, .05], polo: [-1, -.2, 0] }, mas: ['manoi > o.pelvis:.7:d | palma', 'manod > o.abdomen:.4:i | palma'] },
});
{ const g = 'sub_guillotina_b'; POSES.sub_guillotina = { T: POSES[g].B, B: POSES[g].T }; ENLACES.sub_guillotina = { T: ENLACES[g].B, B: ENLACES[g].T }; }
variante('sub_guil_pie', 'pie', {
  A: { raiz: { p: [0, .88, -.34], r: [0, 0, 0] }, col: [-4, 0, 0], cue: [12, 0, 0], sin: /^mano/, md: { f: 'o:cabeza', p: [.05, -.02, .09], polo: [-1, .3, -.1] }, mi: { f: 'o:cabeza', p: [-.02, -.04, .12], polo: [1, -.3, 0] }, mas: GUILLOTINA },
  B: { raiz: { p: [0, .8, .5], r: [58, 180, 0] }, col: [26, 0, 0], cue: [22, 0, 0], sin: /^mano/, mi: { f: 'o:pelvis', p: [-.15, .05, .05], polo: [1, -.2, 0] }, md: { f: 'o:pelvis', p: [.15, .05, .05], polo: [-1, -.2, 0] }, mas: ['manoi > o.pelvis:.6:d | palma', 'manod > o.pelvis:.6:i | palma'] },
});
// Anaconda and D'Arce: right arm in a loop around neck and arm, right hand locked on the left biceps
variante('sub_anaconda', 'frente', {
  T: { raiz: { p: [.3, .34, -.98], r: [78, -22, 0] }, col: [22, 0, 0], cue: [10, 0, 0], sin: /^(mano|pie|pecho)/, pd: { f: 'rodilla', ab: 26, pie: 0 }, md: { f: 'o:pecho', p: [-.12, .06, .14], polo: [-1, -.3, .2] }, mi: { f: 'o:pecho', p: [-.1, -.05, -.12], polo: [1, .2, 0] },
    mas: ['antebrazod:.4 > o.cuello:.4:f', 'manod > brazoi:.75 | agarra', 'manoi > o.pecho:.4:b | palma'] },
  B: { sin: /^mano/, mi: { f: 'w', p: [.3, .05, -.3], polo: [1, -.3, .2] }, mas: ['manoi > suelo | palma', 'manod > suelo | palma'] },
});
const DARCE = { sin: /^(mano|antebrazo)/, md: { f: 'o:cabeza', p: [.1, 0, .05], polo: [-1, -.2, .3] }, mi: { f: 'o:pecho', p: [0, .1, -.14], polo: [1, .2, 0] }, mas: ['antebrazod:.6 > o.cuello:.4:f', 'brazod:.9 > o.brazoi:.3', 'manod > brazoi:.75 | agarra', 'manoi > o.pecho:.7:b | palma'] };
variante('sub_darce_media', 'media', { T: { ...DARCE, raiz: { p: [.02, .32, .1], r: [76, 180, 0] }, col: [20, 0, 0], cue: [10, 0, 0] }, B: { raiz: { p: [0, .15, 0], r: [-88, 0, 0], g: -66 }, sin: /^mano/, mi: { f: 'w', p: [-.3, .3, -.4], polo: [.4, 1, .2] }, md: { f: 'w', p: [-.3, .1, -.2], polo: [-1, 0, 0] } } });
variante('sub_darce', 'sub_anaconda', { T: { sin: /^(mano|antebrazo)/, md: { f: 'o:cabeza', p: [.1, 0, .06], polo: [-1, -.4, .2] }, mas: ['antebrazod:.65 > o.cuello:.4:f', 'antebrazod:.1 > o.brazoi:.2', 'manod > brazoi:.75 | agarra', 'manoi > o.pecho:.5:b | palma'] } });

// ---------- Leg locks (B attacks the right leg of T) ----------
const sinPie = /^(antebrazoi|manoi|manod)/;
const TALON = ['antebrazoi:.88:f > o.pied:0:b | fuerte', 'manod > manoi:dn | agarra', 'manoi > pecho:.6:f | libre', 'pecho:.9:fd > o.pied:.85'];
const RECTO = ['antebrazoi:.8:f > o.piernad:.86:b | fuerte', 'manod > manoi:dn | agarra', 'manoi > pecho:.6:f | libre'];
const RODILLA = ['pelvis:.6:f > o.piernad:.02:f | fuerte', 'manoi > o.piernad:.9 | agarra', 'manod > o.piernad:.75 | agarra', 'cabeza:.3:i > o.pied:.3'];
const PIE_ACA = { mi: { f: 'w', p: [.1, .34, -.24], polo: [1, -.4, 0] }, md: { f: 'w', p: [.04, .34, -.22], polo: [-1, -.4, .1] } };
const DOLOR = { cue: [-16, 0, 0] };
for (const [base, suf] of [['ashi', ''], ['silla', '_silla'], ['cincuenta', '_50']]) variante('sub_talon' + suf, base, { B: { ...PIE_ACA, sin: sinPie, mas: TALON, col: [12, 22, 0] }, T: DOLOR });
variante('sub_recto', 'ashi', { B: { ...PIE_ACA, sin: sinPie, mas: RECTO, col: [-8, 0, 0], cue: [-6, 0, 0], raiz: { p: [0, .13, 0], r: [-84, 0, 0], g: 24 } }, T: DOLOR });
variante('sub_toe', 'ashi', { B: { sin: sinPie, mi: { f: 'w', p: [.14, .34, -.1], polo: [1, -.2, 0] }, md: { f: 'w', p: [.1, .42, -.2], polo: [-1, -.2, .2] }, mas: ['manod > o.pied:.8 | agarra', 'manoi > antebrazod:.86 | agarra', 'antebrazoi:.5 > o.piernad:.85:b'], col: [34, 0, 0] }, T: DOLOR });
for (const [base, suf] of [['ashi', ''], ['silla', '_silla']]) variante('sub_kneebar' + suf, base, {
  B: { raiz: { p: [.0, .16, .16], r: [-84, 0, 0], g: 30 }, col: [-10, 0, 0], cue: [6, 0, 0], sin: suf ? sinPie : /./, mi: { f: 'w', p: [.12, .4, -.2], polo: [1, -.3, 0] }, md: { f: 'w', p: [.06, .4, -.1], polo: [-1, -.3, 0] },
    pi: { f: 'w', p: [-.02, .34, .66], polo: [.9, .3, .3] }, pd: { f: 'w', p: [.14, .16, .66], polo: [-.9, .3, .3] }, mas: [...RODILLA, 'piernai:.9 > piernad:.9'] },
  T: { ...DOLOR, pd: { f: 'w', p: [.1, .42, -.3], polo: [0, .8, .3] } } }, .5);
// The trapped fighter answers with a straight ankle lock on the left foot of the attacker
variante('sub_recto_t', 'ashi', {
  T: { raiz: { p: [.04, .13, .82], r: [-56, 180, 0], g: 14 }, col: [6, 0, 0], cue: [4, 0, 0], sin: /^mano/, md: { f: 'w', p: [.2, .34, .8], polo: [-1, -.4, 0] }, mi: { f: 'w', p: [.1, .34, .8], polo: [1, -.4, 0] }, mas: ['antebrazod:.8:f > o.piernai:.86:b | fuerte', 'manoi > manod:dn | agarra', 'manod > pecho:.6:f | libre'] },
  B: { cue: [-10, 0, 0], sin: /^(piei|mano|antebrazo|musloi)/, pi: { f: 'w', p: [.2, .32, .82], polo: [.6, .6, .5] }, mi: { f: 'w', p: [.35, .05, -.3], polo: [1, 0, -.4] }, mas: ['manoi > suelo | palma', 'manod > o.piernad:.7 | agarra'] },
});

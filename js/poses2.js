// Poses of the positions and submissions added in tecnicas2.js (same format as poses.js).
Object.assign(POSES, {
  // Standing, T has both hands locked around the waist of B, head on the chest
  clinch: {
    T: {
      raiz: { p: [.03, .8, -.2], r: [16, 0, 0] }, col: [8, 0, 0], cue: [-5, 35, 0],
      pi: { f: 'suelo', p: [.2, .08, .14] }, pd: { f: 'suelo', p: [-.17, .08, -.24] },
      mi: { f: 'o:pelvis', p: [-.05, .13, -.16], polo: [1, -.2, -.2] }, md: { f: 'o:pelvis', p: [.05, .12, -.17], polo: [-1, -.2, -.2] },
    },
    B: {
      raiz: { p: [0, .84, .2], r: [4, 180, 0] }, col: [-4, 0, 0], cue: [5, 0, 0],
      pi: { f: 'suelo', p: [.17, .08, .02] }, pd: { f: 'suelo', p: [-.19, .08, -.2] },
      mi: { f: 'o:pecho', p: [-.18, .05, -.15], polo: [1, .1, .2] }, md: { f: 'o:pecho', p: [.2, .08, -.12], polo: [-1, .1, .2] },
    },
  },
  // B sits up with both feet hooked inside the thighs of T, who kneels
  mariposa: {
    B: {
      raiz: { p: [0, .12, .02], r: [-14, 0, 0] }, col: [24, 0, 0], cue: [0, 0, 0],
      pi: { f: 'w', p: [.11, .12, .5], polo: [1, .5, .3] }, pd: { f: 'w', p: [-.11, .12, .5], polo: [-1, .5, .3] },
      mi: { f: 'o:pecho', p: [-.2, -.12, -.02], polo: [.8, -.5, 0] }, md: { f: 'o:cabeza', p: [.06, -.08, -.1], polo: [-.8, -.3, 0] },
    },
    T: {
      raiz: { p: [0, .47, .74], r: [26, 180, 0] }, col: [14, 0, 0], cue: [-12, 0, 0],
      pi: { f: 'rodilla', ab: 28, pie: 0 }, pd: { f: 'rodilla', ab: 28, pie: 0 },
      mi: { f: 'o:pecho', p: [-.2, .03, .08], polo: [.8, -.4, 0] }, md: { f: 'o:pecho', p: [.2, .03, .08], polo: [-.8, -.4, 0] },
    },
  },
  // B on the back; left leg hooks the front (right) leg of T from the outside, left hand on that ankle, right foot on the hip
  dlr: {
    B: {
      raiz: { p: [.02, .12, 0], r: [-86, 0, -8] }, col: [30, 0, 0], cue: [25, 0, 0],
      pi: { f: 'w', p: [.12, .4, .74], polo: [1, .3, .3] }, pd: { f: 'o:pelvis', p: [.12, 0, .14], polo: [-.5, 0, .9] },
      mi: { f: 'w', p: [.31, .16, .42], polo: [1, 0, -.2] }, md: { f: 'o:pecho', p: [.2, -.3, .3] },
    },
    T: {
      raiz: { p: [0, .8, .84], r: [26, 180, 0] }, col: [20, 0, 0], cue: [-25, 0, 0],
      pi: { f: 'suelo', p: [.2, .08, -.24] }, pd: { f: 'suelo', p: [-.2, .08, .3] },
      mi: { f: 'w', p: [-.18, .56, .36] }, md: { f: 'w', p: [.14, .52, .42] },
    },
  },
  // Chest on chest, heads in opposite directions
  ns: {
    B: {
      ...ESPALDA_SUELO(0, [5, 0, 0]),
      mi: { f: 'o:pecho', p: [-.2, -.16, .06], polo: [1, 0, .3] }, md: { f: 'o:pecho', p: [.2, -.16, .06], polo: [-1, 0, .3] },
    },
    T: {
      raiz: { p: [0, .45, -.98], r: [86, 0, 0] }, col: [6, 0, 0], cue: [-8, 0, 0],
      pi: { f: 'rodilla', ab: 34, pie: 0 }, pd: { f: 'rodilla', ab: 34, pie: 0 },
      mi: { f: 'o:pelvis', p: [.21, .12, .02], polo: [1, 0, -.3] }, md: { f: 'o:pelvis', p: [-.21, .12, .02], polo: [-1, 0, -.3] },
    },
  },
  // Leg triangle around the right thigh of T, from the inside
  silla: derivar('ashi', {
    B: {
      raiz: { p: [-.04, .12, -.08], r: [-86, 0, -14] }, col: [18, 0, 0],
      pi: { f: 'w', p: [-.1, .3, .3], polo: [.7, .5, .6] }, pd: { f: 'w', p: [.16, .12, .4], polo: [-.8, .3, .6] },
    },
    T: { raiz: { p: [.02, .12, .46], r: [-22, 180, 0] }, pd: { f: 'w', p: [.1, .26, -.36], polo: [0, .8, .3] } },
  }),
  // Both have the same entanglement
  cincuenta: derivar('ashi', {
    B: {
      raiz: { p: [-.04, .12, -.12], r: [-72, 0, -8] }, col: [22, 0, 0],
      pi: { f: 'w', p: [-.06, .3, .3], polo: [.7, .5, .6] }, pd: { f: 'w', p: [.2, .12, .36], polo: [-.8, .3, .6] },
    },
    T: {
      raiz: { p: [.04, .13, .5], r: [-10, 180, 0] }, col: [18, 0, 0],
      pi: { f: 'w', p: [-.26, .12, .02], polo: [-.6, .7, .2] }, pd: { f: 'w', p: [.12, .28, -.28], polo: [0, .8, .3] },
      mi: { f: 'pecho', p: [.12, -.1, .26] }, md: { f: 'pecho', p: [-.12, -.1, .26] },
    },
  }),
});

const cambiar = p => ({ T: POSES[p].B, B: POSES[p].T });       // same submission done by the other role
Object.assign(POSES, {
  sub_guillotina_b: cambiar('sub_guillotina'),
  sub_kata_mont: POSES.sub_kata_cien,
  sub_kata_gc: derivar('gc', {
    B: { col: [30, 0, 0], cue: [22, 12, 0], mi: { f: 'o:cabeza', p: [-.05, -.1, -.1], polo: [1, 0, 0] }, md: { f: 'o:pecho', p: [.12, .12, -.13], polo: [-1, 0, 0] } },
    T: { raiz: { p: [0, .43, .36], r: [52, 180, 0] }, col: [18, 0, 0], cue: [10, 0, 0], md: { f: 'w', p: [-.16, .22, -.62], polo: [0, .2, 1] }, mi: { f: 'w', p: [-.3, .05, -.1], polo: [-1, 0, 0] } },
  }),
  sub_ezequiel_gc: derivar('gc', {
    T: { raiz: { p: [0, .43, .34], r: [56, 180, 0] }, col: [16, 0, 0], cue: [0, 0, 0], mi: { f: 'o:cabeza', p: [.1, -.04, -.08], polo: [1, 0, 0] }, md: { f: 'o:cabeza', p: [-.05, -.13, .07], polo: [-1, 0, 0] } },
    B: { mi: { f: 'o:cabeza', p: [-.13, -.16, .06] }, md: { f: 'o:cabeza', p: [.13, -.16, .06] } },
  }),
  sub_triang_mont: derivar('montada', {
    T: { raiz: { p: [0, .37, -.36], r: [38, 180, 0] }, col: [30, 0, 0], cue: [10, 0, 0], mi: { f: 'o:cabeza', p: [.08, .1, -.06] }, md: { f: 'o:cabeza', p: [-.08, .1, -.06] } },
    B: { mi: { f: 'o:pelvis', p: [-.16, .02, -.1], polo: [1, .4, 0] }, md: { f: 'pecho', p: [-.24, .02, .1] } },
  }),
  sub_ns: derivar('ns', {
    T: { raiz: { p: [.05, .42, -1.02], r: [88, 0, 0] }, col: [0, 0, 0], cue: [18, 0, 0], mi: { f: 'o:cabeza', p: [.1, -.14, .02], polo: [1, 0, 0] }, md: { f: 'o:cabeza', p: [-.02, -.14, -.05], polo: [-1, 0, 0] } },
  }),
  sub_kimura_ns: derivar('ns', {
    T: { raiz: { p: [.06, .46, -.92], r: [52, 0, 0] }, col: [30, 0, 0], cue: [10, 0, 0], mi: { f: 'o:pecho', p: [.27, .06, .2], polo: [1, .2, 0] }, md: { f: 'o:pecho', p: [.2, -.02, .24], polo: [-1, .2, 0] } },
    B: { mi: { f: 'pecho', p: [.26, .1, .22], polo: [1, .2, 0] } },
  }),
  sub_talon_silla: derivar('silla', {
    B: { col: [6, 24, 0], mi: { f: 'w', p: [.13, .27, -.33] }, md: { f: 'w', p: [.06, .31, -.38] } },
    T: { col: [15, 0, 0], cue: [-25, 0, 0] },
  }),
  sub_kneebar_silla: derivar('silla', {
    B: { col: [-14, 0, 0], cue: [-8, 0, 0], mi: { f: 'w', p: [.06, .33, -.48] }, md: { f: 'w', p: [0, .35, -.53] } },
    T: { pd: { f: 'w', p: [.03, .34, -.48], polo: [0, .8, .3] }, col: [24, 0, 0] },
  }),
  sub_talon_50: derivar('cincuenta', {
    B: { raiz: { p: [-.04, .12, -.12], r: [-84, 0, -10] }, col: [8, 20, 0], mi: { f: 'w', p: [.15, .29, -.25] }, md: { f: 'w', p: [.08, .33, -.3] } },
    T: { col: [15, 0, 0], cue: [-25, 0, 0] },
  }),
  // The trapped fighter answers on the near (left) foot of the attacker
  sub_recto_t: derivar('ashi', {
    T: { raiz: { p: [0, .12, .46], r: [-48, 180, 0] }, col: [0, 0, 0], cue: [-5, 0, 0], mi: { f: 'w', p: [.2, .3, .52] }, md: { f: 'w', p: [.3, .33, .55] } },
    B: { pi: { f: 'w', p: [.25, .3, .5], polo: [.4, .4, .8] }, col: [28, 0, 0] },
  }),
  sub_kimura_tort: derivar('tortuga', {
    B: { raiz: { p: [0, .38, 0], r: [90, 180, 14] }, col: [20, 14, 0], mi: { f: 'o:pecho', p: [-.24, -.2, .12], polo: [1, 0, 0] }, md: { f: 'o:pecho', p: [-.18, -.1, .16], polo: [-1, 0, 0] } },
  }),
});

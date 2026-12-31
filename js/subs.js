// Poses finales de cada sumisión (el momento en que se aplica la llave).
// Usan los mismos roles que la posición de la que salen (T = arriba, B = abajo).

Object.assign(POSES, {
  // ---- Desde la guardia cerrada (ataca B) ----
  sub_triangulo: derivar('gc', {
    B: {
      raiz: { p: [0, .19, 0], r: [-78, 0, 0] }, col: [30, 0, 0], cue: [30, 0, 0],
      // Figure four: right shin across the back of the neck, its ankle in the crook of the left knee
      pi: { f: 'w', p: [.2, .4, .58], polo: [.4, -.2, 1] }, pd: { f: 'w', p: [.22, .62, .22], polo: [-.7, .2, 1] },
      mi: { f: 'o:cabeza', p: [-.06, .1, -.08] }, md: { f: 'o:cabeza', p: [.06, .1, -.08] },
    },
    T: {
      raiz: { p: [0, .44, .58], r: [74, 180, 0] }, col: [22, 0, 0], cue: [20, 0, 0],
      pi: { f: 'rodilla', ab: 22, pie: 0 }, pd: { f: 'rodilla', ab: 22, pie: 0 },
      mi: { f: 'w', p: [-.34, .05, .1], polo: [1, 0, -.3] }, md: { f: 'w', p: [-.08, .3, -.3], polo: [-.6, 0, .6] },
    },
  }),
  sub_armbar_gc: derivar('gc', {
    // Hips under the shoulder, body perpendicular, legs over the neck and the back, arm straight along the chest
    B: {
      raiz: { p: [.36, .24, .07], r: [-104, -90, 0] }, col: [24, 0, 0], cue: [20, 0, 0],
      pi: { f: 'w', p: [-.12, .74, .26], polo: [.2, .2, 1] }, pd: { f: 'w', p: [-.12, .8, -.04], polo: [-.2, .2, 1] },
      mi: { f: 'w', p: [.69, .38, .1] }, md: { f: 'w', p: [.64, .4, .03] },
    },
    T: {
      raiz: { p: [0, .46, .5], r: [60, 180, 0] }, col: [14, 0, 0], cue: [15, 0, 0],
      pi: { f: 'rodilla', ab: 22, pie: 0 }, pd: { f: 'rodilla', ab: 22, pie: 0 },
      mi: { f: 'w', p: [-.3, .05, -.1], polo: [1, 0, -.3] }, md: { f: 'w', p: [.78, .38, .06], polo: [0, -1, 0] },
    },
  }),
  sub_kimura_gc: derivar('gc', {
    B: {
      raiz: { p: [0, .12, 0], r: [-75, 0, 15] }, col: [35, 0, 0], cue: [20, 0, 0],
      mi: { f: 'o:pelvis', p: [-.16, .12, -.1] }, md: { f: 'o:pelvis', p: [-.13, .2, -.04], polo: [-.6, .2, .3] },
    },
    T: {
      raiz: { p: [0, .46, .42], r: [22, 180, -12] }, col: [10, 0, 0], cue: [10, 0, 0],
      md: { f: 'pelvis', p: [-.18, .1, -.15], polo: [-.6, .3, .6] },
    },
  }),
  sub_omoplata: derivar('gc', {
    B: {
      raiz: { p: [0, .12, 0], r: [-80, 0, 50] }, col: [25, 0, 0], cue: [25, 0, 0],
      pi: { f: 'o:pecho', p: [.26, .14, -.12], polo: [.3, 0, 1] }, pd: { f: 'o:pecho', p: [.22, -.12, -.16], polo: [-.4, 0, 1] },
      mi: { f: 'o:pelvis', p: [0, .1, -.13] },
    },
    T: {
      raiz: { p: [.08, .4, .66], r: [80, 180, 0] }, col: [18, 0, 0], cue: [10, 0, 0],
      pi: { f: 'rodilla', ab: 30, pie: 0 }, pd: { f: 'rodilla', ab: 30, pie: 0 },
      md: { f: 'o:pelvis', p: [-.16, -.1, .13] }, mi: { f: 'suelo', p: [.2, .05, .35], polo: [.6, -.3, -.7] },
    },
  }),

  // ---- Media guardia y side control (ataca T) ----
  sub_kata_media: derivar('media', {
    T: { mi: { f: 'o:cabeza', p: [-.13, -.05, -.03] }, md: { f: 'o:cabeza', p: [0, -.06, -.12] }, cue: [20, 0, 0] },
    B: { md: { f: 'pecho', p: [.1, .3, .12], polo: [-.5, .5, .3] } },
  }),
  sub_kata_cien: derivar('cien', {
    T: { mi: { f: 'o:cabeza', p: [.13, -.05, -.02] }, md: { f: 'o:cabeza', p: [-.08, -.04, -.11] }, cue: [20, 0, 0] },
    B: { mi: { f: 'pecho', p: [-.05, .3, .14], polo: [.5, .5, .3] } },
  }),
  sub_americana_cien: derivar('cien', {
    T: { mi: { f: 'o:pecho', p: [.3, .25, 0] }, md: { f: 'o:pecho', p: [.26, .12, .06] } },
    B: { mi: { f: 'pecho', p: [.32, .25, -.06], polo: [1, -.2, 0] } },
  }),
  sub_kimura_cien: derivar('cien', {
    T: { mi: { f: 'o:pecho', p: [-.2, -.08, .02] }, md: { f: 'o:pecho', p: [-.14, .02, .06] }, col: [25, 0, 0] },
    B: { md: { f: 'pecho', p: [-.2, -.12, -.12], polo: [-1, .3, .3] } },
  }),

  // ---- Montada (ataca T) ----
  sub_americana_mont: derivar('montada', {
    T: { raiz: { p: [0, .38, -.1], r: [48, 180, 0] }, col: [38, 0, 0], cue: [-20, 0, 0], mi: { f: 'o:pecho', p: [.3, .26, 0] }, md: { f: 'o:pecho', p: [.25, .12, .06] } },
    B: { mi: { f: 'pecho', p: [.32, .25, -.06], polo: [1, -.2, 0] } },
  }),
  sub_armbar_suelo: {
    B: {
      ...POSES.montada.B,
      mi: { f: 'w', p: [.2, .56, -.38], polo: [1, 0, 0] }, md: { f: 'pecho', p: [-.05, .1, .16] },
    },
    T: {
      raiz: { p: [.34, .11, -.4], r: [-90, -90, 0] }, col: [38, 0, 0], cue: [30, 0, 0],
      pi: { f: 'w', p: [-.28, .1, -.18], polo: [0, 0, 1] }, pd: { f: 'w', p: [-.3, .12, -.78], polo: [0, 0, 1] },
      mi: { f: 'w', p: [.23, .47, -.34] }, md: { f: 'w', p: [.2, .4, -.42] },
    },
  },

  // ---- Espalda (ataca T) ----
  sub_mataleon: derivar('espalda', {
    T: {
      raiz: { p: [0, .12, -.3], r: [-38, 0, 0] },
      md: { f: 'o:cabeza', p: [.06, -.15, .08], polo: [0, -.3, 1] }, mi: { f: 'o:cabeza', p: [.08, .02, -.1], polo: [.8, .4, 0] },
    },
    B: { cue: [-10, 0, 0], mi: { f: 'pecho', p: [.02, .3, .15] }, md: { f: 'pecho', p: [-.04, .28, .15] } },
  }),

  // ---- Tortuga (ataca T) ----

  // ---- Control frontal (ataca T) ----
  sub_guillotina: {
    T: {
      raiz: { p: [0, .11, -.35], r: [-62, 0, 0] }, col: [30, 0, 0], cue: [15, 0, 0],
      pi: { f: 'o:pelvis', p: [.06, .05, -.2], polo: [.7, 0, .7] }, pd: { f: 'o:pelvis', p: [-.06, .08, -.2], polo: [-.7, 0, .7] },
      md: { f: 'o:cabeza', p: [0, -.12, .08], polo: [-.3, -.3, 1] }, mi: { f: 'o:cabeza', p: [.09, -.12, .02] },
    },
    B: {
      raiz: { p: [0, .5, .22], r: [60, 180, 0] }, col: [35, 0, 0], cue: [30, 0, 0],
      pi: { f: 'rodilla', ab: 20, pie: 0 }, pd: { f: 'rodilla', ab: 20, pie: 0 },
      mi: { f: 'o:pelvis', p: [-.15, 0, .15] }, md: { f: 'o:pelvis', p: [.15, 0, .15] },
    },
  },
  sub_anaconda: derivar('frente', {
    T: {
      raiz: { p: [.42, .4, -.85], r: [68, -28, 0] }, col: [26, 0, 0], cue: [0, 0, 0],
      md: { f: 'o:cabeza', p: [-.05, -.12, .05] }, mi: { f: 'o:pecho', p: [-.15, .1, .1] },
    },
  }),

  // ---- Ashi garami (ataca B) ----
  sub_talon: derivar('ashi', {
    B: { col: [5, 25, 0], mi: { f: 'w', p: [.12, .26, -.37] }, md: { f: 'w', p: [.07, .3, -.42] } },
    T: { col: [15, 0, 0], cue: [-25, 0, 0] },
  }),
  sub_recto: derivar('ashi', {
    B: { col: [-12, 0, 0], cue: [-10, 0, 0], mi: { f: 'w', p: [.12, .24, -.36] }, md: { f: 'w', p: [.08, .28, -.4] } },
    T: { col: [25, 0, 0] },
  }),
  sub_kneebar: derivar('ashi', {
    B: {
      col: [-20, 0, 0], cue: [-10, 0, 0],
      pi: { f: 'w', p: [.18, .2, .22], polo: [.6, 0, .8] }, pd: { f: 'w', p: [-.1, .2, .22], polo: [-.6, 0, .8] },
      mi: { f: 'w', p: [.03, .32, -.55] }, md: { f: 'w', p: [-.02, .34, -.6] },
    },
    T: { pd: { f: 'w', p: [0, .35, -.62], polo: [0, .8, .3] }, col: [25, 0, 0] },
  }),
});

// ---- Cuadros intermedios (keyframes) de algunas técnicas ----
// En las posiciones neutras, A es el que ataca.
Object.assign(POSES, {
  // Doble / simple: cambio de nivel, rodilla al piso y abrazar los muslos
  k_tiro: {
    A: {
      raiz: { p: [0, .55, -.2], r: [45, 0, 0] }, col: [20, 0, 0], cue: [-35, 0, 0],
      pi: { f: 'suelo', p: [.18, .06, .3], polo: [0, 0, 1] }, pd: { f: 'suelo', p: [-.18, .05, -.45], polo: [0, -.6, 1] },
      mi: { f: 'o:pelvis', p: [-.14, -.3, -.08] }, md: { f: 'o:pelvis', p: [.14, -.3, -.08] },
    },
    B: {
      raiz: { p: [0, .88, .25], r: [-8, 180, 0] }, col: [-5, 0, 0], cue: [10, 0, 0],
      pi: { f: 'suelo', p: [.17, .08, 0] }, pd: { f: 'suelo', p: [-.17, .08, -.1] },
      mi: { f: 'o:pecho', p: [-.1, .1, -.15] }, md: { f: 'o:pecho', p: [.1, .1, -.15] },
    },
  },
  // The two double legs of the map: head down beside the hip, and arms crossed (each hand on the opposite leg)
  k_tiro_bajo: {
    A: {
      raiz: { p: [.1, .47, -.24], r: [66, 0, 0] }, col: [22, 0, 0], cue: [-4, 0, 0],
      pi: { f: 'suelo', p: [.2, .06, .24], polo: [0, 0, 1] }, pd: { f: 'suelo', p: [-.12, .05, -.55], polo: [0, -.6, 1] },
      mi: { f: 'o:pelvis', p: [-.14, -.42, -.1] }, md: { f: 'o:pelvis', p: [.14, -.42, -.1] },
    },
    B: {
      raiz: { p: [0, .86, .27], r: [4, 180, 0] }, col: [14, 0, 0], cue: [10, 0, 0],
      pi: { f: 'suelo', p: [.17, .08, 0] }, pd: { f: 'suelo', p: [-.17, .08, -.1] },
      mi: { f: 'o:pecho', p: [-.1, .1, -.15] }, md: { f: 'o:pecho', p: [.1, .1, -.15] },
    },
  },
  k_tiro_cruz: {
    A: {
      raiz: { p: [0, .54, -.22], r: [46, 0, 0] }, col: [22, 0, 0], cue: [-30, 0, 0],
      pi: { f: 'suelo', p: [.18, .06, .28], polo: [0, 0, 1] }, pd: { f: 'suelo', p: [-.18, .05, -.47], polo: [0, -.6, 1] },
      mi: { f: 'o:pelvis', p: [.1, -.34, .08] }, md: { f: 'o:pelvis', p: [-.1, -.3, .1] },
    },
    B: {
      raiz: { p: [0, .88, .27], r: [-6, 180, 0] }, col: [0, 0, 0], cue: [10, 0, 0],
      pi: { f: 'suelo', p: [.12, .08, 0] }, pd: { f: 'suelo', p: [-.12, .08, -.06] },
      mi: { f: 'o:pecho', p: [-.1, .1, -.15] }, md: { f: 'o:pecho', p: [.1, .1, -.15] },
    },
  },
  // O-soto-gari: pecho contra pecho y la pierna derecha barre la pierna del rival
  k_osoto: {
    A: {
      raiz: { p: [.12, .88, -.12], r: [12, 0, 0] }, col: [15, 0, 0], cue: [-10, 0, 0],
      pi: { f: 'suelo', p: [.15, .08, .05] }, pd: { f: 'o:pelvis', p: [-.12, -.4, -.2], polo: [0, 0, 1] },
      mi: { f: 'o:pecho', p: [-.2, 0, .1] }, md: { f: 'o:cabeza', p: [0, -.15, .06] },
    },
    B: {
      raiz: { p: [0, .84, .3], r: [-25, 180, 0] }, col: [-10, 0, 0], cue: [15, 0, 0],
      pi: { f: 'suelo', p: [.17, .08, .1] }, pd: { f: 'suelo', p: [-.15, .28, .2] },
      mi: { f: 'pecho', p: [.35, .1, .05] }, md: { f: 'o:pecho', p: [.1, .1, .1] },
    },
  },
  // Toreando: de pie al costado, empujando las rodillas del rival hacia un lado
  k_toreando: {
    B: {
      raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [15, -15, 0], cue: [20, 0, 0],
      pi: { f: 'pelvis', p: [-.12, -.55, .12], polo: [-1, 0, .5] }, pd: { f: 'pelvis', p: [-.32, -.5, .1], polo: [-1, 0, .5] },
      mi: { f: 'o:pecho', p: [0, -.2, .25] }, md: { f: 'pecho', p: [-.2, -.1, .15] },
    },
    T: {
      raiz: { p: [.4, .82, .55], r: [30, -130, 0] }, col: [20, 0, 0], cue: [-20, 0, 0],
      pi: { f: 'suelo', p: [.2, .08, .1] }, pd: { f: 'suelo', p: [-.2, .08, -.2] },
      mi: { f: 'o:pelvis', p: [-.2, -.3, .35] }, md: { f: 'o:pelvis', p: [-.06, -.33, .38] },
    },
  },
});

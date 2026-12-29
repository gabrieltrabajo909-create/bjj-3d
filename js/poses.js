// Poses de cada posición y de cada sumisión. Ver la explicación del formato en cuerpo.js.
// Medidas en metros para un cuerpo de 1,75 m (la altura de la raíz se escala con cada luchador).

const PIE_A = {
  raiz: { p: [0, .86, -.42], r: [12, 0, 0] }, col: [12, 0, 0], cue: [-18, 0, 0],
  pi: { f: 'suelo', p: [.17, .08, .08] }, pd: { f: 'suelo', p: [-.17, .08, -.22] },
  mi: { f: 'o:pecho', p: [-.2, -.08, .1] }, md: { f: 'o:cabeza', p: [.02, -.08, -.08], polo: [-.5, -.4, -.3] },
};

const ESPALDA_SUELO = (z = 0, col = [8, 0, 0]) => ({
  raiz: { p: [0, .11, z], r: [-90, 0, 0] }, col, cue: [15, 0, 0],
  pi: { f: 'pelvis', p: [.16, -.6, -.06], polo: [.25, 0, 1] }, pd: { f: 'pelvis', p: [-.16, -.62, -.06], polo: [-.25, 0, 1] },
});

const POSES = {
  pie: {
    A: PIE_A,
    B: { ...PIE_A, raiz: { p: [0, .86, .42], r: [12, 180, 0] } },
  },

  gc: {
    B: {
      raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [22, 0, 0], cue: [25, 0, 0],
      pi: { f: 'o:pelvis', p: [-.06, -.02, -.16], polo: [.7, 0, .7] }, pd: { f: 'o:pelvis', p: [.06, .02, -.18], polo: [-.7, 0, .7] },
      mi: { f: 'o:pecho', p: [-.07, .1, .13] }, md: { f: 'o:pelvis', p: [.16, .1, .15] },
    },
    T: {
      raiz: { p: [0, .5, .42], r: [8, 180, 0] }, col: [6, 0, 0], cue: [-8, 0, 0],
      pi: { f: 'suelo', p: [.15, .05, -.42], polo: [0, -.5, 1] }, pd: { f: 'suelo', p: [-.15, .05, -.42], polo: [0, -.5, 1] },
      mi: { f: 'o:pelvis', p: [-.11, .14, .13] }, md: { f: 'o:pelvis', p: [.11, .14, .13] },
    },
  },

  ga: {
    B: {
      raiz: { p: [0, .11, 0], r: [-90, 0, 0] }, col: [30, 0, 0], cue: [25, 0, 0],
      pi: { f: 'o:pelvis', p: [-.14, 0, .13], polo: [.5, 0, .9] }, pd: { f: 'o:pelvis', p: [.14, 0, .13], polo: [-.5, 0, .9] },
      mi: { f: 'o:pecho', p: [-.2, -.3, .3] }, md: { f: 'o:pecho', p: [.2, -.3, .3] },
    },
    T: {
      raiz: { p: [0, .82, .78], r: [28, 180, 0] }, col: [20, 0, 0], cue: [-25, 0, 0],
      pi: { f: 'suelo', p: [.2, .08, .05] }, pd: { f: 'suelo', p: [-.2, .08, -.2] },
      mi: { f: 'pelvis', p: [.18, .15, .32] }, md: { f: 'pelvis', p: [-.18, .15, .32] },
    },
  },

  media: {
    B: {
      raiz: { p: [0, .12, 0], r: [-90, 0, 12] }, col: [15, 0, 0], cue: [20, 0, 0],
      pi: { f: 'w', p: [.22, .1, .55], polo: [.5, 0, .8] }, pd: { f: 'w', p: [.02, .2, .62], polo: [-.3, 0, .8] },
      mi: { f: 'o:pecho', p: [-.15, -.05, -.12] }, md: { f: 'o:pecho', p: [.1, .1, .1] },
    },
    T: {
      raiz: { p: [.1, .38, -.02], r: [76, 180, 0] }, col: [5, 0, 0], cue: [0, 0, 0],
      pi: { f: 'w', p: [-.45, .06, .45], polo: [.5, 0, 1] }, pd: { f: 'w', p: [.12, .1, .62], polo: [-.2, 0, 1] },
      mi: { f: 'w', p: [-.3, .03, -.05] }, md: { f: 'o:cabeza', p: [-.12, -.05, -.06] },
    },
  },

  cien: {
    B: {
      ...ESPALDA_SUELO(0, [5, 0, 0]),
      mi: { f: 'o:pelvis', p: [0, .05, .12] }, md: { f: 'o:pecho', p: [-.05, .12, .1] },
    },
    T: {
      raiz: { p: [.46, .3, -.28], r: [80, -90, 0] }, col: [10, 0, 0], cue: [0, 0, 0],
      pi: { f: 'suelo', p: [.3, .05, -.15], polo: [.3, -.6, 1] }, pd: { f: 'suelo', p: [-.3, .05, -.15], polo: [-.3, -.6, 1] },
      mi: { f: 'o:pelvis', p: [.18, 0, .05] }, md: { f: 'o:cabeza', p: [-.12, -.02, -.05] },
    },
  },

  rodilla: {
    B: {
      ...ESPALDA_SUELO(0, [10, 0, 0]),
      mi: { f: 'o:pelvis', p: [0, -.1, .2] }, md: { f: 'o:pelvis', p: [-.1, -.15, .2] },
    },
    T: {
      raiz: { p: [.32, .6, -.1], r: [15, -90, 0] }, col: [15, 0, 0], cue: [-10, 0, 0],
      pi: { f: 'suelo', p: [.45, .07, -.25] }, pd: { f: 'w', p: [.42, .1, -.02], polo: [0, .3, 1] },
      mi: { f: 'o:pelvis', p: [.12, -.1, .1] }, md: { f: 'o:pecho', p: [.05, .1, .12] },
    },
  },

  montada: {
    B: {
      ...ESPALDA_SUELO(0, [8, 0, 0]),
      mi: { f: 'o:pecho', p: [-.12, -.1, .13] }, md: { f: 'o:pecho', p: [.12, -.1, .13] },
    },
    T: {
      raiz: { p: [0, .38, -.12], r: [10, 180, 0] }, col: [5, 0, 0], cue: [-10, 0, 0],
      pi: { f: 'suelo', p: [.28, .05, -.4], polo: [.6, -.3, .7] }, pd: { f: 'suelo', p: [-.28, .05, -.4], polo: [-.6, -.3, .7] },
      mi: { f: 'o:pecho', p: [-.1, .05, .14] }, md: { f: 'o:pecho', p: [.1, .05, .14] },
    },
  },

  espalda: {
    T: {
      raiz: { p: [0, .12, -.3], r: [-30, 0, 0] }, col: [10, 0, 0], cue: [0, 0, 0],
      pi: { f: 'o:pelvis', p: [.1, -.08, .3], polo: [.9, 0, .4] }, pd: { f: 'o:pelvis', p: [-.1, -.08, .3], polo: [-.9, 0, .4] },
      mi: { f: 'o:pecho', p: [.03, .02, .14], polo: [.5, -.6, .2] }, md: { f: 'o:pecho', p: [-.03, -.03, .14], polo: [-.3, .8, .3] },
    },
    B: {
      raiz: { p: [0, .14, -.02], r: [-35, 0, 0] }, col: [5, 0, 0], cue: [10, 0, 0],
      pi: { f: 'suelo', p: [.2, .06, .75], polo: [.2, .6, .6] }, pd: { f: 'suelo', p: [-.2, .06, .75], polo: [-.2, .6, .6] },
      mi: { f: 'pecho', p: [.06, .05, .2] }, md: { f: 'pecho', p: [-.06, .08, .2] },
    },
  },

  tortuga: {
    B: {
      raiz: { p: [0, .42, 0], r: [95, 180, 0] }, col: [20, 0, 0], cue: [30, 0, 0],
      pi: { f: 'suelo', p: [.12, .06, -.3], polo: [0, -.6, .8] }, pd: { f: 'suelo', p: [-.12, .06, -.3], polo: [0, -.6, .8] },
      mi: { f: 'suelo', p: [.15, .05, .35], polo: [.6, -.2, -.8] }, md: { f: 'suelo', p: [-.15, .05, .35], polo: [-.6, -.2, -.8] },
    },
    T: {
      raiz: { p: [0, .5, .42], r: [55, 180, 0] }, col: [10, 0, 0], cue: [0, 0, 0],
      pi: { f: 'suelo', p: [.15, .05, -.35], polo: [0, -.5, 1] }, pd: { f: 'suelo', p: [-.15, .05, -.35], polo: [0, -.5, 1] },
      mi: { f: 'o:pecho', p: [.15, 0, .08] }, md: { f: 'o:pecho', p: [-.15, 0, .08] },
    },
  },

  frente: {
    B: {
      raiz: { p: [0, .45, .25], r: [80, 180, 0] }, col: [15, 0, 0], cue: [20, 0, 0],
      pi: { f: 'suelo', p: [.12, .06, -.3], polo: [0, -.6, .8] }, pd: { f: 'suelo', p: [-.12, .06, -.3], polo: [0, -.6, .8] },
      mi: { f: 'o:pelvis', p: [.15, -.25, .1] }, md: { f: 'o:pelvis', p: [-.15, -.25, .1] },
    },
    T: {
      raiz: { p: [0, .75, -.5], r: [50, 0, 0] }, col: [25, 0, 0], cue: [-30, 0, 0],
      pi: { f: 'suelo', p: [.25, .06, -.35] }, pd: { f: 'suelo', p: [-.25, .06, -.45] },
      mi: { f: 'o:pecho', p: [.12, .1, -.13] }, md: { f: 'o:cabeza', p: [.04, -.1, .08] },
    },
  },

  ashi: {
    B: {
      raiz: { p: [0, .11, -.05], r: [-90, 0, 0] }, col: [15, 0, 0], cue: [25, 0, 0],
      pi: { f: 'w', p: [.28, .25, .42], polo: [.6, 0, .8] }, pd: { f: 'w', p: [-.05, .15, .35], polo: [-.5, 0, .8] },
      mi: { f: 'pecho', p: [.08, .05, .18] }, md: { f: 'pecho', p: [-.02, .1, .2] },
    },
    T: {
      raiz: { p: [0, .12, .4], r: [-25, 180, 0] }, col: [10, 0, 0], cue: [0, 0, 0],
      pi: { f: 'w', p: [-.25, .06, .25], polo: [-.2, .6, .6] }, pd: { f: 'w', p: [.12, .25, -.4], polo: [0, .8, .3] },
      mi: { f: 'suelo', p: [.25, .05, -.2], polo: [.5, 0, -.8] }, md: { f: 'suelo', p: [-.25, .05, -.2], polo: [-.5, 0, -.8] },
    },
  },
};

// Crea una pose a partir de otra cambiando solo algunas partes.
function derivar(base, cambios) {
  const b = POSES[base], o = {};
  for (const rol in b) o[rol] = { ...b[rol], ...(cambios[rol] || {}) };
  return o;
}

// The "video" of a technique: a second pair of fighters does the whole movement with real physics, the result is recorded, and it plays in a loop
// with pause, slow motion, a bar to go back and forth, and a camera that turns with the finger.
class Video {
  constructor(fotos) {
    this.f = fotos; this.vel = .5; this.az = 0;
  }
  // c: canvas · partes: [{ plan: est => { en(k), destino }, dur, extra, tec, exacto }] · inicio: starting state · quien: who does it
  abrir(c, inicio, partes, quien) {
    this.cerrar(); this.f.preparar();
    const L = this.f.l;
    if (!this.sim || this.firma !== this.f.firma) { if (this.sim) this.sim.liberar(); this.sim = new Simulador(L); this.firma = this.f.firma; } else this.sim.construir(L);
    Object.assign(this, { c, ctx: c.getContext('2d'), cuadros: [], corte: false, t: 0, pausa: false, quien, listo: false, partes: [...partes], est: inicio, paso_: null, az: 0, espera: 0, freno: 0, pasoAnt: 0 });
    this.enSim = 0; this.empezar({ plan: e => ({ en: () => e, destino: e }), dur: .4, extra: 0, quieto: true });
    this.marcas = this.marcas || new Marcas(this.f.esc);
    c.onpointerdown = e => { this.arr = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (this.arr == null) return; this.az -= (e.clientX - this.arr) * .012; this.arr = e.clientX; }; c.onpointerup = c.onpointercancel = () => { this.arr = null; };
  }
  cerrar() { if (this.c) { this.c = null; this.marcas.poner([], this.f.cam, 300); } }
  get abierto() { return !!this.c; }
  empezar(p) { this.p = p; this.plan = p.plan(this.est); this.k0 = this.enSim; this.tp = 0; }
  // Simulates a little more of the movement (as much as fits in `ms`)
  grabar(ms) {
    const fin = performance.now() + ms, L = this.f.l, S = this.sim, dt = 1 / 50;
    while (!this.listo && performance.now() < fin) {
      const p = this.p, k = Math.min(1, this.tp / p.dur), est = this.plan.en(k), e = est.map(copiarEst), J = resolverContactos(e, L);
      L.forEach((l, i) => l.aplicar(e[i], J[i]));
      S.ponerEnlaces(est.flatMap((x, i) => (x.enl || []).map(y => ({ i, e: y.e, w: y.w }))));
      S.llega = !p.quieto && k > .85 && !!p.exacto; const refs = L.map((l, i) => S.referencia(l, est[i])); S.paso(refs, dt, this.control(p.tec, this.quien, k));
      this.cuadros.push({ q: Float64Array.from(S.d.qpos), enl: S.enl, k: this.cuadros.length });
      this.tp += dt;
      if (this.tp >= p.dur + p.extra) {
        if (p.exacto && !this.corte && S.lejos(refs) > 1) { this.corte = true; S.construir(L); S.colocar(refs); p.extra += .6; continue; }   // still tangled: the picture cuts to the position
        this.est = this.plan.destino; const s = this.partes.shift(); if (s) this.empezar(s); else { this.listo = true; this.encuadrar(); } }
    }
  }
  mostrar(n) { const S = this.sim, c = this.cuadros[n]; S.d.qpos.set(c.q); MJ.mj_kinematics(S.m, S.d); S.enl = c.enl; S.dedosYa = true; S.dibujar(); }
  // Angle that shows the end well, far enough to see the whole movement
  encuadrar() {
    const N = this.cuadros.length, ps = []; this.centros = [];
    for (let j = 0; j <= 20; j++) {
      this.mostrar(Math.min(N - 1, Math.round(j * (N - 1) / 20)));
      const l = this.f.l.flatMap(L => ['Head', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'LeftLeg', 'RightLeg'].map(b => L.B[b].getWorldPosition(new THREE.Vector3())).concat(L.B.Head.localToWorld(new THREE.Vector3(0, .2 / L.B.Head.getWorldScale(new THREE.Vector3()).y, 0))));
      this.centros.push(new THREE.Box3().setFromPoints(l).getCenter(new THREE.Vector3())); ps.push(l);
    }
    // one angle that shows the start, the middle and above all the end
    const sumas = {}; let v; for (const [x, w] of [[0, .5], [.3, .8], [.5, 1], [.7, 1], [1, 2]]) { this.mostrar(Math.round(x * (N - 1))); v = mejorVista(this.f.l, null, [.4, .62], sumas, w); }
    if (this.deLado) {   // a throw is seen from the side: across the line that joins the two fighters at the start
      this.mostrar(0); const [p, q] = this.f.l.map(L => L.B.Hips.getWorldPosition(new THREE.Vector3())), az = Math.atan2(q.x - p.x, q.z - p.z); let m = -1e9;
      for (const c in sumas) { const [el, k] = c.split('/').map(Number), z = k * Math.PI / 8; if (el < .5 && Math.abs(Math.cos(z - az)) < .3 && sumas[c] > m) { m = sumas[c]; v = { az: z, el }; } }
      this.mostrar(N - 1);
    }
    if (this.aLosPies) {   // a lock on the feet is seen from the side of the feet
      this.mostrar(N - 1); const o = this.f.l[1 - this.quien], P = b => o.B[b].getWorldPosition(new THREE.Vector3()), d = P('LeftFoot').add(P('RightFoot')).multiplyScalar(.5).sub(P('Spine2')); d.y = 0; d.normalize(); let m = -1e9;
      for (const c in sumas) { const [el, k] = c.split('/').map(Number), z = k * Math.PI / 8, x = sumas[c] / 5 + 6 * Math.min(.8, d.x * Math.sin(z) + d.z * Math.cos(z)); if (x > m) { m = x; v = { az: z, el }; } }
    }
    this.az0 = v.az; this.el = v.el;
    // distance at every moment, smoothed so that the camera never jumps
    // as close as possible with both bodies inside the picture (30 degrees of view)
    const el = this.el, az = this.az0, V = (x, y, z) => new THREE.Vector3(x, y, z), hacia = V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)), lado = V(Math.cos(az), 0, -Math.sin(az)), alto = V(-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)), tg = Math.tan(Math.PI / 12), asp = this.c.width / this.c.height;
    const d = ps.map((l, j) => Math.max(1.9, Math.min(6, Math.max(...l.map(p => { const q = p.clone().sub(this.centros[j]); return q.dot(hacia) + (Math.max(Math.abs(q.dot(alto)), Math.abs(q.dot(lado)) / asp) + .15) / tg; }))))), an = d.map((_, j) => Math.max(...d.slice(Math.max(0, j - 2), j + 3)));
    this.Ds = an.map((_, j) => { const w = an.slice(Math.max(0, j - 1), j + 2); return w.reduce((a, b) => a + b) / w.length; });
  }
  // Which step of the explanation is on screen (cortes: moments 0..1 where each step starts)
  pasoEn(x) { const c = this.cortes || [0]; let n = 0; while (n + 1 < c.length && x >= c[n + 1]) n++; return n; }
  ir(x) { this.t = x * (this.cuadros.length - 1) / 50; this.pausa = true; }
  get avance() { return this.listo ? Math.min(1, this.t * 50 / (this.cuadros.length - 1)) : 0; }
  // Called once per frame, before the main drawing
  cuadro(dt) {
    if (!this.c) return;
    if (!this.c.isConnected) return this.cerrar();
    if (!this.listo) { this.grabar(14); if (!this.listo) return; }
    const N = this.cuadros.length, dur = (N - 1) / 50, pa = this.pasoEn(this.avance);
    // a short stop when each step ends, so that the eye can see it
    if (pa > this.pasoAnt && !this.pausa) this.freno = .7; this.pasoAnt = pa;
    if (!this.pausa && this.freno > 0) this.freno -= dt;
    else if (!this.pausa) { this.t += dt * this.vel; if (this.t > dur) { this.t = dur; this.espera += dt; if (this.espera > 1.8) { this.t = 0; this.espera = 0; } } else this.espera = 0; }
    const n = Math.min(N - 1, Math.round(this.t * 50)); this.mostrar(n);
    const x = Math.min(19.999, n / (N - 1) * 20), a = x | 0, D = this.Ds[a] + (this.Ds[a + 1] - this.Ds[a]) * (x - a), m = this.centros[a].clone().lerp(this.centros[a + 1], x - a), F = this.f, cam = F.cam, az = this.az0 + this.az;
    const W = this.c.width, H = this.c.height; cam.aspect = W / H; cam.updateProjectionMatrix();
    cam.position.set(m.x + D * Math.cos(this.el) * Math.sin(az), m.y + D * Math.sin(this.el), m.z + D * Math.cos(this.el) * Math.cos(az)); cam.lookAt(m); cam.updateMatrixWorld(true);
    // the same numbers as in the list of grips, once the movement ends
    const ps = []; if (n >= N - 2 && this.contactos) this.contactos.forEach((c, k) => { const y = this.sim.enl.find(y => y.i === c.i && y.e === c.e); if (!y) return; const { pa, pb } = this.sim.extremos(y); if (pa.distanceTo(pb) < .13) ps.push({ p: pa.lerp(pb, .5), n: k + 1, color: F.pj[c.i].color }); });
    this.marcas.poner(ps, cam, H * .62);
    this.ctx.drawImage(F.tomar(W, H), 0, 0);
    this.marcas.poner([], cam, H);
  }
}

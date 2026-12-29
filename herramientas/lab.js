// Pose laboratory (development only): solves a position with MuJoCo so that every contact in ENLACES is met, and takes pictures.
(() => {
  LAB.sim.fijo = true;
  const { luch, sim, estPose, camara, renderer, escena } = LAB;
  luch.forEach((L, i) => L.configurar({ altura: 175, peso: 78, fuerza: 5, color: i ? '#2a9d3f' : '#d62828' }));
  const limbos = [0, 1].map(i => () => ['manoi', 'manod', 'piei', 'pied'].flatMap(p => sim.geoms[i][p]));
  const choque = (i, geos, si) => { const X = i ? 12 : 10; for (const g of geos) { const a = sim.m.geom_contype, b = sim.m.geom_conaffinity; if (si) { a[g] |= X; b[g] |= X; } else { a[g] &= ~X; b[g] &= ~X; } } };
  function leer(i) {   // current simulated body as a reference
    const f = sim.F[i], q = sim.d.qpos, a = {}, Q = {}, X = {}; for (const n in f.q) a[n] = q[f.q[n]];
    for (const p in f.cuerpo) { const m = sim.marcoSim(f.cuerpo[p]); Q[p] = m.q; X[p] = m.p; } return { a, Q, X };
  }
  LAB.resolver = (clave, op = {}) => {
    const pose = POSES[clave], roles = pose.A ? ['A', 'B'] : ['T', 'B'];
    sim.construir(luch);
    const est = estPose(clave, 0), enl = roles.flatMap((r, i) => enlacesDe(clave, r).map(e => ({ i, e, w: 1 })));
    let refs;
    // Put hands and feet at their contacts before starting, so arms and legs begin on the right side of the bodies
    for (let k = 0; k < 6; k++) {
      luch.forEach((L, i) => L.aplicar(est[i])); refs = luch.map(L => sim.referencia(L)); sim.colocar(refs); sim.ponerEnlaces(enl);
      for (const x of sim.enl) { const m = /^(mano|pie|pierna)([id])$/.exec(x.a.cuerpo); if (!m || (m[1] === 'pierna' && (x.e.A.t < .85 || x.e.suelo))) continue; const { pa, pb, nb } = sim.extremos(x), o = est[x.i].obj[m[1][0] + m[2]]; o.addScaledVector(pb.clone().sub(pa), .8); }
    }
    luch.forEach((L, i) => L.aplicar(est[i])); refs = luch.map(L => sim.referencia(L)); sim.colocar(refs);
    if (op.semilla) { sim.dibujar(); return ''; }
    const suelta = [0, 1].map(i => new Set(enl.filter(x => x.i === i).map(x => /^(mano|antebrazo|codo|brazo|pie|pierna|muslo)([id])$/.exec(x.e.A.parte)).filter(Boolean).map(m => (/mano|brazo|codo/.test(m[1]) ? 'm' : 'p') + m[2])));
    const deLado = n => { const m = /^(hombro|codo|giro|muneca|desvio|cadera|rodilla|tobillo)([id])/.exec(n); return m ? (/cadera|rodilla|tobillo/.test(m[1]) ? 'p' : 'm') + m[2] : null; };
    const correr = (seg, S, G, cede, todo) => {
      sim.suave = S; sim.fuerzaEnl = G;
      for (let t = 0; t < seg; t += .005) {
        refs.forEach((r, i) => {
          const f = sim.F[i], q = sim.d.qpos;
          for (const n in f.act) { const l = deLado(n); if (todo || (l && suelta[i].has(l))) r.a[n] += (q[f.q[n]] - r.a[n]) * cede; sim.d.ctrl[f.act[n]] = r.a[n]; }
          if (todo) { const c = leer(i); for (const p of ['pelvis', 'pecho', 'manoi', 'manod', 'piei', 'pied', 'piernai', 'piernad']) r.X[p].lerp(c.X[p], cede); for (const p of ['pelvis', 'pecho']) r.Q[p].slerp(c.Q[p], cede); }
          else for (const p of ['piernai', 'piernad', 'manoi', 'manod', 'piei', 'pied']) if (suelta[i].has((p[0] === 'm' ? 'm' : 'p') + p.slice(-1))) r.X[p].copy(sim.posicion(i, p));
        });
        sim.empujar(refs, [1, 1]); sim.enlazar([1, 1]);
        for (let k = 0; k < sim.d.qvel.length; k++) sim.d.qvel[k] *= .97;
        MJ.mj_step(sim.m, sim.d);
      }
    };
    [0, 1].forEach(i => choque(i, limbos[i](), false));
    correr(.8, 1, 1, .1);
    [0, 1].forEach(i => choque(i, limbos[i](), true));
    const F = ENLACES[clave].S ?? .25;
    correr(1, Math.max(.6, F), 3, .1); correr(1.6, F, 4, .03, true); correr(.6, Math.max(.6, F), 1.5, .02, true);
    sim.dedosYa = true; sim.dibujar();
    LAB.ultimo = { clave, roles, v: [0, 1].map(i => { const f = sim.F[i], q = sim.d.qpos, k = f.raiz; return [q[k], q[k + 1], q[k + 2], q[k + 4], q[k + 5], q[k + 6], q[k + 3]].map(x => +x.toFixed(4)).concat(ARTICULACIONES.map(n => Math.round(q[f.q[n]] * 1000))); }) };
    const c = sim.d.contact; let pen = 0, quien = ''; for (let i = 0; i < sim.d.ncon; i++) { const k = c.get(i); if (k.dist < pen) { pen = k.dist; quien = MJ.mj_id2name(sim.m, 5, k.geom1 ?? k.geom[0]) + '/' + MJ.mj_id2name(sim.m, 5, k.geom2 ?? k.geom[1]); } k.delete(); } c.delete();
    const er = sim.errores(), malos = er.filter(x => x.d > 3 || x.giro > 50).map(x => `${roles[x.i]} ${x.txt} ${x.d.toFixed(0)}cm ${x.giro.toFixed(0)}°`);
    LAB.nota = er.reduce((s, x) => s + Math.max(0, Math.min(30, x.d) - 2) * (/fuerte/.test(x.txt) ? 1.5 : 1) + Math.max(0, x.giro - 40) / 12, 0) + Math.max(0, -pen * 100 - .3) * 20;
    return `${clave}: enlaces ${er.length} malos ${malos.length} pen ${(-pen * 100).toFixed(1)} ${quien}` + malos.map(m => '\n     ' + m).join('');
  };
  // Tries many small changes of the starting shape and keeps the one that closes the contacts best
  LAB.buscar = (clave, seg, sem) => {
    let x = sem || 7; const az = () => { x = (x * 16807) % 2147483647; return x / 2147483647 * 2 - 1; };
    const copia = o => JSON.parse(JSON.stringify(o)); let base = copia(POSES[clave]), mejor = 1e9, n = 0, primera; const t0 = performance.now();
    while (performance.now() - t0 < seg * 1000) {
      const p = copia(base), k = n % 3 === 0 ? 1.6 : .7;
      if (n) for (const r in p) {
        const R = p[r].raiz; R.p = R.p.map((v, i) => v + az() * (i === 1 ? .04 : .06) * k); R.r = R.r.map(v => v + az() * 8 * k); if (R.g != null || az() > .6) R.g = (R.g || 0) + az() * 10 * k;
        p[r].col = (p[r].col || [0, 0, 0]).map(v => v + az() * 7 * k);
        for (const l of ['mi', 'md', 'pi', 'pd']) { const o = p[r][l]; if (!o || !o.p) continue; o.p = o.p.map(v => v + az() * .08 * k); if (o.polo) o.polo = o.polo.map(v => v + az() * .4 * k); }
      }
      POSES[clave] = p; let nota = 1e9; try { LAB.resolver(clave); nota = LAB.nota; } catch (e) {} n++;
      if (primera == null) primera = nota;
      if (nota < mejor) { mejor = nota; base = p; }
      if (mejor < 1) break;
    }
    POSES[clave] = base; return `nota ${primera.toFixed(0)} -> ${mejor.toFixed(0)} (${n}) ` + LAB.resolver(clave);
  };
  LAB.guardar = () => { const { clave, roles, v } = LAB.ultimo; return `  ${clave}: { ${roles.map((r, i) => `${r}: [${v[i].join(',')}]`).join(', ')} },`; };
  // One picture from an angle around the pair (degrees), height angle and distance
  LAB.foto = (az, el, dist, W, H) => {
    renderer.setPixelRatio(1); renderer.setSize(W, H); camara.clearViewOffset(); camara.aspect = W / H; camara.fov = 32; camara.updateProjectionMatrix();
    const c = V3(); for (const L of luch) for (const h of ['Hips', 'Spine2', 'LeftFoot', 'RightFoot', 'Head']) c.add(L.B[h].getWorldPosition(V3())); c.multiplyScalar(.1);
    camara.position.set(c.x + dist * Math.sin(az * DEG) * Math.cos(el * DEG), c.y + dist * Math.sin(el * DEG), c.z + dist * Math.cos(az * DEG) * Math.cos(el * DEG)); camara.lookAt(c);
    renderer.render(escena, camara); return renderer.domElement.toDataURL('image/jpeg', .85);
  };
})();

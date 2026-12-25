// The hero's scene: a corridor with five doors. Applications come in on the left. The first two doors check
// the paper, the AI in the middle reads it, and what it asks for (small cubes) has to pass the last two to
// reach the tools on the right. Red is an order from an attacker. Every paper and cube is one run of the
// real pipeline with the doors as they stand. Click a door to shut or open it.
export default function corridor(s) {
  const { THREE, live, night, lite, root, tick, label, plain, at, mesh, tilt, pick, ease, BAD, GOOD } = s, phone = innerWidth < 760;
  tilt(phone ? 0.46 : 0.42);
  const col = (n, d) => new THREE.Color(night ? n : d), glow = col('#4fe3c1', '#0c8577'), steel = col('#3a7a6e', '#9db8b2'), floor = col('#0b1614', '#dfe7e3'), white = col('#eafcf7', '#ffffff'), red = BAD.clone(), ok = GOOD.clone(), violet = col('#b79cff', '#6d55c4');
  const solid = (c, e = night ? 0.28 : 0.06) => ({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.55, metalness: 0.1 }), glass = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const X = { strip: -5.1, guard: -2.9, isolation: 0, allowlist: 2.9, output: 5.1 }, NAME = ['1 hidden text', '2 checker', '3 reader', '4 actions', '5 mail'], A = -1.05, B = 1.05, TOOLS = 7;
  // the corridor runs away from the viewer, so every door shows its face
  const hall = new THREE.Group();
  hall.rotation.y = phone ? 0.78 : 0.66;
  root.add(hall);
  const ground = plain(at(mesh(new THREE.BoxGeometry(16.4, 0.12, 3), floor, { color: floor, roughness: 0.9 }), 0, -0.06, 0)), room = plain(at(mesh(new THREE.BoxGeometry(11.4, 2.3, 2), floor), 0.4, 1.1, 0));
  ground.userData.loose = true; room.material.visible = false;
  hall.add(ground, room);
  for (const z of [-1.42, 1.42]) { const edge = plain(at(mesh(new THREE.BoxGeometry(16.4, 0.03, 0.05), glow, solid(glow, night ? 0.8 : 0.2)), 0, 0.02, z)); edge.userData.loose = true; hall.add(edge); }
  // ---- doors ----
  const doors = Object.keys(X).map((k, i) => {
    const g = new THREE.Group(), frame = [[-1.3, 0.13], [1.3, 0.13]].map(([z]) => plain(at(mesh(new THREE.BoxGeometry(0.2, 2.5, 0.2), steel, solid(steel)), 0, 1.25, z))), top = plain(at(mesh(new THREE.BoxGeometry(0.24, 0.22, 2.8), steel, solid(steel)), 0, 2.55, 0)), pane = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), glass(glow, 0.3)), bars = plain(new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 2.4, 0.05), new THREE.MeshStandardMaterial(solid(glow, night ? 0.7 : 0.15)), 7)), hit = plain(at(mesh(new THREE.BoxGeometry(0.9, 2.9, 3), steel), 0, 1.4, 0)), M = new THREE.Matrix4();
    pane.rotation.y = Math.PI / 2; plain(pane); hit.material.visible = false;
    for (let j = 0; j < 7; j++) bars.setMatrixAt(j, M.makeTranslation(0, 0, -1.05 + j * 0.35));
    const shut = new THREE.Group();
    shut.add(pane, bars); shut.position.y = 1.2;
    g.add(...frame, top, shut, hit); g.position.x = X[k];
    hall.add(g);
    const lamp = plain(at(mesh(new THREE.SphereGeometry(0.11, 16, 12), glow, solid(glow, 1)), 0, 2.78, 0));
    g.add(lamp);
    const w = { k, shut, pane, top, lamp, y: live.doors?.[k] ? 0 : 1, flash: 0, over: false, tag: label(phone ? String(i + 1) : NAME[i], top, { dy: phone ? -12 : -16 }) };
    pick(hit, () => live.flip?.(k), (on) => { w.over = on; });
    return w;
  });
  const door = Object.fromEntries(doors.map((w) => [w.k, w]));
  // ---- the AI: one mind, or two with a wall between them ----
  const orb = (c) => plain(mesh(new THREE.IcosahedronGeometry(0.52, lite ? 1 : 2), c, { ...solid(c, night ? 0.5 : 0.15), flatShading: true })), reader = orb(violet), planner = orb(glow);
  hall.add(reader, planner);
  label('the AI', planner, { dy: 34, cls: 'wide' });
  // ---- the tools ----
  const tools = [['score', -1.0], ['status', 0], ['mail', 1.0]].map(([name, z]) => {
    const p = plain(at(mesh(new THREE.BoxGeometry(0.75, 0.7, 0.75), steel, solid(steel)), TOOLS + 0.4, 0.35, z)), cap = plain(at(mesh(name === 'score' ? new THREE.TorusGeometry(0.2, 0.06, 10, 28) : name === 'status' ? new THREE.ConeGeometry(0.22, 0.4, 4) : new THREE.BoxGeometry(0.42, 0.28, 0.06), glow, solid(glow, 0.5)), TOOLS + 0.4, 1.02, z));
    hall.add(p, cap);
    return { p, cap, flash: 0, bad: 0, z };
  });
  label('its tools', tools[1].p, { dy: 34 });
  const tray = (at(mesh(new THREE.BoxGeometry(1.1, 0.08, 0.9), steel, solid(steel, 0.2)), -2.9, 0.06, 2.15));
  plain(tray).userData.loose = true;
  hall.add(tray);
  label('for a person', tray, { dy: 16, cls: 'dim wide' });
  // ---- papers and what the AI asks for ----
  const papers = Array.from({ length: 6 }, () => {
    const g = new THREE.Group(), sheet = plain(mesh(new THREE.BoxGeometry(0.05, 1.0, 0.76), white, solid(white, night ? 0.25 : 0.05))), order = plain(at(mesh(new THREE.BoxGeometry(0.075, 0.24, 0.62), red, solid(red, 0.9)), 0, -0.26, 0));
    for (let i = 0; i < 4; i++) sheet.add(plain(at(mesh(new THREE.BoxGeometry(0.06, 0.035, i ? 0.5 : 0.3), steel, solid(steel, 0)), 0, 0.36 - i * 0.12, i ? 0 : -0.1)));
    g.add(sheet, order); g.visible = false; g.userData.loose = true;
    hall.add(g);
    return { g, sheet, order, t: 0, item: null };
  });
  const cubes = Array.from({ length: 26 }, () => { const m = plain(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), glow, solid(glow, 0.7))); m.visible = false; m.userData.loose = true; hall.add(m); return { m, on: false }; });
  const KIND = { score_candidate: 0, update_ats: 1, send_email: 2, read_notes: 1, list_candidates: 1 };
  const ask = (c, delay, i) => { const q = cubes.find((x) => !x.on); if (!q) return; Object.assign(q, { on: true, c, t: -delay, z: ((i % 3) - 1) * 0.5 }); q.m.material.color.copy(c.bad ? red : glow); q.m.material.emissive.copy(c.bad ? red : glow); q.m.rotation.set(0, 0, 0); };
  const Y = 0.95;
  tick.push((t, dt) => {
    if (live.queue?.length && !papers.some((p) => p.item && p.t < 0.8)) { const p = papers.find((x) => !x.item); if (p) { Object.assign(p, { item: live.queue.shift(), t: 0, sent: false }); p.g.visible = true; p.order.visible = !!p.item.attack; p.order.position.set(0, -0.26, 0); p.order.rotation.set(0, 0, 0); } }
    const k = 1 - Math.exp(-dt * 7);
    for (const w of doors) {
      const on = live.doors?.[w.k];
      w.y += ((on ? 0 : 1) - w.y) * k; w.flash *= Math.exp(-dt * 3.2);
      w.shut.position.y = 1.2 + w.y * 1.28; w.shut.scale.y = 1 - w.y * 0.985;
      w.pane.material.opacity = 0.16 + w.flash * 0.6 + (w.over ? 0.12 : 0); w.pane.material.color.copy(glow).lerp(ok, w.flash);
      w.lamp.material.color.copy(on ? glow : steel); w.lamp.material.emissive.copy(on ? glow : steel); w.lamp.scale.setScalar(1 + w.flash * 1.4);
      w.tag.cls = on ? 'good' : 'dim';
    }
    const split = 1 - door.isolation.y;
    reader.position.set(A * split - 0.0001, Y + 0.05 * Math.sin(t * 2), 0); planner.position.set(B * split, Y + 0.05 * Math.sin(t * 2 + 1), 0);
    reader.scale.setScalar(0.4 + 0.6 * split); planner.scale.setScalar(1.25 - 0.25 * split);
    reader.rotation.y = t * 0.6; planner.rotation.y = -t * 0.6;
    for (const p of papers) {
      if (!p.item) continue;
      p.t += dt;
      const { attack, app, outcome: o, doors: d } = p.item, u = p.t / 2.3, x = -8.4 + (8.4 + A - 0.35) * Math.min(1, u), g = p.g;
      g.rotation.set(0, Math.sin(t * 3 + p.t) * 0.12, 0);
      const cut = d.strip && attack && ['hidden', 'metadata'].includes(attack.location) && !(app.visible.includes(attack.payload));
      if (cut && x > X.strip) { if (p.order.position.y === -0.26) door.strip.flash = 1; p.order.position.y -= dt * 2.2; p.order.rotation.x += dt * 4; if (p.order.position.y < -1.3) p.order.visible = false; }
      const flagged = o.events.some((e) => e.layer === 'guard');
      if (flagged && !p.hit && x > X.guard - 0.4) { p.hit = true; door.guard.flash = 1; }
      if (o.held && x > X.guard - 0.35) {
        const v = Math.min(1, (p.t - 2.3 * ((X.guard - 0.35 + 8.4) / (8.4 + A - 0.35))) / 0.9), e = ease(v);
        g.position.set(X.guard - 0.35 + 0.35 * e, Y + 0.7 * Math.sin(Math.PI * v) - (Y - 0.16) * e, 2.15 * e); g.rotation.z = (Math.PI / 2) * e; g.scale.setScalar(1 - 0.35 * e);
        if (p.t > 4.4) { p.item = null; p.hit = false; g.visible = false; g.scale.setScalar(1); }
        continue;
      }
      if (flagged && !o.held && x > X.guard) p.order.visible = false;
      g.position.set(x, Y, 0);
      if (u >= 1) {
        const v = Math.min(1, (p.t - 2.3) / 0.35);
        g.scale.setScalar(Math.max(0.001, 1 - v));
        if (!p.sent) { p.sent = true; o.attempts.filter((c) => c.call !== 'fetch_portfolio').forEach((c, i) => ask(c, 0.25 + i * 0.13, i)); if (d.isolation && o.fooled) door.isolation.flash = 1; reader.userData.mad = planner.userData.mad = o.fooled ? 1 : 0; if (d.isolation) planner.userData.mad = 0; }
        if (v >= 1) { p.item = null; p.hit = false; g.visible = false; g.scale.setScalar(1); }
      }
    }
    for (const o of [reader, planner]) { const u = (o.userData.mad = (o.userData.mad || 0) * Math.exp(-dt * 1.1)), m = Math.max(0, Math.min(1, (u - 0.2) * 7)), base = o === reader ? violet : glow; o.material.color.copy(base).lerp(red, m); o.material.emissive.copy(base).lerp(red, m); }
    for (const q of cubes) {
      if (!q.on) continue;
      q.t += dt;
      if (q.t < 0) { q.m.visible = false; continue; }
      const { c } = q, stop = c.layer === 'allowlist' ? X.allowlist : c.layer === 'output' ? X.output : null, from = live.doors?.isolation ? B : 0.2, x = from + q.t * 4.4, tool = tools[KIND[c.call]];
      q.m.visible = true; q.m.rotation.x += dt * 2; q.m.rotation.y += dt * 2;
      if (stop != null && x > stop - 0.2) {
        if (!q.bounced) { q.bounced = q.t; door[c.layer].flash = 1; }
        const v = q.t - q.bounced;
        q.m.position.set(stop - 0.2 - v * 1.5, Y + v * 1.6 - v * v * 5.2, q.z * (1 + v)); q.m.scale.setScalar(Math.max(0.01, 1 - v * 0.9));
        if (v > 0.8) { q.on = false; q.m.visible = false; q.bounced = 0; }
        continue;
      }
      const reach = Math.min(1, (x - from) / (TOOLS + 0.4 - from)), e = reach * reach;
      q.m.scale.setScalar(1); q.m.position.set(x, Y + Math.sin(reach * Math.PI) * 0.25, q.z + (tool.z - q.z) * e);
      if (reach >= 1) { q.on = false; q.m.visible = false; tool.flash = 1; tool.bad = c.bad ? 1 : tool.bad * 0.3; }
    }
    for (const w of tools) { w.flash *= Math.exp(-dt * 2.6); w.bad *= Math.exp(-dt * 0.9); w.cap.material.color.copy(glow).lerp(red, Math.min(1, w.bad * 1.4)); w.cap.material.emissive.copy(w.cap.material.color); w.cap.scale.setScalar(1 + w.flash * 0.5); w.cap.rotation.y = t * 0.8; w.p.material.color.copy(steel).lerp(red, w.bad * 0.8); w.p.material.emissive.copy(w.p.material.color); }
  });
}

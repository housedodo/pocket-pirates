// The stage: the game's renderer, sea, sky, light and PS1 pass, with an orbit camera and several objects standing side by side.
export function createStage(K, canvas) {
  const { THREE, engine, psx, runtime, palette, day, painted, ocean: O, float: F, util } = K;
  const { scene, camera, renderer, post, ocean, sky } = engine, { U, mats } = psx, rt = runtime.rt;
  const look = { dread: 0, hour: 10.5, sea: 0.35, shading: 'game', backdrop: 'sea', solids: false, dims: true, spin: false, freeze: false };
  const S = { look, items: [], size: { w: 1, h: 1 }, THREE, scene, camera };
  const orbit = S.orbit = { yaw: 0.7, pitch: 0.3, dist: 24, target: new THREE.Vector3(0, 2, 0) };
  const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  rt.dread = 0; rt.tNow = 0; rt.animT = 0; rt.seaWave = 0.3;
  const helper = S.helper = new THREE.Group(); scene.add(helper);
  const floor = new THREE.GridHelper(200, 100, 0x8a8694, 0x5c586a); floor.visible = false; scene.add(floor); S.floor = floor;
  const land = new THREE.Mesh(new THREE.CircleGeometry(260, 40).rotateX(-Math.PI / 2), psx.psxMaterial({ map: psx.getGrit(), color: 0xd9bf7f, key: 'WsL', side: THREE.DoubleSide })); land.position.y = -0.03; land.visible = false; land.frustumCulled = false; scene.add(land);
  { const uv = land.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 60, uv.getY(i) * 60); }
  const plain = new THREE.Color(0x3a3848);

  S.resize = () => {
    const r = canvas.parentElement.getBoundingClientRect(), w = Math.max(2, Math.round(r.width)), h = Math.max(2, Math.round(r.height));
    S.size = { w, h }; const k = look.shading === 'game' ? 1 : Math.min(2, devicePixelRatio || 1);
    renderer.setSize(Math.round(w * k), Math.round(h * k), false); camera.aspect = w / h; camera.updateProjectionMatrix(); post.resize(w, h); S.dirty = true;
  };
  new ResizeObserver(() => S.resize()).observe(canvas.parentElement);
  window.addEventListener('resize', () => S.resize());

  const stageSet = { near: 0, far: 0 };
  /** the look of a dread level at an hour, exactly as the game's frame sets it (src/main.js, "dread + stage palette") */
  function applyLook(dread, hour, t) {
    const dark = dread > palette.DARK_THRESHOLD; rt.dread = dread; rt.dark = dark;
    const st = palette.sampleStage(dread); day.applyTimeOfDay(st, hour / 24, dread);
    const tod = day.tod, near = O.WATER.isl;
    st.wave *= look.sea * 1.6; O.WATER.rough = U.uRough.value = Math.max(0, look.sea - 0.45) * 1.6; rt.seaWave = st.wave;
    if (scene.fog) { scene.fog.color.copy(st.fog); const wide = Math.max(1, orbit.dist / 90); scene.fog.near = st.fogNear * wide; scene.fog.far = st.fogFar * wide; if (look.shading !== 'game') { scene.fog.near = 5000; scene.fog.far = 9000; } }
    U.uDread.value = dread; U.uTime.value = t; U.uLight.value = look.shading === 'game' ? st.light : 1; U.uWave.value = st.wave; U.uWindDir.value.set(0.5, -0.86);
    U.uDeep.value.copy(st.deep); U.uShallow.value.copy(st.shallow);
    const q = look.shading === 'game' ? 0.5 * st.snap : 40; U.uSnap.value.set(post.internal.w * q, post.internal.h * q);
    for (let i = 0; i < O.NISL; i++) { const n = near[i]; U.uIsl.value[i].set(n ? n[0] : 1e6, n ? n[1] : 1e6, n ? n[2] : 0); }
    mats.shallow.color.copy(st.shallow).lerp(new THREE.Color(1, 1, 1), 0.25);
    mats.foam.color.set(0xffffff).lerp(st.skyHorizon, 0.25);
    mats.beam.uniforms.uOp.value = 0.55 * smooth(0.35, 0.8, tod.night); mats.beam.visible = tod.night > 0.35; mats.beam.uniforms.uTime.value = t;
    painted.paintSun(tod, 0, dread, 0);
    sky.update(0, camera, st, 0.5, tod, {});
    const pu = post.material.uniforms; pu.uDread.value = dread; pu.uTime.value = t; pu.uSat.value = st.sat; pu.uVig.value = st.vig * 0.6; pu.uDither.value = st.dither; pu.uTint.value.copy(st.tint);
    const sea = look.backdrop === 'sea', out = look.backdrop !== 'studio';
    ocean.mesh.visible = sea; sky.group.visible = out; floor.visible = !out; land.visible = look.backdrop === 'land'; if (sea) ocean.update(orbit.target.x, orbit.target.z);
    scene.background = out ? null : plain; renderer.setClearColor(out ? st.fog : plain, 1);
    for (const it of S.items) { if (it.obj.mood) it.obj.mood(dark); if (it.obj.tick) it.obj.tick(t, { tod, night: tod.night, dark }); place(it, t, st.wave, dark, tod.night); }
    return st;
  }
  /** set an object where it stands, riding the sea if it floats */
  function place(it, t, wave, dark, night) {
    const g = it.wrap, o = it.obj; g.position.set(it.x, it.y || 0, it.z); g.rotation.y = -it.ry; g.scale.setScalar(it.scale || 1);
    const sea = look.backdrop === 'sea', dt = Math.min(0.05, S.dt || 0.016);
    if (o.ship) {
      const s = o.ship; s.pos.set(it.x, 0, it.z); s.heading = it.ry; s.rel = -2.2; s.trim = 0.9; s.eff = 1; s.speed = 0;
      s.place(dt, t, sea ? wave : 0, dark, night);
      s.root.position.set(0, sea ? s.root.position.y : 0.52, 0); s.root.rotation.y = 0; if (!sea) s.root.rotation.set(0, 0, 0);
    } else if (o.floats) {
      const f = it.F || (it.F = {}); if (sea) { F.rideWaves(f, F.hullWater(it.x, it.z, it.ry, t, wave), dt, { lift: 0.25, pitch: 0, roll: 0 }); g.position.y += f.y; o.group.rotation.set(f.p, 0, f.r, 'YXZ'); } else { o.group.rotation.set(0, 0, 0); g.position.y += 0.4; }
    }
  }
  function aim() {
    const c = Math.cos(orbit.pitch), o = orbit; camera.position.set(o.target.x + Math.sin(o.yaw) * c * o.dist, Math.max(look.backdrop === 'sea' ? 0.6 : 0.2, o.target.y + Math.sin(o.pitch) * o.dist), o.target.z + Math.cos(o.yaw) * c * o.dist);
    camera.near = Math.max(0.1, o.dist / 200); camera.far = Math.max(1600, o.dist * 8); camera.fov = 45; camera.updateProjectionMatrix(); camera.lookAt(o.target);
  }

  // ---- shading modes: the material of every piece is swapped, never the piece
  const flat = {}, own = new Map();
  const basic = (k, o) => flat[k] || (flat[k] = Object.assign(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, ...o })));
  const clay = () => flat.clay || (flat.clay = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec3 p; void main(){ vec4 v = modelViewMatrix * vec4(position,1.0); p = v.xyz; gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying vec3 p; void main(){ vec3 n = normalize(cross(dFdx(p), dFdy(p))); if (n.z < 0.0) n = -n; float l = 0.36 + 0.5 * max(0.0, dot(n, normalize(vec3(-0.4,0.75,0.55)))) + 0.16 * n.y; gl_FragColor = vec4(vec3(0.86,0.8,0.74) * l, 1.0); }' }));
  function shade(it) {
    const m = look.shading;
    it.wrap.traverse((o) => {
      if (!o.isMesh || o.userData.helper) return; if (!own.has(o)) own.set(o, o.material); const mat = own.get(o);
      const see = mat && mat.transparent && mat.depthWrite === false;
      if (m === 'game' || m === 'clean' || see) o.material = mat;
      else if (m === 'colour') o.material = flat.colour || (flat.colour = psx.psxMaterial({ vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'WsC', fog: false }));
      else if (m === 'clay') o.material = clay();
      else if (m === 'wire') o.material = basic('wire', { wireframe: true, color: 0xf4e8c8 });
      else o.material = basic('sil', { color: 0x14101c });
    });
  }
  S.reshade = () => { for (const it of S.items) shade(it); S.resize(); };
  S.materialOf = (o) => own.get(o) || o.material;

  // ---- objects on the stage
  S.add = (it) => { it.wrap = new THREE.Group(); it.wrap.add(it.obj.group); it.wrap.userData.item = it; scene.add(it.wrap); S.items.push(it); it.wrap.traverse((o) => { o.frustumCulled = false; }); shade(it); water(); S.dirty = true; return it; };
  S.remove = (it) => { scene.remove(it.wrap); it.wrap.traverse((o) => own.delete(o)); S.items.splice(S.items.indexOf(it), 1); water(); S.dirty = true; };
  function water() { O.WATER.isl = S.items.filter((i) => i.obj.desc).slice(0, O.NISL - 1).map((i) => [i.x, i.z, i.obj.desc.r]); }
  S.water = water;
  /** the box round an object, in its own frame, without its flat foam rings and lights */
  S.bounds = (it, world = false) => {
    const b = new THREE.Box3(), v = new THREE.Vector3(), inv = new THREE.Matrix4(); it.wrap.updateWorldMatrix(true, true); inv.copy(it.wrap.matrixWorld).invert();
    it.wrap.traverse((o) => {
      if (!o.isMesh || o.userData.helper || !shown(o, it.wrap)) return; const m = own.get(o) || o.material; if (m && m.transparent && m.depthWrite === false) return;
      const p = o.geometry.attributes.position; if (!p) return; const n = p.count, step = n > 60000 ? 3 : 1;
      for (let i = 0; i < n; i += step) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (!world) v.applyMatrix4(inv); if (Number.isFinite(v.x)) b.expandByPoint(v); }
    });
    if (b.isEmpty()) b.set(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1, 1)); return b;
  };
  const shown = S.shown = (o, top) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === top) break; } return true; };
  S.count = (it) => { let tris = 0, calls = 0; it.wrap.traverse((o) => { if (o.isMesh && !o.userData.helper && shown(o, it.wrap)) { const g = o.geometry; tris += (g.index ? g.index.count : (g.attributes.position || { count: 0 }).count) / 3; calls++; } }); return { tris: Math.round(tris), calls }; };
  S.frame = (list = S.items) => { if (!list.length) return; const b = new THREE.Box3(); for (const it of list) b.union(S.bounds(it, true)); const c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()); if (look.backdrop === 'sea') { b.min.y = Math.max(b.min.y, -0.5); r.y = b.max.y - b.min.y; c.y = (b.max.y + b.min.y) / 2; } orbit.target.copy(c); orbit.dist = Math.max(4, Math.max(r.y * 1.7, Math.hypot(r.x, r.z) / Math.min(1.5, Math.max(0.6, camera.aspect)) * 1.15)); S.dirty = true; };

  // ---- drawing
  let t = 0, last = 0, acc = 0; S.time = () => t;
  S.draw = (dread = look.dread, hour = look.hour) => {
    aim(); applyLook(dread, hour, t);
    if (S.before) S.before(S.shooting);
    if (look.shading === 'game') post.render(scene, camera); else { renderer.setRenderTarget(null); renderer.info.reset(); renderer.render(scene, camera); }
  };
  S.running = false;
  const loop = (now) => {
    if (!S.running) return; requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; acc += dt; if (acc < 0.03 && !S.dirty) return;
    S.dt = acc; if (!look.freeze) t += acc; if (look.spin) orbit.yaw += acc * 0.4; acc = 0; S.dirty = false; S.draw();
  };
  S.start = () => { if (!S.running) { S.running = true; last = performance.now(); requestAnimationFrame(loop); } }; S.stop = () => { S.running = false; };
  /** a still picture of the stage at a dread level: a canvas of its own */
  S.shot = (dread, w = 320, h = 180, hour = look.hour) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const was = { ...S.size }, sc = helper.visible; helper.visible = false; S.shooting = true;
    renderer.setSize(w, h, false); camera.aspect = w / h; post.resize(w, look.shading === 'game' ? Math.min(h, 540) : h); S.draw(dread, hour); c.getContext('2d').drawImage(canvas, 0, 0, w, h); helper.visible = sc; S.shooting = false; S.size = was; S.resize(); return c;
  };
  return S;
}

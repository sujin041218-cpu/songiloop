/* 초촌면 스테이팜 3D 모형 (three.js r147). 숙소 + 연결 통로 + 스마트팜 재배실 */
(function () {
  const box = document.getElementById('m3dv'), msg = document.getElementById('m3dmsg');
  if (!box) return;
  if (!window.THREE || !THREE.OrbitControls || !THREE.RoundedBoxGeometry) { msg.textContent = '3D 모형을 불러오지 못했습니다.'; return; }
  THREE.ColorManagement.legacyMode = false;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); }
  catch (e) { msg.textContent = '이 브라우저에서는 3D 모형을 볼 수 없습니다.'; return; }
  msg.remove();
  const PAGE = window.__STAY3D_BG || 0xfbf7ef;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.72;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  box.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', '숙소, 연결 통로, 재배실 3D 모형');

  const scene = new THREE.Scene(); scene.background = new THREE.Color(PAGE);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, minDistance: 4, maxDistance: 110, maxPolarAngle: Math.PI * 0.46, autoRotateSpeed: 0.45, autoRotate: false });
  const sun = new THREE.DirectionalLight(0xffe2bd, 2.0); sun.position.set(-9, 17, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 15, bottom: -15, near: 1, far: 45 });
  scene.add(sun);

  /* ---------- 무늬 ---------- */
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tex = (w, h, draw, rx, ry, data) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); if (!data) t.encoding = THREE.sRGBEncoding;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = 8; return t;
  };
  const speck = (g, w, h, n, a, r) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * r, 1 + rnd() * r); } };
  const oak = tex(1024, 1024, (g, w, h) => {
    const R = 14, rh = h / R;
    for (let r = 0; r < R; r++) { let x = -rnd() * 300; while (x < w) { const L = 260 + rnd() * 220, v = rnd();
      g.fillStyle = `hsl(${31 + v * 4},${40 + v * 8}%,${64 + v * 7}%)`; g.fillRect(x, r * rh, L, rh);
      g.lineWidth = 1; for (let k = 0; k < 7; k++) { const y = r * rh + rnd() * rh; g.strokeStyle = `rgba(120,78,38,${.05 + rnd() * .09})`; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * .3, y + rnd() * 5 - 2, x + L * .6, y + rnd() * 5 - 2, x + L, y); g.stroke(); }
      g.strokeStyle = 'rgba(95,60,28,.35)'; g.strokeRect(x, r * rh, L, rh); x += L; } }
  }, 1.6, 1.6);
  const grain = tex(256, 256, (g, w, h) => { g.fillStyle = '#d3a872'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(125,80,38,${.05 + rnd() * .12})`; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 5, 170, y - 5, w, y); g.stroke(); } });
  const concrete = tex(512, 512, (g, w, h) => { g.fillStyle = '#b4b3ae'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const r = 40 + rnd() * 90, x = rnd() * w, y = rnd() * h, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rnd() < .5 ? '90,90,88' : '225,224,218'},.10)`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } speck(g, w, h, 5000, .06, 1); }, 2, 2);
  const tiles = tex(256, 256, (g, w, h) => { g.fillStyle = '#d9d5cc'; g.fillRect(0, 0, w, h); speck(g, w, h, 900, .05, 1); g.strokeStyle = '#b9b3a7'; g.lineWidth = 4; g.strokeRect(0, 0, w / 2, h / 2); g.strokeRect(w / 2, h / 2, w / 2, h / 2); g.strokeRect(0, 0, w, h); }, 3, 3);
  const weave = tex(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { g.fillStyle = (x / 4 + y / 4) % 2 ? '#a8a8a8' : '#5c5c5c'; g.fillRect(x, y, 3, 3); } }, 5, 5, true);
  const jute = tex(256, 256, (g, w, h) => { g.fillStyle = '#c6a877'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 9) { g.fillStyle = `rgba(${rnd() < .5 ? '105,76,40' : '238,214,170'},${.12 + rnd() * .22})`; g.fillRect(x + (y / 6 % 2) * 4, y, 7, 4); } }, 2, 2);
  const dirt = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a3121'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = rnd(); g.fillStyle = v < .6 ? `rgba(24,14,8,${rnd() * .7})` : `rgba(146,104,70,${rnd() * .5})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, .6 + rnd() * 2.4, 0, 7); g.fill(); } }, 2, 1);
  const garden = tex(256, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#dfe9e2'); q.addColorStop(.45, '#b7c9a0'); q.addColorStop(1, '#6f8a55'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `hsla(${80 + rnd() * 40},${25 + rnd() * 25}%,${30 + rnd() * 35}%,.5)`; g.beginPath(); g.arc(rnd() * w, h * .35 + rnd() * h * .65, 2 + rnd() * 9, 0, 7); g.fill(); } });
  const panel = tex(256, 160, (g, w, h) => { g.fillStyle = '#101d24'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9efe9'; g.font = '600 20px sans-serif'; g.fillText('온도', 18, 34); g.fillText('습도', 100, 34); g.fillText('환기', 182, 34); [['#f0a35c', 74], ['#64c2d8', 106], ['#8fc97a', 136]].forEach(([c, y]) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(16, y); for (let x = 16; x < 240; x += 14) g.lineTo(x, y + Math.sin(x / 21 + y) * 7); g.stroke(); }); });

  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.82, envMapIntensity: 0.42 }, o || {}));
  const m = {
    oak: M(0xffffff, { map: oak, roughness: .55 }), wood: M(0xffffff, { map: grain, roughness: .6 }), woodD: M(0xa97a49, { roughness: .6 }),
    wall: M(0xefe6d8, { roughness: .95 }), out: M(0xd9d0c2, { roughness: .95 }), farmW: M(0xe9e6df, { roughness: .7 }), base: M(0x9b958c, { roughness: .95 }), cap: M(0x4b4a4a, { roughness: .6 }), capG: M(0x4d6650, { roughness: .6 }),
    linen: M(0xf6f0e6, { bumpMap: weave, bumpScale: .004 }), sage: M(0x8da17f, { bumpMap: weave, bumpScale: .008 }), sageD: M(0x73896a, { bumpMap: weave, bumpScale: .008 }), cream: M(0xe9dfcd, { bumpMap: weave, bumpScale: .008 }),
    jute: M(0xffffff, { map: jute, roughness: 1 }), stone: M(0xf4f1ea, { roughness: .3 }), porcelain: M(0xfbfaf7, { roughness: .18, envMapIntensity: .8 }),
    steel: M(0xc3c7c9, { metalness: .85, roughness: .32, envMapIntensity: 1 }), rack: M(0xaab0b2, { metalness: .7, roughness: .42, envMapIntensity: .9 }), black: M(0x17191b, { roughness: .16 }), fridge: M(0x8b867e, { metalness: .4, roughness: .4 }),
    tile: M(0xffffff, { map: tiles, roughness: .4 }), concrete: M(0xffffff, { map: concrete, roughness: .75 }), soil: M(0xffffff, { map: dirt, bumpMap: dirt, bumpScale: .03, roughness: 1 }),
    green: M(0x587259, { roughness: .5 }), glass: new THREE.MeshStandardMaterial({ color: 0xdfece6, transparent: true, opacity: .2, roughness: .04, metalness: .1, depthWrite: false, envMapIntensity: 1.4 }),
    leaf: M(0x5e7f4b, { roughness: .65, side: THREE.DoubleSide }), pot: M(0xddd5c6), view: new THREE.MeshBasicMaterial({ map: garden }), screen: new THREE.MeshBasicMaterial({ map: panel }),
    lamp: M(0xffe9c4, { emissive: 0xffc777, emissiveIntensity: .9 }), led: new THREE.MeshBasicMaterial({ color: 0xfff3df }), flower: M(0xfffaf0), curtain: M(0xcdbfa9, { side: THREE.DoubleSide, bumpMap: weave, bumpScale: .006 }), shroom: M(0xfff1dc, { roughness: .5, envMapIntensity: .7 })
  };

  /* ---------- 도구: y는 바닥 높이 ---------- */
  const put = (g, mt, x, y, z, o) => { const e = new THREE.Mesh(g, mt); e.position.set(x, y, z); o = o || {}; if (o.rx) e.rotation.x = o.rx; if (o.ry) e.rotation.y = o.ry; if (o.rz) e.rotation.z = o.rz; e.castShadow = !o.flat; e.receiveShadow = true; scene.add(e); return e; };
  const B = (w, h, d, mt, x, y, z, o) => put(new THREE.BoxGeometry(w, h, d), mt, x, y + h / 2, z, o);
  const R = (w, h, d, r, mt, x, y, z, o) => put(new THREE.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mt, x, y + h / 2, z, o);
  const C = (r1, r2, h, mt, x, y, z, o) => put(new THREE.CylinderGeometry(r1, r2, h, 20), mt, x, y + h / 2, z, o);
  const tube = (pts, r, mt, closed) => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !!closed, 'catmullrom', .12), 40, r, 8, !!closed), mt, 0, 0, 0);
  const lathe = (p, mt, x, y, z) => put(new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 36), mt, x, y, z);
  // 가구 밑 그늘
  const blobT = tex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 8, 64, 64, 64); q.addColorStop(0, 'rgba(40,24,12,.62)'); q.addColorStop(.6, 'rgba(40,24,12,.28)'); q.addColorStop(1, 'rgba(40,24,12,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
  const blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false });
  let bl = 0; const shade = (x, z, w, d, y) => { const e = put(new THREE.PlaneGeometry(w, d), blobM, x, (y || 0) + .012 + (bl++ % 9) * .0007, z, { flat: 1, rx: -Math.PI / 2 }); e.receiveShadow = false; };
  // 벽: 바깥·안쪽·윗면
  const wall = (x, z, w, d, h, inner, cap) => { B(w, h, d, inner, x, 0, z); B(w + .05, .07, d + .05, cap, x, h, z); };

  shade(-6, .3, 11.5, 11.5, -.32); shade(6, .3, 13.5, 11.5, -.32); shade(0, 0, 6, 6, -.32);
  const gp = put(new THREE.PlaneGeometry(70, 70), new THREE.ShadowMaterial({ opacity: .16 }), 0, -.33, 0, { flat: 1, rx: -Math.PI / 2 });

  /* ---------- 숙소 ---------- */
  const H = 2.35, L = .5, T = .26;
  B(8.3, .32, 8.3, m.base, -6, -.32, 0); B(7.9, .02, 7.9, m.oak, -6, -.005, 0, { flat: 1 });
  wall(-6, -4, 8.26, T, H, m.wall, m.cap); wall(-10, 0, T, 8, H, m.wall, m.cap);
  wall(-2, -2.55, T, 3.1, H, m.wall, m.cap); wall(-2, 2.55, T, 3.1, H, m.wall, m.cap);
  wall(-9.02, 4, 2.2, T, L, m.out, m.cap); wall(-4.32, 4, 4.9, T, L, m.out, m.cap);
  [[-6, -3.86, 7.7, .03, 0], [-9.86, 0, .03, 7.7, 1]].forEach(([x, z, w, d]) => B(w, .12, d, m.stone, x, 0, z, { flat: 1 }));
  // 현관
  B(1.15, .03, .75, m.jute, -7.2, -.31, 4.75); B(.95, .85, .05, m.wood, -6.86, 0, 3.55, { ry: 1.15 });
  // 창과 커튼
  B(1.9, .95, .04, m.view, -8.05, 1.12, -3.85, { flat: 1 });
  [[-8.05, 1.08, 2.0, .06], [-8.05, 2.05, 2.0, .06]].forEach(([x, y, w, h]) => B(w, h, .1, m.wood, x, y, -3.83));
  [-9.02, -8.05, -7.08].forEach(x => B(.05, .95, .08, m.wood, x, 1.12, -3.83));
  [-9.2, -6.9].forEach(x => { const g = new THREE.PlaneGeometry(.55, 1.35, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 46) * .045); g.computeVertexNormals(); put(g, m.curtain, x, 1.45, -3.72); });
  C(.018, .018, 3.1, m.woodD, -8.05, 2.14 - 1.55, -3.7, { rz: Math.PI / 2 }).position.y = 2.14;
  // 침대
  [-9.0, -7.1].forEach(x => {
    shade(x, -2.55, 1.9, 2.9);
    R(1.24, .24, 2.2, .04, m.wood, x, .1, -2.62); R(1.3, .85, .09, .03, m.wood, x, 0, -3.72); [[-.52, -1.62], [.52, -1.62]].forEach(([a, b]) => C(.035, .025, .12, m.woodD, x + a, 0, b));
    R(1.16, .26, 2.1, .1, m.linen, x, .3, -2.6); R(1.24, .16, 1.55, .075, m.linen, x, .46, -2.28); R(1.27, .13, .78, .06, m.sage, x, .54, -1.98);
    [-.27, .27].forEach(a => R(.5, .17, .36, .085, m.linen, x + a, .55, -3.34, { rx: .3 })); R(.4, .3, .13, .06, m.sageD, x, .58, -3.06, { rx: -.42 });
  });
  shade(-8.05, -3.4, .9, .9); R(.44, .46, .4, .025, m.wood, -8.05, .04, -3.55); B(.36, .01, .02, m.woodD, -8.05, .28, -3.345); C(.05, .07, .16, m.pot, -8.05, .5, -3.55); C(.09, .14, .2, m.lamp, -8.05, .65, -3.55);
  R(4.3, .025, 2.0, .01, m.jute, -8.0, 0, -1.9, { flat: 1 });
  // 주방
  shade(-4.4, -3.3, 3.6, 1.6);
  B(2.6, .84, .58, m.wood, -4.75, .06, -3.56); B(2.6, .06, .5, m.woodD, -4.75, 0, -3.6); [-5.61, -4.75, -3.89].forEach(x => { B(.83, .74, .02, m.wood, x, .1, -3.26); B(.2, .015, .02, m.steel, x, .76, -3.24); }); [-5.18, -4.32].forEach(x => B(.012, .76, .01, m.woodD, x, .09, -3.255));
  R(2.68, .05, .64, .015, m.stone, -4.75, .9, -3.54); B(2.6, .4, .02, m.tile, -4.75, .95, -3.85);
  R(.56, .02, .38, .01, m.steel, -5.1, .945, -3.54); R(.48, .015, .3, .01, m.black, -5.1, .953, -3.54); tube([[-5.1, .95, -3.76], [-5.1, 1.2, -3.76], [-5.1, 1.27, -3.68], [-5.1, 1.2, -3.58]], .014, m.steel);
  R(.56, .012, .4, .005, m.black, -4.05, .952, -3.54); [-4.18, -3.92].forEach(x => put(new THREE.TorusGeometry(.075, .004, 8, 32), m.steel, x, .966, -3.54, { rx: Math.PI / 2, flat: 1 }));
  B(2.6, .03, .32, m.wood, -4.75, 1.42, -3.7); B(2.6, .03, .32, m.wood, -4.75, 1.86, -3.7); [-6.03, -5.18, -4.32, -3.47].forEach(x => B(.03, .47, .32, m.wood, x, 1.42, -3.7));
  [[-5.8, .07, .1], [-5.6, .05, .14], [-4.95, .09, .05], [-4.7, .09, .08], [-4.05, .06, .12], [-3.8, .05, .09]].forEach(([x, r, h], i) => C(r, r * .8, h, i % 2 ? m.porcelain : m.sage, x, 1.45, -3.68));
  R(.74, 1.72, .66, .04, m.fridge, -2.9, .02, -3.5); B(.72, .012, .01, m.black, -2.9, 1.12, -3.165); [.72, 1.26].forEach(y => R(.025, .3, .03, .01, m.steel, -3.18, y, -3.15));
  // 식탁
  const tx = -4.6, tz = -.55; shade(tx, tz, 2.7, 2.7); C(.68, .68, .045, m.wood, tx, .71, tz); C(.05, .07, .7, m.wood, tx, .02, tz); C(.3, .34, .04, m.wood, tx, 0, tz); C(.23, .23, .008, m.jute, tx, .756, tz);
  lathe([[0, 0], [.06, 0], [.085, .06], [.07, .13], [.035, .19], [.05, .22]], m.pot, tx, .765, tz);
  for (let i = 0; i < 16; i++) { const a = rnd() * 6.3, r = .05 + rnd() * .13, h = .16 + rnd() * .2; tube([[tx, .95, tz], [tx + Math.cos(a) * r * .5, .95 + h * .6, tz + Math.sin(a) * r * .5], [tx + Math.cos(a) * r, .95 + h, tz + Math.sin(a) * r]], .004, m.leaf); put(new THREE.SphereGeometry(.022 + rnd() * .012, 10, 8), i % 3 ? m.flower : m.leaf, tx + Math.cos(a) * r, .95 + h, tz + Math.sin(a) * r); }
  [.5, 2.1, 3.7, 5.2].forEach(a => { const g = new THREE.Group(); const add = (ge, mt, x, y, z, rx) => { const e = new THREE.Mesh(ge, mt); e.position.set(x, y, z); if (rx) e.rotation.x = rx; e.castShadow = e.receiveShadow = true; g.add(e); };
    add(new THREE.CylinderGeometry(.23, .22, .045, 32), m.wood, 0, .44, 0); add(new THREE.CylinderGeometry(.2, .2, .03, 32), m.cream, 0, .475, 0);
    [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.017, .013, .43, 12), m.wood, x, .215, z));
    add(new THREE.TorusGeometry(.225, .02, 12, 40, Math.PI), m.wood, 0, .76, .0, Math.PI / 2); [-.2, -.07, .07, .2].forEach(x => add(new THREE.CylinderGeometry(.01, .01, .32, 8), m.wood, x, .61, Math.sqrt(Math.max(0, .0506 - x * x))));
    const r = 1.0; g.position.set(tx + Math.sin(a) * r, 0, tz + Math.cos(a) * r); g.rotation.y = a; scene.add(g); shade(g.position.x, g.position.z, .75, .75); });
  // 안락의자, 사이드 테이블, 화분
  C(1.15, 1.15, .02, m.jute, -3.95, 0, 2.35, { flat: 1 }); shade(-3.95, 2.35, 1.7, 1.7, .02);
  { const g = new THREE.Group(), add = (w, h, d, r, mt, x, y, z, rx) => { const e = new THREE.Mesh(new THREE.RoundedBoxGeometry(w, h, d, 4, r), mt); e.position.set(x, y, z); if (rx) e.rotation.x = rx; e.castShadow = e.receiveShadow = true; g.add(e); };
    add(.74, .2, .72, .08, m.linen, 0, .4, .02); add(.74, .72, .18, .08, m.linen, 0, .78, -.36, -.2); [-.44, .44].forEach(x => { add(.07, .05, .8, .02, m.wood, x, .62, 0); add(.05, .62, .05, .015, m.wood, x, .31, .34); add(.05, .62, .05, .015, m.wood, x, .31, -.34); }); add(.9, .05, .72, .015, m.wood, 0, .27, 0); add(.38, .32, .13, .06, m.sageD, .04, .66, -.18, -.35); g.position.set(-3.95, 0, 2.35); g.rotation.y = -.55; scene.add(g); }
  C(.24, .22, .36, m.wood, -3.1, 0, 3.1); C(.07, .055, .1, m.porcelain, -3.1, .36, 3.1); shade(-2.72, 1.75, 1.1, 1.1); lathe([[0, 0], [.19, 0], [.25, .16], [.23, .38], [.2, .4]], m.pot, -2.72, 0, 1.75); C(.19, .19, .01, m.soil, -2.72, .37, 1.75);
  { const lg = new THREE.SphereGeometry(1, 10, 6), im = new THREE.InstancedMesh(lg, m.leaf, 150), o = new THREE.Object3D(); for (let i = 0; i < 150; i++) { const a = rnd() * 6.3, h = rnd(), r = (.1 + .3 * Math.sin(h * 2.6)) * (.5 + rnd() * .6); o.position.set(-2.72 + Math.cos(a) * r, .62 + h * .95, 1.75 + Math.sin(a) * r); o.rotation.set(rnd() * 2, a, rnd() * 1.4 - .7); o.scale.set(.085, .012, .038); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = im.receiveShadow = true; scene.add(im); C(.018, .024, 1, m.woodD, -2.72, .35, 1.75); }
  // 욕실
  B(2.5, .02, 2.3, m.tile, -8.62, .01, 2.72, { flat: 1 }); wall(-8.65, 1.5, 2.45, .12, 1.45, m.wall, m.cap); wall(-7.4, 3.1, .12, 1.55, 1.45, m.wall, m.cap); B(.05, 1.4, .85, m.wood, -7.2, 0, 1.95, { ry: .5 });
  B(2.4, 1.44, .02, m.tile, -8.65, 0, 1.58, { flat: 1 });
  shade(-7.98, 3.0, .9, 1.1); R(.4, .4, .2, .05, m.porcelain, -7.95, .36, 2.42 - .5 + .0); lathe([[0, 0], [.13, 0], [.12, .12], [.2, .32], [.21, .38], [.17, .39], [.1, .3], [0, .26]], m.porcelain, -7.95, 0, 2.38); put(new THREE.TorusGeometry(.17, .035, 12, 40), m.porcelain, -7.95, .4, 2.38, { rx: Math.PI / 2 });
  B(.025, 1.35, 1.35, m.glass, -8.72, .02, 3.1, { flat: 1 }); B(.03, .03, 1.35, m.steel, -8.72, 1.37, 3.1); R(1.05, .05, 1.35, .02, m.porcelain, -9.3, .02, 3.1); tube([[-9.8, .7, 2.9], [-9.8, 1.75, 2.9], [-9.7, 1.86, 2.9], [-9.45, 1.86, 2.9]], .014, m.steel); C(.13, .13, .02, m.steel, -9.45, 1.83, 2.9);

  /* ---------- 연결 통로 ---------- */
  B(3.2, .32, 3.3, m.base, -.5, -.32, 0); B(2.75, .02, 3, m.tile, -.5, 0, 0, { flat: 1 });
  [-1.5, 1.5].forEach(z => { B(2.75, 2.0, .025, m.glass, -.5, .05, z, { flat: 1 }); [.02, 1.0, 2.05].forEach(y => B(2.75, .07, .08, m.green, -.5, y, z)); [-1.84, -.95, -.05, .84].forEach(x => B(.07, 2.1, .08, m.green, x, 0, z)); });
  shade(-.5, -1.1, 1.5, 1.1); R(.92, .2, .46, .06, m.porcelain, -.5, .72, -1.2); R(.74, .02, .3, .01, m.tile, -.5, .915, -1.18); tube([[-.5, .92, -1.36], [-.5, 1.14, -1.36], [-.5, 1.18, -1.28], [-.5, 1.12, -1.2]], .015, m.steel); C(.04, .04, .7, m.steel, -.5, .02, -1.25);
  R(1.2, .02, .75, .008, m.jute, -.5, .02, .25); [[-1.62, .82, -.35], [.62, .82, .35]].forEach(([x, z, r]) => B(.05, 1.95, .9, m.wood, x, .02, z + .25, { ry: r }));

  /* ---------- 재배실 ---------- */
  const FH = 2.6;
  B(10.3, .32, 8.3, m.base, 6, -.32, 0); B(9.9, .02, 7.9, m.concrete, 6, -.005, 0, { flat: 1 });
  wall(6, -4, 10.26, T, FH, m.farmW, m.capG); wall(11, 0, T, 8, FH, m.farmW, m.capG); wall(1, -2.55, T, 3.1, FH, m.farmW, m.capG); wall(1, 2.55, T, 3.1, FH, m.farmW, m.capG); wall(6, 4, 10.26, T, L, m.out, m.capG);
  for (let x = 2.2; x < 11; x += 1.2) B(.012, 2.55, .01, m.base, x, .02, -3.865, { flat: 1 }); for (let z = -2.8; z < 4; z += 1.2) B(.01, 2.55, .012, m.base, 10.865, .02, z, { flat: 1 });
  // 환기관
  tube([[1.75, .05, -3.5], [1.75, 1.95, -3.5], [2.0, 2.2, -3.5], [2.35, 2.25, -3.5], [6, 2.25, -3.5], [9.7, 2.25, -3.5], [10.05, 2.2, -3.5], [10.3, 1.95, -3.5], [10.3, 1.2, -3.5]], .2, m.steel);
  [2.7, 4.4, 6.1, 7.8, 9.5].forEach(x => put(new THREE.TorusGeometry(.205, .014, 10, 40), m.rack, x, 2.25, -3.5, { ry: Math.PI / 2 }));
  [3.5, 6, 8.6].forEach(x => { B(.78, .34, .1, m.rack, x, 1.9, -3.28); for (let i = 0; i < 5; i++) B(.68, .012, .05, m.black, x, 1.95 + i * .055, -3.215, { rx: .5 }); });
  // 제어판
  shade(1.62, -2.75, .9, .9); R(.42, .8, .4, .03, m.porcelain, 1.6, .02, -2.75); C(.025, .025, .5, m.steel, 1.6, .8, -2.75); { const e = R(.78, .5, .05, .02, m.black, 1.6, 1.22, -2.72, { rx: -.12, ry: .45 }); const s = new THREE.Mesh(new THREE.PlaneGeometry(.7, .43), m.screen); s.position.z = .027; e.add(s); }
  // 재배 선반
  const xs = 2.75, xe = 10.35, len = xe - xs, cx = (xs + xe) / 2, rows = [-2.55, -.85, .85, 2.55], tiers = [.28, 1.02], caps = [];
  rows.forEach(z => {
    shade(cx, z, len + 1.2, 1.7);
    [xs, xs + len / 3, xs + 2 * len / 3, xe].forEach(x => [-.46, .46].forEach(d => { B(.045, 1.36, .045, m.rack, x, 0, z + d); C(.035, .035, .02, m.black, x, 0, z + d); }));
    tiers.forEach((y, ti) => {
      [-.46, .46].forEach(d => B(len, .05, .035, m.rack, cx, y - .03, z + d)); B(len, .015, .9, m.rack, cx, y - .01, z);
      if (ti) B(len - .3, .02, .06, m.led, cx, y - .06, z, { flat: 1 });
      for (let b = 0; b < 6; b++) { const bw = len / 6, bx = xs + bw * (b + .5); R(bw - .07, .17, .86, .02, m.rack, bx, y + .005, z); B(bw - .13, .02, .8, m.soil, bx, y + .165, z);
        for (let c = 0; c < 9; c++) { const gx = bx + (rnd() - .5) * (bw - .4), gz = z + (rnd() - .5) * .58, n = 2 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) caps.push([gx + (rnd() - .5) * .22, y + .18, gz + (rnd() - .5) * .18, .55 + rnd() * .75]); } }
    });
  });
  const capG = new THREE.LatheGeometry([[0, .066], [.03, .063], [.058, .05], [.076, .028], [.08, .008], [.074, -.008], [.05, -.004], [.024, .002]].reverse().map(a => new THREE.Vector2(...a)), 10), stemG = new THREE.CylinderGeometry(.024, .032, .085, 6);
  const ic = new THREE.InstancedMesh(capG, m.shroom, caps.length), is = new THREE.InstancedMesh(stemG, m.shroom, caps.length), ob = new THREE.Object3D(), col = new THREE.Color();
  caps.forEach(([x, y, z, s], i) => { ob.rotation.set((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .5); ob.scale.setScalar(s); ob.position.set(x, y + .035 * s, z); ob.updateMatrix(); is.setMatrixAt(i, ob.matrix); ob.position.y = y + .075 * s; ob.updateMatrix(); ic.setMatrixAt(i, ob.matrix); col.setHSL(.085 + rnd() * .02, .45 + rnd() * .25, .82 + rnd() * .09); ic.setColorAt(i, col); is.setColorAt(i, col); });
  ic.castShadow = ic.receiveShadow = is.receiveShadow = true; scene.add(ic, is);
  // 움직이지 않는 물체를 재질별로 하나로 합쳐 가볍게
  scene.updateMatrixWorld(true);
  const groups = new Map(), gone = [];
  scene.traverse(e => { if (!e.isMesh || e.isInstancedMesh) return; const k = e.material.uuid + (e.castShadow ? 1 : 0) + (e.receiveShadow ? 1 : 0); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); });
  groups.forEach(L => {
    if (L.length < 2) { scene.attach(L[0]); return; }
    const G = L.map(e => { const g = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry.clone(); return g.applyMatrix4(e.matrixWorld); }), n = G.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
    [['position', 3], ['normal', 3], ['uv', 2]].forEach(([k, z]) => { const a = new Float32Array(n * z); let o = 0; G.forEach(g => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }); out.setAttribute(k, new THREE.BufferAttribute(a, z)); });
    const M1 = new THREE.Mesh(out, L[0].material); M1.castShadow = L[0].castShadow; M1.receiveShadow = L[0].receiveShadow; scene.add(M1); gone.push(...L);
  });
  gone.forEach(e => { e.parent.remove(e); e.geometry.dispose(); });
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

  const tags = [['house', '숙소', -6, 2.75, -4], ['link', '연결 통로', -.5, 2.35, -1.5], ['farm', '스마트팜 재배실', 6, 3.0, -4]].map(([id, t, x, y, z]) => { const el = document.createElement('span'); el.className = 'tag3'; el.textContent = t; box.appendChild(el); return { id, p: new THREE.Vector3(x, y, z), el }; });

  /* ---------- 시점 ---------- */
  const VIEWS = {
    all: { p: [-1.5, 17.6, 21], t: [0.5, 0, 0.2] },
    house: { p: [-5.2, 9.5, 11.5], t: [-6, 0.3, -0.35] },
    link: { p: [-0.3, 6.2, 8.6], t: [-0.5, 0.6, -0.2] },
    farm: { p: [4.6, 7.4, 12.2], t: [6.4, 0.4, 0] }
  };
  let fly = null;
  const go = (k, instant) => {
    if (window.__STAY3D_STILL) instant = true;
    const v = VIEWS[k];
    const to = { p: new THREE.Vector3(...v.p), t: new THREE.Vector3(...v.t) };
    to.p.sub(to.t).multiplyScalar(Math.max(1, (k === 'all' ? 1.62 : 1.3) / camera.aspect)).add(to.t); // 세로 화면에서도 다 보이게
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(to.p); controls.target.copy(to.t); fly = null; }
    else fly = { s: performance.now(), p0: camera.position.clone(), t0: controls.target.clone(), to };
    tags.forEach(o => o.el.classList.toggle('on', o.id === k));
    document.querySelectorAll('.views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k));
    wake();
  };
  const spinBtn = document.getElementById('spin');
  const setSpin = on => { controls.autoRotate = on; spinBtn.setAttribute('aria-pressed', on); wake(); };
  spinBtn.setAttribute('aria-pressed', controls.autoRotate);
  spinBtn.onclick = () => setSpin(!controls.autoRotate);
  document.querySelectorAll('.views button').forEach(b => b.onclick = () => { setSpin(false); go(b.dataset.v); });
  const zoom = f => { setSpin(false); const d = camera.position.clone().sub(controls.target); const L = THREE.MathUtils.clamp(d.length() * f, controls.minDistance, controls.maxDistance); camera.position.copy(controls.target).add(d.setLength(L)); wake(); };
  document.getElementById('zin').onclick = () => zoom(0.75);
  document.getElementById('zout').onclick = () => zoom(1.33);
  renderer.domElement.addEventListener('pointerdown', () => { if (controls.autoRotate) setSpin(false); fly = null; });

  /* ---------- 그리기 ---------- */
  let ready = false;
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (!ready) { ready = true; go('all', true); } wake(); };
  const v3 = new THREE.Vector3();
  const place = () => {
    const w = box.clientWidth, h = box.clientHeight;
    tags.forEach(o => { v3.copy(o.p).project(camera); const vis = v3.z < 1; o.el.style.display = vis ? '' : 'none'; o.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * w}px,${(-v3.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`; });
  };
  let visible = true, raf = 0, idle = 0;
  const frame = now => {
    raf = 0;
    if (fly) {
      const k = Math.min(1, (now - fly.s) / 900), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(fly.p0, fly.to.p, e); controls.target.lerpVectors(fly.t0, fly.to.t, e);
      if (k === 1) fly = null;
    }
    const moved = controls.update();
    renderer.render(scene, camera); place();
    idle = moved || fly || controls.autoRotate ? 0 : idle + 1;
    if (visible && idle < 30 && !window.__STAY3D_STILL) raf = requestAnimationFrame(frame);
  };
  function wake() { idle = 0; if (!raf && visible) raf = requestAnimationFrame(frame); }
  controls.addEventListener('change', wake);
  new ResizeObserver(size).observe(box);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }).observe(box);
  size();
  window.__stay3d = { camera, controls, scene, renderer, go, render: () => { controls.update(); renderer.render(scene, camera); place(); } };
})();

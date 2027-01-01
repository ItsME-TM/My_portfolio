/* The 3D world: a strip of Sri Lanka with one railway line running through it.
   Everything is built from simple shapes here, so there are no model files to load.
   createJourney(canvas) returns { setTarget(x), snap(), horn(), hit(event) }.
   x is the distance along the line. Each page section names its own x in data-x. */
(function () {
  "use strict";
  const T = window.THREE;

  // ---------- small helpers ----------
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  let seed = 7;
  const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  const noise = (x, z) =>
    0.5 + 0.25 * (Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2) + Math.sin(z * 0.13 + x * 0.045 + 1.7)) ;

  // Reads a value between keyframes: [[x, value], ...]. Values are numbers or arrays.
  function track(keys, x) {
    if (x <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (x <= keys[i][0]) {
        const [x0, a] = keys[i - 1], [x1, b] = keys[i];
        const t = smooth(x0, x1, x);
        return Array.isArray(a) ? a.map((v, k) => mix(v, b[k], t)) : mix(a, b, t);
      }
    }
    return keys[keys.length - 1][1];
  }
  const rgb = (hex) => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];

  // ---------- the route ----------
  const railZ = (x) => 5 * Math.sin(x / 60);
  const railAngle = (x) => -Math.atan((5 / 60) * Math.cos(x / 60));

  // Time of day along the line: dawn, noon, sunset, night
  const SKY = [
    [30, { top: 0x5f9fe0, low: 0xffcfa0, sun: 0xffe0b0, sunI: 2.5, amb: 1.5, night: 0, sunY: 9 }],
    [85, { top: 0x4d9fe8, low: 0xffe3b8, sun: 0xfff0d0, sunI: 2.7, amb: 1.7, night: 0, sunY: 20 }],
    [190, { top: 0x2f9be6, low: 0xc9ecf7, sun: 0xffffff, sunI: 3.0, amb: 1.9, night: 0, sunY: 42 }],
    [310, { top: 0x5b3f96, low: 0xff9a62, sun: 0xffa768, sunI: 2.6, amb: 1.25, night: 0.45, sunY: 8 }],
    [430, { top: 0x1d2a6e, low: 0xc96f8c, sun: 0xff9f9f, sunI: 1.5, amb: 1.15, night: 0.75, sunY: -2 }],
    [530, { top: 0x0a1238, low: 0x27407f, sun: 0x9fb9ff, sunI: 1.2, amb: 0.95, night: 1, sunY: -20 }],
  ].map(([x, k]) => [x, [...rgb(k.top), ...rgb(k.low), ...rgb(k.sun), k.sunI, k.amb, k.night, k.sunY]]);

  const GROUND = [
    [60, rgb(0x86bd4c)], [125, rgb(0x9fbb50)], [165, rgb(0xe2b765)], [225, rgb(0xdcb96b)],
    [285, rgb(0x8fb069)], [335, rgb(0x6fa560)], [395, rgb(0x3f9150)], [700, rgb(0x2f7f58)],
  ];
  const HILLS = [[60, 7], [150, 2], [240, 1.5], [340, 2], [420, 26], [500, 20], [600, 24], [700, 14]];
  const SEA = [[255, 0], [285, 1], [345, 1], [375, 0]];
  const LAGOON = [[140, 0], [165, 1], [225, 1], [250, 0]];

  // Camera: [how far ahead of the engine it looks, height, distance, look height, sideways offset]
  const CAMERA = [
    [30, [-5, 5, 42, 11.5, 10]], [85, [-7, 8, 36, 5, 5]], [190, [-7, 9, 40, 5.5, -8]],
    [310, [-8, 8, 52, 13, 6]], [430, [-7, 10, 40, 6.5, -6]], [540, [-10, 9, 46, 1, 0]],
    [600, [-9, 12, 46, 4, 8]], [660, [-4, 6, 34, 5.5, 10]],
  ];

  function groundY(x, z) {
    const d = z - railZ(x), a = Math.abs(d);
    const f = smooth(4, 18, a);
    let y = f * noise(x, z) * (d < 0 ? track(HILLS, x) * smooth(8, 75, a) + 0.5 : 0.9);
    if (d > 0) y -= 4 * track(SEA, x) * smooth(5, 11, d);
    else y -= 4 * track(LAGOON, x) * smooth(36, 46, a);
    return y;
  }

  window.createJourney = function (canvas, options) {
    const still = options.reducedMotion;
    const small = Math.min(innerWidth, innerHeight) < 600;
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.shadowMap.enabled = !small;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    scene.fog = new T.Fog(0xffffff, 55, 165);
    const camera = new T.PerspectiveCamera(35, 1, 1, 400);

    const mats = {};
    const mat = (c) => (mats[c] ||= new T.MeshLambertMaterial({ color: c, flatShading: true }));
    const glow = []; // materials that light up after dark
    const lit = (c, light) => {
      const m = new T.MeshLambertMaterial({ color: c, emissive: light, emissiveIntensity: 0 });
      glow.push(m);
      return m;
    };
    const glass = lit(0x27406b, 0xffd27a);
    const lamp = lit(0xfff1c4, 0xffdf9a);

    const add = (parent, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z); o.scale.set(sx, sy, sz);
      o.castShadow = o.receiveShadow = true;
      parent.add(o);
      return o;
    };
    const BOX = new T.BoxGeometry(1, 1, 1);
    const box = (p, m, x, y, z, w, h, d) => add(p, BOX, m, x, y + h / 2, z, w, h, d);
    const CONE4 = new T.ConeGeometry(0.72, 1, 4).rotateY(Math.PI / 4);
    const CYL = new T.CylinderGeometry(1, 1, 1, 12);

    // ---------- light ----------
    const hemi = new T.HemisphereLight(0xffffff, 0x6f7a4a, 1.5);
    const sun = new T.DirectionalLight(0xffffff, 2.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 40, bottom: -30, near: 1, far: 160 });
    sun.shadow.bias = -0.0012;
    scene.add(hemi, sun, sun.target);

    // ---------- land and water ----------
    {
      const g = new T.PlaneGeometry(880, 200, 300, 64).rotateX(-Math.PI / 2).translate(340, 0, -60);
      const p = g.attributes.position, c = [];
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), y = groundY(x, z);
        p.setY(i, y);
        let k = track(GROUND, x);
        const v = 0.9 + 0.2 * noise(x * 3, z * 4);
        if (y < -0.45) k = [0.93, 0.8, 0.55];
        c.push(...k.map((q) => Math.pow(q * v, 2.2)));
      }
      g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
      m.receiveShadow = true;
      scene.add(m);
    }
    const water = new T.Mesh(
      new T.PlaneGeometry(880, 200).rotateX(-Math.PI / 2).translate(340, -0.95, -60),
      new T.MeshLambertMaterial({ color: 0x39a9c9 })
    );
    scene.add(water);

    // ---------- repeated things ----------
    const dummy = new T.Object3D();
    // parts: [[geometry, material], ...]; spots: [[x, z, scale, yOffset?, turn?], ...]
    function scatter(parts, spots) {
      parts.forEach(([geo, m]) => {
        const inst = new T.InstancedMesh(geo, m, spots.length);
        spots.forEach(([x, z, s, y = 0, r = x * 7], i) => {
          dummy.position.set(x, groundY(x, z) + y, z);
          dummy.rotation.set(0, r, 0);
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        });
        inst.castShadow = inst.receiveShadow = true;
        inst.frustumCulled = false;
        scene.add(inst);
      });
    }
    const blocked = []; // [x0, x1, z0, z1] kept clear for buildings, relative to the rails
    const spots = (n, x0, x1, near, far, s0, s1, front = 0.3) => {
      const out = [];
      for (let tries = 0; out.length < n && tries < n * 20; tries++) {
        const x = rand(x0, x1), side = rand() < front ? 1 : -1;
        const d = side > 0 ? rand(6, 13) : -rand(near, far), z = railZ(x) + d;
        if (groundY(x, z) < -0.3) continue;
        if (blocked.some(([a, b, c, e]) => x > a && x < b && d > c && d < e)) continue;
        out.push([x, z, side > 0 ? s0 * 0.55 : rand(s0, s1)]);
      }
      return out;
    };

    // sleepers and rails
    {
      const s = [];
      for (let x = -90; x < 676; x += 1.1) s.push([x, railZ(x), 1, 0.06, railAngle(x)]);
      scatter([[new T.BoxGeometry(0.42, 0.16, 3), mat(0x6d5040)]], s);
      const r = [];
      for (let x = -90; x < 676; x += 3) r.push([x, railZ(x), 1, 0.2, railAngle(x)]);
      scatter([
        [new T.BoxGeometry(3.1, 0.14, 0.12).translate(0, 0, 0.85), mat(0xb9c0cc)],
        [new T.BoxGeometry(3.1, 0.14, 0.12).translate(0, 0, -0.85), mat(0xb9c0cc)],
        [new T.BoxGeometry(3.3, 0.24, 4).translate(0, -0.2, 0), mat(0xa39a8c)],
      ], r);
    }

    // one drooping palm frond crown, as a single geometry
    function fronds(n, len, droop, width) {
      const v = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (i % 2) * 0.2, c = Math.cos(a), s = Math.sin(a);
        const px = -s * width, pz = c * width;
        const mid = [c * len * 0.5, droop * 0.35, s * len * 0.5], tip = [c * len, -droop, s * len];
        v.push(0, 0, 0, mid[0] + px, mid[1], mid[2] + pz, mid[0] - px, mid[1], mid[2] - pz);
        v.push(...tip, mid[0] - px, mid[1], mid[2] - pz, mid[0] + px, mid[1], mid[2] + pz);
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      return g;
    }
    const leaf = (c) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide, flatShading: true });

    blocked.push([62, 108, -34, 0], [168, 216, -36, 0], [284, 342, -30, 0], [408, 452, -24, 0], [640, 690, -14, 0]);
    blocked.push([-34, 46, -24, 20]);
    blocked.push([45, 110, 0, 20], [170, 215, 0, 20], [412, 452, 0, 20], [642, 690, 0, 20]);

    // coconut palms: Gampaha and the coast
    scatter([
      [new T.CylinderGeometry(0.16, 0.3, 8, 6).translate(0, 4, 0), mat(0x9a7757)],
      [fronds(9, 3.6, 1.5, 0.5).translate(0, 8, 0), leaf(0x3f9a45)],
      [new T.IcosahedronGeometry(0.5, 0).translate(0, 7.7, 0), mat(0xd98a2b)],
    ], [...spots(110, -50, 150, 9, 60, 0.8, 1.35), ...spots(26, 250, 380, 8, 16, 0.7, 1, 0), ...spots(30, 560, 680, 10, 40, 0.8, 1.2)]);

    // palmyra palms: Jaffna
    scatter([
      [new T.CylinderGeometry(0.22, 0.34, 8.4, 6).translate(0, 4.2, 0), mat(0x54463c)],
      [new T.IcosahedronGeometry(1.5, 0).translate(0, 9, 0), mat(0x5c8f3f)],
      [fronds(12, 2.3, 0.5, 0.45).translate(0, 9, 0), leaf(0x77a84a)],
    ], spots(62, 150, 250, 9, 36, 0.75, 1.2, 0.25));

    // round trees: everywhere green, then rubber rows around Horana
    const tree = (c) => [
      [new T.CylinderGeometry(0.18, 0.26, 2.6, 5).translate(0, 1.3, 0), mat(0x7a5a43)],
      [new T.IcosahedronGeometry(1.7, 0).translate(0, 3.6, 0), mat(c)],
    ];
    scatter(tree(0x5fa845), [...spots(70, -60, 140, 12, 75, 0.8, 1.5), ...spots(40, 350, 400, 9, 60, 0.9, 1.5)]);
    scatter(tree(0x2f8a4e), spots(150, 440, 690, 12, 80, 0.9, 1.8, 0.12));
    {
      const rows = [];
      for (let r = 0; r < 9; r++) for (let x = 392; x < 482; x += 3.6) rows.push([x + (r % 2) * 1.8, railZ(x) - 25 - r * 5, 1.15]);
      scatter([
        [new T.CylinderGeometry(0.15, 0.2, 3.4, 5).translate(0, 1.7, 0), mat(0xc9bfae)],
        [new T.ConeGeometry(1.5, 3.4, 6).translate(0, 4.6, 0), mat(0x4fae57)],
      ], rows);
    }

    // small houses; their windows light up at night
    {
      const h = [...spots(16, -40, 62, 10, 40, 0.9, 1.2, 0), ...spots(9, 110, 150, 10, 34, 0.9, 1.2, 0),
        ...spots(12, 146, 168, 10, 30, 0.8, 1.1, 0), ...spots(34, 462, 690, 14, 60, 0.9, 1.3, 0)].map(([x, z, s]) => [x, z, s, 0, rand(-0.4, 0.4)]);
      scatter([
        [new T.BoxGeometry(4, 2.4, 3).translate(0, 1.1, 0), mat(0xfff1dc)],
        [new T.ConeGeometry(3.3, 1.7, 4).rotateY(Math.PI / 4).scale(1.1, 1, 0.85).translate(0, 3.1, 0), mat(0xd2593a)],
        [new T.BoxGeometry(0.7, 0.8, 0.1).translate(-1.1, 1.2, 1.53), glass],
        [new T.BoxGeometry(0.7, 0.8, 0.1).translate(1.1, 1.2, 1.53), glass],
        [new T.BoxGeometry(0.7, 1.5, 0.1).translate(0, 0.8, 1.53), mat(0x2f6f9f)],
      ], h);
    }

    // ---------- stations ----------
    const at = (x, d, r = 0) => {
      const g = new T.Group();
      g.position.set(x, d < -7 ? Math.max(groundY(x, railZ(x) + d), 0) : 0, railZ(x) + d);
      g.rotation.y = r;
      scene.add(g);
      return g;
    };
    const boards = [];
    function station(x, names) {
      const g = at(x, -4.6, railAngle(x));
      box(g, mat(0xcfc6b8), 0, 0, 0, 27, 0.9, 4.6);
      box(g, mat(0xffffff), 0, 0.9, 2.15, 27, 0.06, 0.25);
      box(g, mat(0xfff0d6), -4, 0.9, -0.9, 11, 2.9, 2.4);
      for (const i of [-3, -1, 1, 3]) box(g, i === 1 ? mat(0x8a3b2a) : glass, -4 + i * 1.35, i === 1 ? 0.9 : 1.7, 0.32, 1.1, i === 1 ? 2.1 : 1.2, 0.1);
      for (const i of [-10, -7, -4, -1, 2]) box(g, mat(0xffffff), i, 0.9, 1.7, 0.18, 2.9, 0.18);
      const roof = add(g, CONE4, mat(0xc44f35), -4, 4.7, 0, 13.4, 1.9, 5.8);
      roof.castShadow = true;
      for (const i of [5, 12.4]) { box(g, mat(0x33405f), i, 0.9, 1.2, 0.12, 3.4, 0.12); add(g, new T.SphereGeometry(0.26, 8, 6), lamp, i, 4.4, 1.2); }
      box(g, mat(0x8a5a3c), 3.4, 1.35, 0.2, 2, 0.14, 0.7);
      const cv = document.createElement("canvas");
      cv.width = 768; cv.height = 448;
      const tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      boards.push({ cv, tex, names });
      for (const i of [6.5, 11]) box(g, mat(0x33405f), i, 0.9, 0.55, 0.16, 6.6, 0.16);
      const face = new T.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0 });
      glow.push(face); face.userData.max = 0.55;
      add(g, new T.PlaneGeometry(5.5, 3.2), face, 8.75, 6.2, 0.7);
      box(g, mat(0x14235a), 8.75, 4.52, 0.6, 5.7, 3.36, 0.12);
    }
    function paintBoards() {
      boards.forEach(({ cv, tex, names }) => {
        const c = cv.getContext("2d");
        c.fillStyle = "#fffdf5"; c.fillRect(0, 0, 768, 448);
        c.strokeStyle = "#14235a"; c.lineWidth = 14; c.strokeRect(20, 20, 728, 408);
        c.fillStyle = "#14235a"; c.textAlign = "center"; c.textBaseline = "middle";
        [[names[0], 116, 104], [names[1], 228, 78], [names[2], 346, 122]].forEach(([t, y, s]) => {
          c.font = `700 ${s}px Yaldevi, "Noto Sans Tamil", sans-serif`;
          c.fillText(t, 384, y, 680);
        });
        tex.needsUpdate = true;
      });
    }
    station(78, ["ගම්පහ", "கம்பஹா", "Gampaha"]);
    station(186, ["යාපනය", "யாழ்ப்பாணம்", "Jaffna"]);
    station(304, ["කොළඹ", "கொழும்பு", "Colombo"]);
    station(424, ["හොරණ", "ஹொரணை", "Horana"]);
    paintBoards();
    if (document.fonts) {
      Promise.all([["700 90px Yaldevi", "Aග"], ['700 90px "Noto Sans Tamil"', "க"]].map((f) => document.fonts.load(...f)))
        .then(paintBoards, () => {}).then(wake);
    }

    // ---------- landmarks ----------
    { // school in Gampaha
      const g = at(91, -24);
      box(g, mat(0xfff4df), 0, 0, 0, 26, 6.4, 5);
      box(g, mat(0xe9d3ad), 0, 3.1, 2.55, 26, 0.3, 0.5);
      for (let i = -5; i <= 5; i++) for (const y of [0.9, 4]) box(g, i ? glass : mat(0x2c4f9e), i * 2.3, y, 2.5, 1.2, 1.5, 0.15);
      add(g, CONE4, mat(0xc9543a), 0, 7.5, 0, 28, 2.3, 7);
      box(g, mat(0xfff4df), 0, 0, 1.6, 5, 9, 4);
      add(g, CONE4, mat(0xc9543a), 0, 10.2, 1.6, 6.4, 2.4, 5.4);
      add(g, CYL, mat(0xffffff), 0, 7.6, 3.65, 0.9, 0.12, 0.9).rotation.x = Math.PI / 2;
      box(g, mat(0xffffff), 10, 0, 6, 0.14, 8, 0.14);
      box(g, mat(0xf0b323), 11.1, 6.6, 6, 2.1, 1.3, 0.06);
    }
    { // temple tower in Jaffna
      const g = at(205, -23);
      const c = [0xe8a13a, 0xd9573f, 0xf2c14e, 0x3d8fb0, 0xe8a13a, 0xd9573f];
      box(g, mat(0xfff0d6), 0, 0, 0, 22, 3, 9);
      for (let i = -5; i <= 5; i++) box(g, mat(i % 2 ? 0xd9573f : 0xffffff), i * 2, 0, 4.55, 2, 2.9, 0.15);
      let y = 3;
      c.forEach((k, i) => {
        const w = 8.6 - i * 1.15;
        box(g, mat(k), 0, y, 1, w, 2, w * 0.62);
        box(g, mat(0xfff0d6), 0, y + 1.8, 1, w + 0.3, 0.3, w * 0.62 + 0.3);
        for (let j = -1; j <= 1; j++) box(g, mat(0xfff0d6), j * w * 0.3, y + 0.3, 1 + w * 0.31, w * 0.13, 1.1, 0.25);
        y += 2.1;
      });
      for (const i of [-0.8, 0, 0.8]) add(g, new T.ConeGeometry(0.3, 1.3, 6), mat(0xf7cf4d), i, y + 0.6, 1);
      box(g, mat(0x3a2a24), 0, 0, 4.7, 2, 2.7, 0.2);
    }
    { // white domed university hall
      const g = at(178, -25);
      box(g, mat(0xffffff), 0, 0, 0, 17, 5.2, 6);
      for (let i = -3; i <= 3; i++) box(g, i ? glass : mat(0x7a4a32), i * 2.3, 0.9, 3, 1.1, 3, 0.15);
      box(g, mat(0xf1e6d2), 0, 5.2, 0, 17.8, 0.4, 6.8);
      add(g, CYL, mat(0xffffff), 0, 6.3, 0, 2.5, 1.6, 2.5);
      add(g, new T.SphereGeometry(2.6, 14, 8, 0, 6.283, 0, 1.571), mat(0xf6ecd9), 0, 7, 0);
      for (const i of [-7.2, 7.2]) add(g, new T.SphereGeometry(1.2, 10, 6, 0, 6.283, 0, 1.571), mat(0xf6ecd9), i, 5.6, 0);
    }
    { // Colombo skyline
      const cv = document.createElement("canvas");
      cv.width = 64; cv.height = 128;
      const c = cv.getContext("2d");
      c.fillStyle = "#000"; c.fillRect(0, 0, 64, 128);
      for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) if (rand() > 0.4) { c.fillStyle = rand() > 0.3 ? "#ffd58a" : "#fff"; c.fillRect(x, y, 4, 5); }
      const tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace;
      const towers = [0x8a6fb0, 0xd9788a, 0x5f6fb5, 0xf0a07a, 0xc9657f].map((k) => {
        const m = new T.MeshLambertMaterial({ color: k, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0 });
        m.userData.max = 1.1; glow.push(m);
        return m;
      });
      for (let i = 0; i < 46; i++) {
        const x = rand(262, 366), d = -rand(20, 66);
        if (Math.abs(x - 320) < 5 && d > -42) continue;
        const near = smooth(70, 20, -d);
        box(at(x, d), towers[i % 5], 0, -1, 0, rand(4, 7.5), rand(7, 25) * (0.6 + 0.4 * (1 - near)) * (1 - Math.abs(x - 314) / 110) + 3, rand(4, 7));
      }
      const g = at(320, -34); // Lotus Tower
      const stem = mat(0x3f9f78);
      add(g, new T.CylinderGeometry(0.9, 1.7, 25, 10), stem, 0, 12.5, 0);
      add(g, new T.CylinderGeometry(3.6, 0.9, 4, 12), mat(0x9a4fb5), 0, 26.5, 0);
      const petals = new T.MeshLambertMaterial({ color: 0xe06bb0, emissive: 0xd84fa8, emissiveIntensity: 0, flatShading: true });
      petals.userData.max = 0.6; glow.push(petals);
      add(g, new T.CylinderGeometry(2.1, 3.9, 3.4, 12), petals, 0, 30.1, 0);
      add(g, CYL, glass, 0, 28.5, 0, 3.95, 0.5, 3.95);
      add(g, new T.CylinderGeometry(0.1, 0.45, 9, 6), mat(0xf7e9ff), 0, 36, 0);
    }
    { // rubber works at Horana
      const g = at(437, -17);
      box(g, mat(0xe9dcc4), 0, 0, 0, 13, 4.2, 6);
      for (const i of [-4.3, 0, 4.3]) { add(g, CONE4, mat(0x4a7fa8), i, 5, 0, 4.6, 1.7, 6.8); box(g, glass, i, 1.4, 3, 2, 1.5, 0.12); }
      add(g, CYL, mat(0xb5553d), 7.6, 4.5, -1, 0.6, 9, 0.6);
    }

    // ---------- signals and the end of the line ----------
    const green = new T.MeshBasicMaterial({ color: 0x27e6b4 });
    [50, 150, 260, 380, 500, 664].forEach((x) => {
      const g = at(x, -3.1);
      box(g, mat(0x33405f), 0, 0, 0, 0.18, 5, 0.18);
      box(g, mat(0x1b2440), 0, 4.2, 0.1, 0.8, 1.8, 0.4);
      add(g, new T.SphereGeometry(0.27, 10, 8), green, 0, 4.7, 0.35);
      add(g, new T.SphereGeometry(0.24, 10, 8), mat(0x6b1f2b), 0, 5.5, 0.32);
    });
    {
      const g = at(677, 0, railAngle(677));
      box(g, mat(0xe5392d), 0, 0.9, 0, 0.6, 1, 3.8);
      box(g, mat(0xffffff), -0.1, 1.2, 0, 0.6, 0.4, 3.82);
      for (const i of [-1, 1]) box(g, mat(0x33405f), 0.5, 0, i, 0.3, 1.9, 0.3);
      box(at(676, -6), mat(0xcfc6b8), -14, 0, 0.6, 30, 0.9, 4.8);
      for (const i of [-24, -16, -8, 0]) { const p = at(676 + i, -6); box(p, mat(0x33405f), 0, 0.9, 0, 0.14, 4, 0.14); add(p, new T.SphereGeometry(0.34, 10, 8), lamp, 0, 5, 0); }
    }

    // ---------- the train ----------
    const navy = mat(0x1c3f9c), cream = mat(0xfff3dc), red = mat(0xe5392d), dark = mat(0x232a3d);
    const cars = [], wheels = [], CAR = 8.1;
    const wheelGeo = new T.CylinderGeometry(0.5, 0.5, 0.2, 10).rotateX(Math.PI / 2);
    const wheelMat = mat(0x3d4661);
    const roofGeo = new T.CylinderGeometry(1, 1, 1, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
    for (let n = 0; n < 5; n++) {
      const g = new T.Group(), b = new T.Group(), engine = n === 0;
      g.add(b);
      if (engine) {
        const s = new T.Shape();
        [[-3.8, 0], [4, 0], [4.35, 0.5], [4.15, 1.25], [3, 2.45], [-3.8, 2.45]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
        const nose = new T.ExtrudeGeometry(s, { depth: 2.5, bevelEnabled: false }).translate(0, 0, -1.25);
        add(b, nose, navy, 0, 0.75, 0);
        add(b, roofGeo, cream, -0.5, 3.15, 0, 6.5, 0.42, 1.22);
        const shield = box(b, glass, 3.72, 2.12, 0, 0.1, 1.25, 2.1);
        shield.rotation.z = 0.76;
        box(b, mat(0xffc629), 4.16, 0.95, 0, 0.35, 0.75, 2.3);
        for (const z of [-0.8, 0.8]) add(b, new T.SphereGeometry(0.2, 8, 6), lamp, 4.4, 1.55, z);
        for (const z of [-1.27, 1.27]) { box(b, glass, 2.1, 1.95, z, 1.1, 0.8, 0.06); for (const i of [-2.8, -1.5, -0.2]) box(b, glass, i, 1.95, z, 0.9, 0.8, 0.06); }
      } else {
        box(b, navy, 0, 0.75, 0, 7.6, 2.45, 2.5);
        add(b, roofGeo, cream, 0, 3.15, 0, 7.6, 0.42, 1.27);
        for (const z of [-1.27, 1.27]) {
          for (const i of [-2.1, -1.05, 0, 1.05, 2.1]) box(b, glass, i, 1.95, z, 0.78, 0.8, 0.06);
          for (const i of [-3.15, 3.15]) box(b, red, i, 0.95, z, 0.75, 1.9, 0.07);
        }
      }
      for (const z of [-1.27, 1.27]) box(b, cream, engine ? -0.1 : 0, 1.5, z, engine ? 7.4 : 5.4, 0.2, 0.05);
      box(b, dark, 0, 0.5, 0, 7, 0.3, 1.9);
      if (n < 4) box(b, dark, -4.05, 0.9, 0, 0.6, 1.7, 1.5);
      for (const i of [-2.9, -1.9, 1.9, 2.9]) for (const z of [-0.95, 0.95]) {
        const w = add(g, wheelGeo, wheelMat, i, 0.78, z);
        add(w, BOX, cream, 0, 0, z > 0 ? 0.11 : -0.11, 0.7, 0.12, 0.02);
        wheels.push(w);
      }
      scene.add(g);
      cars.push({ g, b });
    }
    const beam = new T.SpotLight(0xffe7ad, 0, 60, 0.34, 0.7, 1.1);
    scene.add(beam, beam.target);

    // ---------- sky ----------
    const disc = new T.Mesh(new T.CircleGeometry(9, 40), new T.MeshBasicMaterial({ color: 0xffffff, fog: false }));
    const moon = new T.Mesh(new T.CircleGeometry(5, 40), new T.MeshBasicMaterial({ color: 0xf6f1d8, fog: false, transparent: true }));
    scene.add(disc, moon);
    const clouds = new T.Group(), cloudMat = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35, flatShading: true, fog: false, transparent: true, opacity: 0.95 });
    for (let i = 0; i < 9; i++) {
      const g = new T.Group();
      for (let j = 0; j < 4; j++) {
        const m = new T.Mesh(new T.IcosahedronGeometry(1, 1), cloudMat);
        m.position.set(j * 3 - 4.5, rand(-0.4, 0.8), rand(-1, 1)); m.scale.set(rand(2.4, 3.6), rand(1, 2), 2);
        g.add(m);
      }
      g.position.set(i * 26, rand(27, 46), rand(-95, -75));
      clouds.add(g);
    }
    scene.add(clouds);
    const starMat = new T.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 });
    {
      const v = [];
      for (let i = 0; i < 420; i++) v.push(rand(-170, 170), rand(8, 110), -170);
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      const stars = new T.Points(g, starMat);
      stars.frustumCulled = false;
      moon.add(stars); // the sky travels with the camera
      stars.position.set(0, 0, 0);
    }

    // ---------- frame ----------
    let w = 0, h = 0, x = 30, target = 30, hop = -1, last = 0, frame = 0, time = 0;
    const root = document.documentElement.style;
    const css = (k, i) => `rgb(${k.slice(i, i + 3).map((v) => Math.round(v * 255)).join(",")})`;
    const color = (c, k, i) => c.setRGB(k[i], k[i + 1], k[i + 2], T.SRGBColorSpace);

    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // leave room for the page text: on the left on wide screens, below on phones
      if (w >= 900) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
      camera.updateProjectionMatrix();
      wake();
    }

    function draw(dt) {
      const before = x;
      x = still ? target : x + (target - x) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(target - x) < 0.002) x = target;
      const moved = x - before, speed = Math.min(Math.abs(moved) / Math.max(dt, 0.001) / 40, 1);
      time += still ? 0 : dt;
      if (hop >= 0) { hop += dt; if (hop > 2) hop = -1; }

      cars.forEach(({ g, b }, i) => {
        const cx = x - i * CAR;
        g.position.set(cx, 0, railZ(cx));
        g.rotation.y = railAngle(cx);
        const j = hop < 0 ? 0 : clamp((hop - i * 0.12) / 0.45, 0, 1);
        b.position.y = Math.sin(time * 9 + i * 2) * 0.035 * speed + Math.sin(j * Math.PI) * 0.9;
        b.rotation.x = Math.sin(time * 5 + i) * 0.012 * speed;
      });
      wheels.forEach((o) => (o.rotation.z -= moved / 0.5));

      const k = track(SKY, x), night = k[11];
      root.setProperty("--sky-top", css(k, 0));
      root.setProperty("--sky-low", css(k, 3));
      color(scene.fog.color, k, 3);
      color(sun.color, k, 6);
      color(hemi.color, k, 3); hemi.color.lerp(white, 0.5);
      sun.intensity = k[9]; hemi.intensity = k[10];
      glow.forEach((m) => (m.emissiveIntensity = night * (m.userData.max || 1)));
      starMat.opacity = smooth(0.6, 1, night);
      cloudMat.opacity = 0.95 - 0.8 * smooth(0.5, 1, night);

      const c = track(CAMERA, x), wide = w >= 900, far = wide ? 1 : clamp(2 - w / h, 1, 1.55);
      // the title sits above the train, the cards slide in below it
      if (!wide) camera.setViewOffset(w, h, 0, h * mix(-0.1, 0.17, smooth(32, 70, x)), w, h);
      const lookX = x + c[0] * (wide ? 1 : 0.45), z = railZ(lookX);
      camera.position.set(lookX + c[4], c[1] * far, z + c[2] * far);
      camera.lookAt(lookX, c[3], z);
      disc.position.set(lookX + 6, k[12], -140); color(disc.material.color, k, 6);
      moon.position.set(lookX + 18, mix(-30, 36, smooth(0.7, 1, night)), -142);
      moon.visible = night > 0.6;
      clouds.position.x = lookX - 100;
      clouds.children.forEach((g, i) => (g.position.x = ((i * 26 + 12 + time * 0.5 - lookX * 0.25) % 234 + 234) % 234));
      sun.target.position.set(lookX, 0, z);
      sun.position.set(lookX + 30, 44, z + 42);
      beam.intensity = night * 260;
      beam.position.set(x + 4.6, 2.2, railZ(x));
      beam.target.position.set(x + 20, 0, railZ(x + 20));
      beam.target.updateMatrixWorld();
      renderer.render(scene, camera);
    }
    const white = new T.Color(1, 1, 1);

    function loop(now) {
      frame = 0;
      const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
      last = now;
      draw(dt);
      if (!still && !document.hidden) frame = requestAnimationFrame(loop);
    }
    function wake() { if (!frame && w) { last = performance.now(); frame = requestAnimationFrame(loop); } }
    document.addEventListener("visibilitychange", wake);
    addEventListener("resize", resize);
    resize();

    const ray = new T.Raycaster(), p = new T.Vector2();
    return {
      setTarget(v) { if (v !== target) { target = v; wake(); } },
      snap() { x = target; wake(); },
      horn() { if (!still) hop = 0; },
      hit(e) {
        p.set((e.clientX / w) * 2 - 1, 1 - ((e.clientY - canvas.getBoundingClientRect().top) / h) * 2);
        ray.setFromCamera(p, camera);
        return ray.intersectObjects(cars.map((c) => c.g), true).length > 0;
      },
    };
  };
})();

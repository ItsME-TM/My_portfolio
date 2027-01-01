// The 3D room behind the page. Each page section has a spot in the room that the camera flies to.
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { siTypescript, siGo, siReact, siNestjs, siPostgresql, siDocker } from "simple-icons";
import portrait from "./assets/thushan-portrait.webp";
import { featured, jobs } from "./content.js";

// at: the point to look at. from: the direction to look from. size: metres that must fit in view (w, h). pin: where the label sits.
const SPOTS = {
  top: { at: [0, 1.25, 0], from: [11, 7.35, 13.5] },
  about: { at: [-2.4, 2.25, 0.95], from: [1, 0.12, 0.3], size: [1.7, 1.9], pin: [-2.4, 3.05, 0.95] },
  experience: { at: [0.95, 2.4, -2.45], from: [0.22, 0.05, 1], size: [2.2, 1.6], pin: [0.95, 3.02, -2.4] },
  projects: { at: [0.72, 1.18, -2.1], from: [0.12, 0.3, 1], size: [2.5, 1.7], pin: [1.2, 0.95, -1.35] },
  research: { at: [-2.2, 1.2, -0.95], from: [1, 0.3, 0.3], size: [1.9, 2.7], pin: [-2.2, 1.5, -0.95] },
  skills: { at: [-0.85, 0.42, 1.6], from: [0.3, 0.45, 1], size: [1.9, 1.5], pin: [-0.85, 1.1, 1.6] },
  contact: { at: [1.9, 0.8, 1.9], from: [0.35, 0.3, 1], size: [1.7, 2], pin: [1.9, 1.6, 2.1] },
};
const QUACKS = ["Quack. So, what did you expect it to do?", "Quack. Did you read the error message?", "Quack. It's always the cache.", "Quack. Works on my rug."];
const FOV = 22;
const SPREAD = 2 * Math.tan((FOV * Math.PI) / 360);

export default async function startRoom(canvas, { base, dark, still, onReady, pins, onPick, onLamp, onQuack }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(FOV, 1, 0.5, 120);

  const hemi = new T.HemisphereLight(0xffffff, 0xffc98a, 2.1);
  const sun = new T.DirectionalLight(0xfff1d6, 2.6);
  sun.position.set(5, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  const lamp = new T.PointLight(0xffb765, 0, 9, 1.6);
  lamp.position.set(-1.9, 2, 1.5);
  const glow = new T.PointLight(0x9fd8ff, 0, 5, 1.6);
  glow.position.set(0.6, 1.3, -1.2);
  scene.add(hemi, sun, lamp, glow);

  const targets = []; // things that react to a click; userData.key says what they do
  const add = (mesh, x, y, z, key) => {
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    if (key) { mesh.userData.key = key; targets.push(mesh); }
    scene.add(mesh);
    return mesh;
  };
  const box = (w, h, d, color, x, y, z, key) =>
    add(new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color, roughness: 0.9 })), x, y, z, key);
  const drawn = (w, h, draw) => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const picture = (src) => new Promise((ok, no) => Object.assign(new Image(), { onload() { ok(this); }, onerror: no, src }));

  // floor, walls, skirting, window
  box(5.4, 0.3, 5.4, 0xd98a4e, 0, -0.15, 0);
  for (let i = -5; i < 6; i++) box(0.02, 0.01, 5.2, 0xb96f38, i * 0.45 + 0.02, 0.001, 0.1);
  box(5.4, 3.3, 0.2, 0x3558d4, 0, 1.65, -2.6);
  box(0.2, 3.3, 5.4, 0x2c49b8, -2.6, 1.65, 0);
  box(5.2, 0.16, 0.05, 0xffffff, 0.1, 0.08, -2.48);
  box(0.05, 0.16, 5.2, 0xffffff, -2.48, 0.08, 0.1);
  box(1.3, 1.5, 0.08, 0xffffff, -1.45, 1.95, -2.48);
  const pane = box(1.1, 1.3, 0.02, 0x9fe3ff, -1.45, 1.95, -2.43);
  box(0.06, 1.3, 0.05, 0xffffff, -1.45, 1.95, -2.41);

  await Promise.all([document.fonts.load('40px "Bagel Fat One"', "A"), document.fonts.load('600 40px "Archivo Variable"', "A")]).catch(() => {});

  // a board with a note for each job
  box(1.95, 1.1, 0.06, 0xffffff, 0.95, 2.4, -2.47, "experience");
  const board = drawn(1024, 560, (g, w, h) => {
    g.fillStyle = "#e3a663"; g.fillRect(0, 0, w, h);
    ["#fff6df", "#ffd9ce", "#d6f1ff"].forEach((color, i) => {
      g.save();
      g.translate(185 + i * 327, 285 + (i % 2) * 14);
      g.rotate([-0.05, 0.03, -0.02][i]);
      g.fillStyle = "#0003"; g.fillRect(-137, -172, 284, 360);
      g.fillStyle = color; g.fillRect(-145, -180, 284, 360);
      g.fillStyle = "#1b2a6b"; g.textAlign = "center";
      g.font = '46px "Bagel Fat One"';
      ["Lead|Innovationz", "HR|system", "Sri Lanka|Telecom"][i].split("|").forEach((t, n) => g.fillText(t, -3, -30 + n * 52, 262));
      g.font = '600 30px "Archivo Variable"';
      g.fillText(jobs[i].when.match(/\d{4}$/)[0], -3, 110);
      g.fillStyle = "#ff6b4a"; g.beginPath(); g.arc(-3, -148, 17, 0, 7); g.fill();
      g.restore();
    });
  });
  add(new T.Mesh(new T.PlaneGeometry(1.83, 0.98), new T.MeshStandardMaterial({ map: board, roughness: 0.9 })), 0.95, 2.4, -2.435, "experience");

  // toy blocks with the tools I use most
  const block = (icon, bg, fg, x, y, z, turn) => {
    const face = drawn(256, 256, (g) => {
      g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
      g.fillStyle = bg; g.fillRect(20, 20, 216, 216);
      g.translate(56, 56); g.scale(6, 6); g.fillStyle = fg; g.fill(new Path2D(icon.path));
    });
    const b = add(new T.Mesh(new RoundedBoxGeometry(0.38, 0.38, 0.38, 3, 0.035), new T.MeshStandardMaterial({ map: face, roughness: 0.7 })), x, y + 0.19, z, "skills");
    b.rotation.y = turn;
    b.castShadow = true;
  };
  block(siTypescript, "#3178c6", "#fff", -1.3, 0, 1.55, 0.25);
  block(siGo, "#00add8", "#fff", -0.86, 0, 1.62, 0.02);
  block(siReact, "#14182b", "#61dafb", -0.42, 0, 1.56, -0.2);
  block(siNestjs, "#e0234e", "#fff", -1.08, 0.38, 1.58, 0.14);
  block(siPostgresql, "#4169e1", "#fff", -0.64, 0.38, 1.6, -0.1);
  block(siDocker, "#1d63ed", "#fff", -0.12, 0, 1.95, -0.5);

  // portrait on the wall
  box(0.06, 1.15, 1.1, 0xffffff, -2.46, 2.3, 0.95, "about");
  const photo = await new T.TextureLoader().loadAsync(portrait);
  photo.colorSpace = T.SRGBColorSpace;
  photo.anisotropy = 8;
  const face = add(new T.Mesh(new T.PlaneGeometry(0.94, 0.96), new T.MeshStandardMaterial({ map: photo, roughness: 0.7 })), -2.42, 2.3, 0.95, "about");
  face.rotation.y = Math.PI / 2;

  // furniture
  const loader = new GLTFLoader().setPath(base);
  const put = async (file, x, y, z, turn = 0, scale = 1, key) => {
    const o = (await loader.loadAsync(file + ".glb")).scene;
    o.position.set(x, y, z);
    o.rotation.y = turn;
    o.scale.setScalar(scale);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.userData.key = key; } });
    scene.add(o);
    targets.push(o);
    return o;
  };
  const K = "kaykit-furniture/", Y = "tiny-treats/", LEFT = Math.PI / 2;
  const [bookcase, duck] = await Promise.all([
    put(Y + "bookcase", -2.45, 0, -0.95, LEFT, 1, "research"),
    put(Y + "rubber-duck", 0.45, 0.02, 1.2, 0.5, 2.1, "duck"),
    put(K + "desk-large-decorated", 0.95, 0, -2.45, 0, 1, "projects"),
    put(K + "desk-chair-b", 1.15, 0, -0.5, 2.75, 1, "projects"),
    put(Y + "teddy-bear", -2.4, 2.15, -1.1, LEFT, 0.8, "research"),
    put(Y + "armchair", -2.3, 0, 0.75, LEFT + 0.15, 0.85, "about"),
    put(Y + "floor-lamp", -2.45, 0, 2.1, LEFT, 0.95, "lamp"),
    put(Y + "rug-large", 0.3, 0.005, -0.3, 0, 0.9),
    put(Y + "monstera", 1.85, 0, 0.5, -0.5, 0.6),
    put(Y + "mailbox", 1.9, 0, 1.75, 0, 0.95, "contact"),
  ]);

  // fill the bookcase: find each shelf by looking straight down through it
  bookcase.updateMatrixWorld(true);
  const colors = [0xff6b4a, 0xffb627, 0x9fe3ff, 0xffffff, 0x2fb37a, 0xf28db2];
  new T.Raycaster(new T.Vector3(-2.28, 2.1, -0.95), new T.Vector3(0, -1, 0))
    .intersectObject(bookcase, true)
    .filter((hit) => hit.face.normal.y > 0.9 && hit.point.y < 1.85)
    .forEach(({ point: { y } }, shelf) => {
      let z = -1.38;
      for (let i = 0; z < -0.62 - (shelf % 2) * 0.2; i++) {
        const thick = 0.06 + ((i * 7 + shelf * 3) % 4) * 0.014;
        const tall = 0.24 + ((i * 5 + shelf) % 3) * 0.02;
        box(0.2, tall, thick, colors[(i * 5 + shelf * 2) % 6], -2.2, y + tall / 2, z + thick / 2, "research").castShadow = true;
        z += thick + 0.006;
      }
    });

  // the two monitors: corners of their glass in the desk model, bottom left first, anticlockwise
  const glass = (corners, map) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(corners.flatMap(([x, y, z]) => [x * 0.7, y * 0.7, z * 0.7 + 0.5345]), 3));
    g.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    return add(new T.Mesh(g, new T.MeshBasicMaterial({ map, toneMapped: false })), 0.95, 0, -2.45, "projects");
  };
  const shots = await Promise.all(featured.map(async (p) => {
    const img = await picture(p.image);
    return drawn(1024, 585, (g, w, h) => { const t = (w * img.height) / img.width; g.drawImage(img, 0, (h - t) * 0.3, w, t); });
  }));
  const screen = glass([[-0.268, 1.287, -0.435], [1.039, 1.287, -0.406], [1.042, 2.023, -0.536], [-0.265, 2.023, -0.565]], shots[0]);
  glass([[-1.829, 1.287, -0.247], [-0.533, 1.287, -0.427], [-0.551, 2.023, -0.556], [-1.847, 2.023, -0.376]], drawn(1024, 585, (g, w, h) => {
    g.fillStyle = "#14182b"; g.fillRect(0, 0, w, h);
    const ink = ["#ff8a6e", "#ffb627", "#9fe3ff", "#8ee6b8", "#f2a7c6"];
    for (let r = 0; r < 12; r++) {
      let x = 50 + [0, 1, 2, 2, 3, 2, 1, 0, 1, 2, 1, 0][r] * 44;
      for (let i = 0; i < 2 + ((r * 5) % 3); i++) { const len = 60 + ((r * 67 + i * 91) % 150); g.fillStyle = ink[(r * 3 + i * 2) % 5]; g.beginPath(); g.roundRect(x, 42 + r * 43, len, 17, 8); g.fill(); x += len + 22; }
    }
  }));

  // camera: everything eases towards `goal`; frames are drawn only while something moves
  const now = { at: new T.Vector3(), dir: new T.Vector3(), dist: 1, sx: 0, sy: 0, night: 0, turn: 0 };
  const goal = { at: new T.Vector3(), dir: new T.Vector3(), dist: 1, sx: 0, sy: 0, night: 0, turn: 0 };
  let section = "top", W = 1, H = 1, frame = 0, last = 0, quack = 0;
  const v = new T.Vector3(), up = new T.Vector3(0, 1, 0);

  function aim() {
    const wide = W > 900, s = SPOTS[section];
    goal.at.set(...s.at);
    goal.dir.set(...s.from).normalize();
    if (section === "top") {
      goal.dist = wide ? Math.max(19.2, 30.5 / (W / H)) : Math.max(19.2, 17.6 / (W / H));
      goal.sx = wide ? 0.17 : 0;
      goal.sy = 0;
      if (!wide) {
        // centre the room between the intro text and the bottom menu
        const text = document.querySelector("#top > div"), free = innerHeight - 64;
        const top = text.offsetTop + text.offsetHeight, tall = (15.8 / goal.dist) * H;
        goal.sy = Math.max(top + tall / 2, (top + free) / 2) / H - 0.515;
      }
    } else {
      // on wide screens the text takes the left half, on phones the lower half
      const [fw, fh] = wide ? [0.46, 0.76] : [0.94, 0.36];
      goal.dist = Math.max(s.size[0] / (SPREAD * (W / H) * fw), s.size[1] / (SPREAD * fh));
      goal.sx = wide ? 0.25 : 0;
      goal.sy = wide ? 0.03 : -0.23;
      goal.turn = 0;
    }
  }
  function draw(time) {
    const step = still ? 1 : 1 - Math.exp(-Math.min(0.05, (time - last) / 1000 || 0.016) * 4.5);
    last = time;
    let left = now.at.distanceTo(goal.at) + now.dir.distanceTo(goal.dir);
    now.at.lerp(goal.at, step);
    now.dir.lerp(goal.dir, step).normalize();
    for (const k of ["dist", "sx", "sy", "night", "turn"]) { left += Math.abs(goal[k] - now[k]); now[k] += (goal[k] - now[k]) * step; }

    const n = now.night;
    hemi.intensity = 2.1 - 1.5 * n;
    sun.intensity = 2.6 - 2.45 * n;
    lamp.intensity = 26 * n;
    glow.intensity = 9 * n;
    face.material.color.setScalar(1 - 0.72 * n); // the lamp is right beside it
    pane.material.color.setRGB(0.35 - 0.3 * n, 0.77 - 0.7 * n, 1 - 0.75 * n);

    cam.position.copy(now.at).addScaledVector(v.copy(now.dir).applyAxisAngle(up, now.turn), now.dist);
    cam.lookAt(now.at);
    cam.setViewOffset(W, H, -now.sx * W, -now.sy * H, W, H);
    cam.updateMatrixWorld();
    renderer.render(scene, cam);
    for (const [key, el] of Object.entries(pins)) {
      if (!el) continue;
      key === "duck" ? v.copy(duck.position).setY(0.72) : v.set(...SPOTS[key].pin);
      v.project(cam);
      const half = el.offsetWidth / 2 + 8;
      const x = Math.max(half, Math.min(W - half, ((v.x + 1) / 2) * W));
      el.style.transform = `translate(${x}px,${((1 - v.y) / 2) * H}px) translate(-50%,-100%)`;
    }
    frame = left > 0.0015 ? requestAnimationFrame(draw) : 0;
  }
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    aim();
    wake();
  }

  // click things, drag to look around
  const ray = new T.Raycaster(), mouse = new T.Vector2();
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / W) * 2 - 1, 1 - ((e.clientY - r.top) / H) * 2);
    ray.setFromCamera(mouse, cam);
    return ray.intersectObjects(targets)[0]?.object.userData.key;
  };
  let down = null;
  const on = {
    pointerdown(e) { down = { x: e.clientX, y: e.clientY, turn: goal.turn }; },
    pointermove(e) {
      if (e.buttons && down) {
        if (section === "top") { goal.turn = Math.max(-0.55, Math.min(0.6, down.turn - (e.clientX - down.x) * 0.004)); wake(); }
      } else if (e.pointerType === "mouse") canvas.style.cursor = pick(e) ? "pointer" : section === "top" ? "grab" : "";
    },
    click(e) {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
      const key = pick(e);
      if (key === "lamp") onLamp();
      else if (key === "duck") onQuack(QUACKS[quack++ % QUACKS.length]);
      else if (key) onPick(key);
      wake();
    },
  };
  for (const k in on) canvas.addEventListener(k, on[k]);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  resize();
  goal.night = dark ? 1 : 0;
  // open a little further out, then settle
  Object.assign(now, { night: dark ? 1 : 0, dist: goal.dist * 1.25, sx: goal.sx, sy: goal.sy, turn: -0.4 });
  now.at.copy(goal.at);
  now.dir.copy(goal.dir);
  onReady();

  return {
    go(key) { if (key !== section) { section = key; aim(); wake(); } },
    night(on) { goal.night = on ? 1 : 0; wake(); },
    show(i) { if (screen.material.map !== shots[i]) { screen.material.map = shots[i]; wake(); } },
    wake,
    stop() { cancelAnimationFrame(frame); ro.disconnect(); for (const k in on) canvas.removeEventListener(k, on[k]); renderer.dispose(); },
  };
}

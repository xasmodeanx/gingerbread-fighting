import * as T from "../vendor/three.module.min.js";
import {
  group,
  ball,
  box,
  peak,
  line,
  bake,
  gift,
  character,
  toy,
  red,
  gold,
  cream,
  mint,
  blue,
  brown,
} from "./art.mjs";
import { near, spots } from "./game.mjs";
// GF-REQ-002, GF-REQ-003, GF-REQ-005. All views share a world. Rendering never advances gameplay.
const tau = Math.PI * 2;
/** Make the forest, snow banks, candy fence and gingerbread houses. */
function village(scene) {
  const bg = group(scene),
    cottage = group(scene, 6.8, 0, -5.2),
    pieces = [];
  const snow = 0xe1f5ff;
  box(bg, 0xd3eaff, 0, -0.22, 0, 90, 0.4, 60);
  for (let i = -13; i <= 13; i++) {
    const z = -13 + Math.cos(i * 3) * 2,
      x = i * 1.7,
      h = 3 + ((i * i) % 11) * 0.51;
    ball(bg, snow, x, -0.78, z + 3, 5, 2.5, 4);
    for (let j = 0; j < 3; j++) {
      peak(bg, 0x25607e, x, h * (0.45 + j * 0.228), z, 2 - j * 0.33, h * 0.57);
      peak(bg, snow, x, h * (0.52 + j * 0.228), z, 1.83 - j * 0.33, h * 0.53);
    }
  }
  for (const k of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const h =
        k === 1 && !i
          ? cottage
          : group(bg, k * (6.8 + i * 4.8), 0, -5.2 + (i % 2) * 1.8);
      h.rotation.y = -k * 0.32;
      box(h, brown, 0, 1.46, 0, 3.8, 2.9, 2.8);
      for (const side of [-1, 1]) {
        box(h, cream, side * 1.12, 3.38, 0, 2.9, 0.31, 3.58).rotation.z =
          -side * 0.548;
        box(h, 0xffb035, side * 1.13, 1.53, 1.421, 0.85, 1, 0.12);
        box(h, cream, side * 1.13, 1.53, 1.505, 1, 0.067, 0.066);
        box(h, cream, side * 1.13, 1.53, 1.505, 0.073, 1.08, 0.066);
      }
      box(h, red, 0, 1, 1.43, 1, 2, 0.1);
      for (let j = 0; j < 9; j++)
        ball(h, [red, gold, mint][j % 3], (j - 4) * 0.49, 2.76, 1.54, 0.114);
    }
    for (let j = 0; j < 12; j++) {
      const x = k * 7.35,
        z = j - 2;
      box(bg, red, x, 0.45, z, 0.18, 0.9, 0.18);
      ball(bg, cream, x, 0.913, z, 0.165);
      box(bg, cream, x, 0.51, z, 0.198, 0.16, 1.09);
    }
  }
  bake(cottage);
  bake(bg);
  for (let i = 0; i < 22; i++)
    pieces.push(
      box(scene, [brown, cream, red][i % 3], 0, 0, 0, 0.42, 0.47, 0.35),
    );
  const fir = group(scene, 0, 0, -2.45);
  box(fir, brown, 0, 1, 0, 0.65, 2, 0.65);
  for (let j = 0; j < 4; j++) {
    const y = 1.16 + j * 1.22,
      r = 3.18 - j * 0.56;
    peak(
      fir,
      [0x026452, 0x078864, 0x12a276, 0x21b37b][j],
      0,
      y + 1.47,
      0,
      r,
      2.94,
    );
    peak(fir, snow, 0, y + 1.65, 0, r * 0.91, 2.78);
  }
  bake(fir);
  const strand = group(scene);
  for (let j = -22; j <= 22; j++) {
    const x = j * 0.55,
      y = 5.65 + 0.82 * Math.cos(x * 0.7);
    if (j < 22)
      line(
        strand,
        0x30315a,
        [
          [x, y, -5],
          [x + 0.55, 5.65 + 0.82 * Math.cos((x + 0.55) * 0.7), -5],
        ],
        0.022,
      );
    ball(
      strand,
      [red, gold, cream, blue, mint][(j + 25) % 5],
      x,
      y - 0.12,
      -5,
      0.097,
      0.15,
      0.097,
    );
  }
  bake(strand);
  return { cottage, pieces };
}
/** Render Snowfall as one point cloud behind the controls. */
function flakes(scene) {
  const pos = [];
  for (let j = 0; j < 860; j++)
    pos.push(
      Math.random() * 34 - 17,
      Math.random() * 17,
      Math.random() * 25 - 16,
    );
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  const snow = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 0.049,
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
    }),
  );
  scene.add(snow);
  return snow;
}
/** One renderer with two scissor rectangles. Position cameras using CSS pixels. */
export function world(canvas, s) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.1, 65);
  scene.fog = new T.FogExp2(0x85b0f1, 0.041);
  scene.add(new T.HemisphereLight(0xfffaff, 0xffd9f2, 1.93));
  const key = new T.DirectionalLight(0xffedd6, 2.03);
  key.position.set(-6, 10, 5);
  scene.add(key);
  const { cottage, pieces } = village(scene);
  const snow = flakes(scene),
    rigs = [0, 1, 2].map((i) => character(scene, i));
  const presents = spots.map((_, i) => gift(scene, i));
  const rings = [red, blue].map((c) => {
    const m = new T.Mesh(
      new T.TorusGeometry(0.765, 0.064, 8, 36),
      new T.MeshBasicMaterial({ color: c }),
    );
    m.rotation.x = Math.PI / 2;
    scene.add(m);
    return m;
  });
  const arrow = peak(scene, gold, 0, 0, 0, 0.22, 0.43);
  arrow.rotation.z = Math.PI;
  const shadows = [...presents, ...rigs].map(() => {
    const m = new T.Mesh(
      new T.CircleGeometry(1, 28),
      new T.MeshBasicMaterial({
        color: 0x394581,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    scene.add(m);
    return m;
  });
  const ornaments = [],
    reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w,
    h,
    elapsed = 0,
    prev = "",
    count = 0;
  const reveals = Array.from({ length: 2 }, () =>
    ["Coal", "Train", "Bear", "Star"].map((name) => ({
      name,
      a: bake(toy(scene, name)),
    })),
  );
  /** Add each toy once, keeping a bounded forest of ornaments on screen. */
  function decorate() {
    while (count < s.tree.length) {
      if (ornaments.length === 24) {
        const old = ornaments.pop();
        scene.remove(old);
        old.children[0].geometry.dispose();
      }
      const i = ornaments.length,
        j = i % 4,
        angle =
          [0, -0.52, 0.52, -1, 1, 0.27][Math.floor(i / 4)] + (j % 2 ? 0.14 : 0);
      const radius = 2.99 - j * 0.563;
      const a = bake(toy(scene, s.tree[count++]));
      a.position.set(
        Math.sin(angle) * radius,
        1.445 + 1.217 * j,
        -2.45 + Math.cos(angle) * radius,
      );
      a.rotation.y = angle;
      a.scale.setScalar(0.91);
      ornaments.push(a);
    }
  }
  /** Draw the current menu, chase, fight, or prize view from a shared state. */
  return function draw(page, g, t, wearer) {
    if (w !== innerWidth || h !== innerHeight) {
      w = innerWidth;
      h = innerHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, 1700 / w));
      renderer.setSize(w, h, false);
    }
    if (reduced) t = 0;
    snow.position.y = -((t * 0.48) % 8);
    snow.rotation.y = 0.03 * Math.sin(t * 0.4);
    decorate();
    const play = page === "play",
      shop = page === "shop",
      tree = page === "tree",
      result = page === "result",
      wide = w / h > 1.14;
    const battle = play && g.phase === "fight";
    if (page !== prev) {
      prev = page;
      elapsed = t;
    }
    const dt = reduced ? 2 : t - elapsed;
    const burst = result && g.battle && dt < 1.7 && !reduced;
    cottage.visible = !burst;
    pieces.forEach((a, i) => {
      a.visible = burst;
      if (burst) {
        a.position.set(
          5.8 + Math.sin(i * 9) * dt * 6,
          1.5 + (5 + (i % 4)) * dt - 5 * dt * dt,
          -5.2 + Math.cos(i) * dt * 4,
        );
        a.rotation.z = i + dt * 6;
      }
    });
    reveals.forEach((list, i) =>
      list.forEach(({ a, name }) => {
        a.visible = result && g.prizes[i] === name;
        if (a.visible) {
          a.position.set(
            (i - (g.prizes.length - 1) / 2) * 1.05,
            2.92 + Math.sin(t * 3) * 0.11 + Math.min(0, dt * 6 - 2),
            3.1,
          );
          a.rotation.y = Math.sin(t * 2) * 0.42;
          a.scale.setScalar(1.17);
        }
      }),
    );
    const cast = play
      ? g.players.map((p, i) => (p.ai ? 2 : i))
      : shop
        ? [wearer]
        : tree || result
          ? []
          : [0, 2, 1];
    rigs.forEach((a, id) => {
      const i = cast.indexOf(id),
        o = a.root;
      o.visible = i >= 0;
      if (!o.visible) return;
      const p = play ? g.players[i] : null;
      const joy = Math.sin(3 * t + i),
        walk = p?.moving ? Math.sin(12 * t) : 0;
      if (play) {
        o.position.set(p.x, 0, p.z);
        o.rotation.y = p.face;
      } else if (shop) {
        o.position.set(0, 0, 3);
        o.rotation.y = Math.sin(t * 1.3) * 0.47;
      } else {
        o.position.set([-0.91, 1.49, 0.35][i], 0, [2.32, 1.89, 1.18][i]);
        o.rotation.y = [0.29, -0.38, -0.1][i];
      }
      o.scale.setScalar(!play && !shop && id === 2 ? 1.24 : play ? 0.75 : 1);
      a.body.position.y = 0.018 + Math.abs(walk) * 0.115 + joy * 0.015;
      if (battle && p.swing > 0)
        o.position.x +=
          Math.sign(-p.x) * 0.38 * Math.sin((p.swing / 0.24) * Math.PI);
      a.body.rotation.z = walk * 0.095 + (!play ? joy * 0.045 : 0);
      a.extras.forEach(
        (e, j) =>
          (e.visible =
            (shop || g?.mode === "fight" || j < 2) && s.gear[id].includes(j)),
      );
      for (let j = 0; j < 2; j++) {
        const sign = j ? 1 : -1;
        a.arms[j].rotation.z = sign * (play ? 0.04 : 0.62 + joy * 0.22);
        a.arms[j].rotation.y = p?.swing > 0 ? -sign * 1.5 : walk * 0.31;
        a.feet[j].rotation.x = walk * sign * 0.84;
      }
    });
    presents.forEach((a, i) => {
      a.visible = !shop && !tree && !result && !battle;
      const [x, z] = spots[i];
      a.position.set(
        play ? x : (i - 2.5) * 1.24,
        0,
        play ? z : i === 0 || i === 5 ? 2.3 : 0.13,
      );
      a.rotation.y = play ? 0 : (i - 2.5) * 0.28;
      a.scale.setScalar(play ? 0.88 : 0.74);
    });
    shadows.forEach((m, i) => {
      const a = i < 6 ? presents[i] : rigs[i - 6].root;
      m.visible = a.visible;
      m.position.set(a.position.x, 0.002, a.position.z);
      m.scale.set(0.72 * a.scale.x, 0.43 * a.scale.x, 1);
    });
    const n = play ? g.n : 1;
    renderer.setScissorTest(true);
    for (let i = 0; i < n; i++) {
      const width = w / n,
        aspect = width / h;
      renderer.setScissor(i * width, 0, width, h);
      renderer.setViewport(i * width, 0, width, h);
      camera.aspect = aspect;
      camera.fov = 48;
      camera.clearViewOffset();
      arrow.visible = false;
      if (n === 2 && !battle)
        for (let j = 0; j < 2; j++) {
          rigs[j].root.visible = j === i;
          shadows[j + 6].visible = j === i;
        }
      rings.forEach((m, j) => {
        m.visible = false;
        if (play && !battle && j !== i && j < g.n && g.players[j].pick >= 0) {
          const id = g.players[j].pick;
          m.visible = true;
          m.position.set(spots[id][0], 0.065, spots[id][1]);
        }
        if (play && !battle && j === i) {
          const p = g.players[j],
            id = p.pick >= 0 ? p.pick : near(g, p);
          if (id >= 0) {
            m.visible = true;
            m.position.set(spots[id][0], 0.09, spots[id][1]);
            arrow.visible = true;
            arrow.position.set(
              spots[id][0],
              1.37 + 0.08 * Math.sin(t * 6),
              spots[id][1],
            );
          }
        }
      });
      if (battle) {
        const side = i === 1 && !g.team ? -1 : 1;
        camera.position.set(
          g.team ? 2.65 : -side * 1.54,
          g.team ? 2.55 : 1.82,
          1.74 + Math.max(4, 4 / aspect),
        );
        camera.lookAt(0, 0.84, 1.74);
      } else if (play) {
        const p = g.players[i];
        camera.position.set(p.x, 4.35, p.z + 3.66);
        camera.lookAt(p.x, 0.64, p.z - 1.04);
      } else if (tree || result) {
        camera.position.set(0, 4, 8);
        camera.lookAt(0, 3.55, -2);
        camera.setViewOffset(
          w,
          h,
          wide ? -w * 0.215 : 0,
          wide ? 0 : h * 0.28,
          w,
          h,
        );
      } else {
        camera.position.set(
          0,
          shop ? 1.7 : 1.84,
          shop
            ? wide
              ? 6.66
              : 10.5
            : wide
              ? Math.max(7.27, 2 + 9.7 / aspect)
              : 2 + Math.max(6.5, 6.25 / aspect),
        );
        camera.lookAt(0, shop ? 1.23 : 1.48, 2);
        camera.setViewOffset(
          w,
          h,
          wide ? -w * 0.195 : 0,
          wide ? h * 0.032 : shop ? h * 0.288 : h * 0.034,
          w,
          h,
        );
      }
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
  };
}

import * as T from "../vendor/three.module.min.js";
// GF-REQ-002, GF-REQ-005, GF-REQ-007. Cookie-cut shapes in metres, front toward +Z.
export const red = 0xf52d45,
  cream = 0xfff5db,
  gold = 0xffb421,
  brown = 0xbb5727,
  ink = 0x391c2c,
  mint = 0x1ad9a6,
  blue = 0x36b7ff;
export function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
const materials = new Map();
function solid(o, geo, c, x, y, z) {
  if (!materials.has(c))
    materials.set(c, new T.MeshLambertMaterial({ color: c }));
  const m = new T.Mesh(geo, materials.get(c));
  o.add(m);
  m.position.set(x, y, z);
  return m;
}
const sphere = new T.SphereGeometry(1, 16, 12),
  block = new T.BoxGeometry(),
  cone = new T.ConeGeometry(1, 1, 20);
export function ball(o, c, x, y, z, w, h = w, d = w) {
  const m = solid(o, sphere, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function box(o, c, x, y, z, w, h, d) {
  const m = solid(o, block, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function peak(o, c, x, y, z, w, h) {
  const m = solid(o, cone, c, x, y, z);
  m.scale.set(w, h, w);
  return m;
}
export function line(o, c, points, r) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  return solid(
    o,
    new T.TubeGeometry(path, points.length * 3, r, 7, false),
    c,
    0,
    0,
    0,
  );
}
const bakedMat = new T.MeshLambertMaterial({ vertexColors: true });
/** Bake rigid parts into a single colored mesh per joint to reduce mobile draw calls. */
export function bake(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    pos = [],
    norm = [],
    col = [],
    idx = [];
  const v = new T.Vector3();
  root.traverse((m) => {
    if (!m.isMesh) return;
    const mat = inv.clone().multiply(m.matrixWorld),
      normal = new T.Matrix3().getNormalMatrix(mat);
    const { position, normal: n } = m.geometry.attributes,
      offset = pos.length / 3;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mat);
      pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyNormalMatrix(normal);
      norm.push(v.x, v.y, v.z);
      const { r, g, b } = m.material.color;
      col.push(r, g, b);
      if (!m.geometry.index) idx.push(offset + i);
    }
    if (m.geometry.index)
      for (const i of m.geometry.index.array) idx.push(offset + i);
  });
  const geo = new T.BufferGeometry();
  for (const [name, data] of [
    ["position", pos],
    ["normal", norm],
    ["color", col],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(data, 3));
  geo.setIndex(idx);
  root.clear();
  root.add(new T.Mesh(geo, bakedMat));
  return root;
}
/** A toy uses the same model for the reveal and tree. */
export function toy(o, name) {
  const a = group(o);
  if (name === "Coal") {
    for (const x of [-0.14, 0.14])
      box(a, 0x29243c, x, 0, 0, 0.44, 0.45, 0.45).rotation.set(0.2, x, 0.4);
  } else if (name === "Star") {
    const path = new T.Shape();
    for (let j = 0; j < 10; j++) {
      const b = (j * Math.PI) / 5,
        r = j % 2 ? 0.23 : 0.46;
      path[j ? "lineTo" : "moveTo"](Math.sin(b) * r, Math.cos(b) * r);
    }
    path.closePath();
    solid(
      a,
      new T.ExtrudeGeometry(path, {
        depth: 0.1,
        bevelSize: 0.035,
        bevelThickness: 0.03,
        bevelSegments: 2,
      }),
      gold,
      0,
      0,
      0,
    );
  } else if (name === "Train") {
    box(a, red, 0, 0, 0, 0.82, 0.29, 0.36);
    box(a, blue, -0.21, 0.2, 0, 0.36, 0.29, 0.36);
    box(a, gold, 0.26, 0.22, 0, 0.13, 0.2, 0.13);
    for (const x of [-0.25, 0.25]) ball(a, ink, x, -0.15, 0.16, 0.12);
  } else {
    ball(a, 0xe69346, 0, 0, 0, 0.33, 0.31, 0.21);
    for (const k of [-1, 1]) {
      ball(a, brown, k * 0.22, 0.23, 0, 0.13);
      ball(a, ink, k * 0.12, 0.02, 0.2, 0.037);
    }
    ball(a, cream, 0, -0.09, 0.19, 0.14, 0.1, 0.06);
    ball(a, ink, 0, -0.055, 0.255, 0.05, 0.035, 0.02);
  }
  return a;
}
/** A Santa hat with a curved tip, piped icing and a wool pom. */
function hat(a) {
  const b = group(a, 0, 1.72, 0);
  b.rotation.z = -0.1;
  peak(b, red, 0, 0.29, 0, 0.54, 0.83).scale.z = 0.39;
  ball(b, red, 0.12, 0.48, 0, 0.25, 0.24, 0.2);
  ball(b, red, 0.29, 0.48, 0, 0.24, 0.13, 0.145).rotation.z = -0.6;
  ball(b, cream, 0.49, 0.32, 0.03, 0.145);
  ball(b, cream, 0, 0, 0, 0.585, 0.115, 0.405);
  for (let i = 0; i < 13; i++) {
    const t = (i * Math.PI) / 12;
    ball(
      b,
      cream,
      0.51 * Math.cos(t),
      0,
      0.34 * Math.sin(t),
      0.092,
      0.112,
      0.086,
    );
  }
}
/** A rig exposes movable arms, feet and replaceable shop accessories. */
export function character(parent, id) {
  const root = group(parent),
    body = group(root),
    core = group(body),
    dino = id === 2,
    c = dino ? 0x50cc85 : 0xd87a38;
  const arms = [],
    feet = [],
    accent = id === 0 ? red : blue;
  ball(core, c, 0, 0.77, 0, 0.414, 0.49, 0.24);
  ball(core, c, 0, 1.375, 0, 0.564, 0.538, 0.337);
  if (dino) {
    ball(core, 0xb4ef87, 0, 0.76, 0.12, 0.34, 0.43, 0.17);
    ball(core, 0x64dd94, 0, 1.23, 0.32, 0.52, 0.29, 0.36);
    for (let j = 0; j < 6; j++)
      peak(core, 0xff9140, 0, 1.88 - j * 0.198, -0.13 - j * 0.061, 0.16, 0.35);
    line(
      core,
      c,
      [
        [0, 0.58, 0],
        [0, 0.45, -0.5],
        [0.26, 0.57, -0.96],
        [0.44, 0.78, -1.1],
      ],
      0.15,
    );
    for (const k of [-1, 1]) {
      ball(core, ink, k * 0.18, 1.335, 0.649, 0.042);
      peak(core, cream, k * 0.26, 1.096, 0.611, 0.057, 0.155).rotation.x =
        Math.PI;
    }
  } else {
    hat(core);
    if (id === 1)
      for (const k of [-1, 1])
        for (const z of [-0.33, 0.33])
          ball(
            core,
            blue,
            -0.39 + k * 0.09,
            1.715,
            z,
            0.119,
            0.083,
            0.067,
          ).rotation.z = k * 0.4;
    for (let j = 0; j < 2; j++)
      ball(
        core,
        j === 0 ? accent : gold,
        0,
        0.79 - j * 0.19,
        0.245,
        0.073,
        0.073,
        0.042,
      );
    for (const k of [-1, 1]) {
      line(
        core,
        cream,
        [
          [k * 0.28, 0.55, 0.1],
          [k * 0.25, 0.69, 0.19],
          [k * 0.32, 0.78, 0.14],
          [k * 0.29, 0.91, 0.16],
        ],
        0.029,
      );
      ball(core, 0xff7572, k * 0.354, 1.26, 0.252, 0.096, 0.054, 0.015);
    }
  }
  for (const k of [-1, 1]) {
    const x = k * 0.21,
      y = dino ? 1.56 : 1.395,
      z = 0.31;
    if (dino) ball(core, cream, x, y, 0.256, 0.142, 0.178, 0.077);
    ball(core, ink, x, y, z, 0.072, 0.099, 0.043);
    ball(core, 0xffffff, x - 0.018, y + 0.033, z + 0.04, 0.022);
    const arm = group(body, k * 0.32, 0.93, 0);
    ball(arm, c, k * 0.24, -0.095, 0, 0.31, 0.142, 0.15).rotation.z = -k * 0.39;
    if (!dino)
      ball(arm, cream, k * 0.31, -0.126, 0, 0.05, 0.148, 0.155).rotation.z =
        -k * 0.39;
    arms.push(bake(arm));
    const foot = group(body, k * 0.18, 0.49, 0);
    ball(foot, c, k * 0.063, -0.209, 0, 0.187, 0.31, 0.19).rotation.z =
      k * 0.32;
    if (!dino)
      ball(foot, cream, k * 0.082, -0.277, 0, 0.186, 0.047, 0.19).rotation.z =
        k * 0.32;
    feet.push(bake(foot));
  }
  const mouth = dino ? 0.69 : 0.344;
  line(
    core,
    ink,
    [
      [-0.144, 1.213, mouth - 0.02],
      [0, 1.145, mouth - 0.02],
      [0.144, 1.213, mouth - 0.02],
    ],
    0.024,
  );
  if (!dino) {
    const tie = group(core, 0, 1.005, 0.247);
    for (const k of [-1, 1])
      ball(tie, accent, k * 0.104, 0, 0, 0.11, 0.084, 0.05).rotation.z =
        k * 0.32;
    ball(tie, gold, 0, 0, 0.04, 0.06);
  }
  bake(core);
  const extras = [];
  if (!dino)
    for (let i = 0; i < 4; i++) {
      const e = group(i < 2 ? body : arms[1]);
      extras.push(e);
      if (i === 0) {
        ball(e, red, 0, 1, 0, 0.485, 0.096, 0.29);
        box(e, red, -0.17, 0.82, 0.277, 0.164, 0.35, 0.065).rotation.z = -0.27;
        box(e, cream, -0.207, 0.7, 0.278, 0.17, 0.046, 0.07).rotation.z = -0.27;
      } else if (i === 1) {
        ball(e, blue, 0, 0.748, 0, 0.437, 0.363, 0.269);
        for (const h of [0.64, 0.8]) ball(e, gold, 0, h, 0.27, 0.046);
      } else {
        box(e, ink, 0.48, -0.18, 0.075, 0.09, 0.47, 0.093);
        box(e, gold, 0.48, 0.037, 0.075, 0.4, 0.085, 0.13);
        if (i === 2) {
          box(e, brown, 0.48, 0.44, 0.075, 0.159, 0.81, 0.11);
          box(e, cream, 0.48, 0.46, 0.14, 0.052, 0.71, 0.025);
        } else {
          line(
            e,
            red,
            [
              [0.48, 0.06, 0.075],
              [0.48, 0.66, 0.075],
              [0.51, 0.84, 0.075],
              [0.67, 0.88, 0.075],
              [0.76, 0.73, 0.075],
            ],
            0.073,
          );
          for (let j = 0; j < 4; j++)
            ball(
              e,
              cream,
              0.48,
              0.18 + j * 0.16,
              0.075,
              0.081,
              0.047,
              0.081,
            ).rotation.z = 0.4;
        }
      }
      bake(e);
      e.visible = false;
    }
  return { root, body, arms, feet, extras };
}
export function gift(parent, i) {
  const a = group(parent),
    c = [blue, 0xef3652, 0x15c49b, 0xae67fa, 0xff762e, 0xf13779][i],
    r = i % 2 ? gold : cream;
  box(a, c, 0, 0.41, 0, 0.96, 0.8, 0.94);
  box(a, c, 0, 0.813, 0, 1.056, 0.189, 1.03);
  box(a, r, 0, 0.466, 0, 0.156, 0.931, 1.04);
  box(a, r, 0, 0.466, 0, 1.071, 0.931, 0.156);
  for (const k of [-1, 1])
    line(
      a,
      r,
      [
        [0, 0.94, 0],
        [k * 0.16, 1.102, 0],
        [k * 0.31, 1.063, 0],
        [k * 0.26, 0.955, 0],
        [0, 0.94, 0],
      ],
      0.046,
    );
  ball(a, r, 0, 0.98, 0, 0.083);
  return bake(a);
}

/* eslint-disable no-unused-vars, prefer-const -- 3D scene code from the TopTech Launch hero package, kept as delivered. */
import { codeScreen, storeScreen, searchScreen } from "./Displays";
// Shared product stage. Units are in model space. Y points up, Z faces the visitor.
import * as T from "three";
import { angle, zoom, lift, modelScale } from "./motion";
import { modelY } from "./opening";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const PI = Math.PI,
  TAU = PI * 2;
const rot = (obj, x = 0, y = 0, z = 0) => {
  obj.rotation.set(x, y, z);
  return obj;
};
const add = (parent, obj, x = 0, y = 0, z = 0) => {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
};
const group = (p, ...v) => add(p, new T.Group(), ...v);
function solid(hex, metalness = 0.14, roughness = 0.28) {
  return new T.MeshStandardMaterial({ color: hex, metalness, roughness });
}
function unlit(color) {
  return new T.MeshBasicMaterial({ color });
}
function mesh(p, g, m, ...v) {
  const o = add(p, new T.Mesh(g, m), ...v);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}
function edgePath(w, h, r) {
  r = Math.min(w / 2, h / 2, r);
  const a = w / 2,
    b = h / 2;
  const s = new T.Shape();
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.absarc(a - r, -b + r, r, -PI / 2, 0);
  s.lineTo(a, b - r);
  s.absarc(a - r, b - r, r, 0, PI / 2);
  s.lineTo(-a + r, b);
  s.absarc(-a + r, b - r, r, PI / 2, PI);
  s.lineTo(-a, -b + r);
  s.absarc(-a + r, -b + r, r, PI, PI * 1.5);
  s.closePath();
  return s;
}
function extrude(p, s, d, b, m, ...v) {
  const g = new T.ExtrudeGeometry(s, {
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 4,
    depth: d - 2 * b,
    curveSegments: 9,
  });
  g.translate(0, 0, -d / 2 + b);
  return mesh(p, g, m, ...v);
}
function slab(p, w, h, d, r, m, x, y, z, bevel = 0.035) {
  const b = Math.min(d * 0.47, bevel, r * 0.75);
  return extrude(p, edgePath(w - 2 * b, h - 2 * b, r - b), d, b, m, x, y, z);
}
function tile(p, w, h, d, r, m, x, y, z, b) {
  return rot(slab(p, w, h, d, r, m, x, y, z, b), -PI / 2);
}
function disc(p, r, h, m, x, y, z, b = 0.04) {
  b = Math.min(r / 2, h * 0.48, b);
  const pts = [];
  for (let i = 0; i <= 5; i++) {
    let a = PI * 0.5 * (i / 5 - 1);
    pts.push(
      new T.Vector2(r - b + Math.cos(a) * b, b - h / 2 + Math.sin(a) * b),
    );
  }
  for (let i = 0; i <= 5; i++) {
    let a = (PI * 0.5 * i) / 5;
    pts.push(
      new T.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b),
    );
  }
  const g = new T.LatheGeometry(pts, 64);
  const l = mesh(p, g, m, x, y, z);
  const top = mesh(l, new T.CircleGeometry(r - b, 64), m, 0, h / 2, 0);
  top.rotation.x = -PI / 2;
  top.castShadow = false;
  const bot = mesh(l, new T.CircleGeometry(r - b, 64), m, 0, -h / 2, 0);
  bot.rotation.x = PI / 2;
  bot.castShadow = false;
  return l;
}
function dot(p, r, d, m, x, y, z) {
  return rot(disc(p, r, d, m, x, y, z, 0.024), PI / 2);
}
function sphere(p, r, m, ...v) {
  return mesh(p, new T.SphereGeometry(r, 32, 18), m, ...v);
}
function line(p, a, b, t, m) {
  const v = new T.Vector3(...a),
    u = new T.Vector3(...b);
  const obj = mesh(
    p,
    new T.CylinderGeometry(t, t, v.distanceTo(u), 18),
    m,
    ...v.clone().lerp(u, 0.5).toArray(),
  );
  obj.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    u.sub(v).normalize(),
  );
  return obj;
}
function glyph(p, pts, m, d, b, ...v) {
  const path = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
  path.closePath();
  return extrude(p, path, d, b, m, ...v);
}
function enamel(hex, metalness, roughness, clearcoat = 0.52) {
  return new T.MeshPhysicalMaterial({
    color: hex,
    metalness,
    roughness,
    clearcoat,
    clearcoatRoughness: 0.18,
  });
}
function palette() {
  const ice = enamel("#d4e8ff", 0.42, 0.21, 0.62),
    white = enamel("#f6f9ff", 0.08, 0.33, 0.29),
    silver = solid("#a0aec2", 0.89, 0.28),
    chrome = solid("#dfecff", 0.96, 0.136),
    navy = enamel("#061735", 0.39, 0.2),
    blue = enamel("#0746ea", 0.36, 0.225, 0.66),
    sky = solid("#3287ff", 0.23, 0.19),
    cobalt = solid("#08208a", 0.52, 0.17),
    red = enamel("#e6163d", 0.24, 0.24, 0.65),
    aqua = unlit("#73faff"),
    glow = unlit("#207aff"),
    snow = unlit("#ffffff");
  return {
    ice,
    white,
    silver,
    chrome,
    navy,
    blue,
    sky,
    cobalt,
    red,
    aqua,
    glow,
    snow,
  };
}
function ramp(colors) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d"),
    grad = ctx.createLinearGradient(0, 0, 400, 520);
  colors.forEach((col, i) => grad.addColorStop(i / (colors.length - 1), col));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  // A broad, feathered window reflection on the glass display.
  const windowLight = ctx.createLinearGradient(30, 40, 434, 271);
  for (const [u, alpha] of [
    [0, 0.19],
    [0.216, 0.04],
    [0.223, 0.13],
    [0.34, 0.07],
    [0.345, 0],
    [0.67, 0],
    [0.82, 0.054],
    [1, 0],
  ]) {
    windowLight.addColorStop(u, "rgba(255,255,255," + alpha + ")");
  }
  ctx.fillStyle = windowLight;
  ctx.fillRect(0, 0, 512, 512);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshPhysicalMaterial({
    map,
    roughness: 0.38,
    metalness: 0.05,
    clearcoat: 0.32,
    clearcoatRoughness: 0.16,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.11,
  });
}
function setUV(obj, w, h) {
  const g = obj.geometry,
    attr = g.getAttribute("position"),
    uv = g.getAttribute("uv");
  for (let i = 0; i < attr.count; i++)
    uv.setXY(i, 0.5 + attr.getX(i) / w, 0.5 + attr.getY(i) / h);
  return obj;
}
function shadow(p, x, y, z, w, h, opacity, color = "#082046") {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d"),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 63);
  g.addColorStop(0, "white");
  g.addColorStop(0.36, "#ffffffa0");
  g.addColorStop(0.72, "#ffffff30");
  g.addColorStop(1, "#ffffff00");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const mat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(c),
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const o = mesh(p, new T.PlaneGeometry(w, h), mat, x, y, z);
  o.rotation.x = -PI / 2;
  o.receiveShadow = o.castShadow = false;
  return o;
}
function platform(p, M) {
  const { ice, white, chrome, blue, silver, cobalt, aqua, glow, navy } = M;
  const g = group(p, 0, 0, 0);
  g.rotation.y = -0.785;
  shadow(p, 0, -1.35, 0, 9, 7.2, 0.29);
  shadow(p, 0, -1.34, 0, 6.8, 5.4, 0.29);
  tile(g, 4.4, 4.4, 0.29, 0.6, silver, 0, -0.94, 0, 0.11);
  tile(g, 4.57, 4.57, 0.12, 0.63, ice, 0, -0.82, 0, 0.04);
  tile(g, 4.34, 4.34, 0.16, 0.53, cobalt, 0, -0.684, 0, 0.04);
  tile(g, 4.5, 4.5, 0.065, 0.58, aqua, 0, -0.605, 0, 0.025);
  tile(g, 4.62, 4.62, 0.32, 0.61, blue, 0, -0.43, 0, 0.1);
  tile(g, 4.63, 4.63, 0.036, 0.62, glow, 0, -0.382, 0, 0.014);
  tile(g, 4.49, 4.49, 0.09, 0.57, aqua, 0, -0.246, 0, 0.04);
  tile(g, 4.65, 4.65, 0.25, 0.635, chrome, 0, -0.087, 0, 0.1);
  tile(g, 4.68, 4.68, 0.23, 0.65, ice, 0, 0.009, 0, 0.096);
  tile(g, 4.49, 4.49, 0.062, 0.585, white, 0, 0.106, 0, 0.023);
  for (let j = 0; j < 5; j++)
    slab(
      g,
      0.09,
      0.043,
      0.01,
      0.02,
      j < 2 ? aqua : navy,
      -1.44 + 0.136 * j,
      -0.493,
      2.314,
      0.003,
    );
  for (let j = 0; j < 14; j++)
    rot(
      slab(
        g,
        0.045,
        0.108,
        0.018,
        0.021,
        cobalt,
        2.313,
        -0.466,
        1.54 - j * 0.091,
        0.005,
      ),
      0,
      PI / 2,
    );
}
// Perforated panels, fitted glass and rolled metal bodies are in model space.
function screenFace(g, w, h, d, r, m, x, y, z) {
  const obj = setUV(slab(g, w, h, d, r, m, x, y, z, 0.0025), w, h);
  obj.castShadow = obj.receiveShadow = false;
  return obj;
}
function strip(p, x, y, z, w, h, m) {
  return mesh(p, new T.BoxGeometry(w, h, 0.012), m, x, y, z);
}
function specularEdge(g, w, h, d, rad, m, x, y, z) {
  return slab(g, w, h, d, rad, m, x, y, z, Math.min(0.025, d * 0.42));
}
function fullStack(p, M) {
  const { chrome, silver, navy, ice, aqua, cobalt } = M;
  const aluminium = solid("#b8c8df", 0.82, 0.215),
    frame = enamel("#050917", 0.32, 0.22, 0.27),
    key = solid("#10203a", 0.52, 0.39);
  const watch = rot(group(p, -0.492, 0, -0.151), 0, -0.315, 0);
  watch.scale.x = 0.919;
  const keyboard = group(watch, 0, 0.238, 0.335);
  tile(keyboard, 4.85, 2.93, 0.172, 0.207, aluminium, 0, 0, 0, 0.065);
  tile(keyboard, 4.835, 2.918, 0.031, 0.197, chrome, 0, 0.073, 0, 0.014);
  tile(keyboard, 4.797, 2.888, 0.025, 0.18, aluminium, 0, 0.093, 0, 0.01);
  tile(keyboard, 4.02, 1.559, 0.017, 0.067, frame, 0, 0.11, -0.392, 0.007);
  // Chiclet keys and legends.
  const keys = group(keyboard, 0, 0.126, -0.396);
  for (let row = 0; row < 6; row++) {
    const count = row === 5 ? 9 : 14;
    const sizes = Array(count).fill(1);
    if (row === 5) sizes[4] = 5.6;
    if (row === 3 || row === 4) {
      sizes[0] = 1.44;
      sizes[count - 1] = 1.54;
    }
    if (row === 2) {
      sizes[0] = 1.25;
      sizes[count - 1] = 1.38;
    }
    const unit = 3.96 / sizes.reduce((a, b) => a + b, 0);
    let x = -1.98;
    for (let j = 0; j < count; j++) {
      const width = sizes[j] * unit,
        mid = x + 0.5 * width;
      const z = (row - 2.5) * 0.25;
      const k = mesh(
        keys,
        new T.BoxGeometry(width - 0.029, 0.052, row === 0 ? 0.14 : 0.212),
        key,
        mid,
        0.015,
        z,
      );
      if (row > 0 && row < 5)
        mesh(
          keys,
          new T.BoxGeometry(0.043, 0.004, 0.022),
          ice,
          mid,
          0.043,
          z - 0.017,
        );
      x += width;
    }
  }
  tile(keyboard, 1.78, 0.928, 0.011, 0.08, key, 0, 0.11, 0.907, 0.005);
  tile(keyboard, 1.74, 0.883, 0.013, 0.071, aluminium, 0, 0.115, 0.907, 0.005);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      mesh(
        keyboard,
        new T.BoxGeometry(0.013, 0.006, 1.33),
        key,
        side * (2.095 + j * 0.039),
        0.108,
        -0.423,
      );
    }
  }
  slab(keyboard, 0.914, 0.05, 0.044, 0.022, silver, 0, 0.041, 1.453, 0.016);
  const hinge = rot(
    disc(watch, 0.104, 4.188, frame, 0, 0.32, -1.018),
    0,
    0,
    PI / 2,
  );
  const panel = rot(group(watch, 0, 0.349, -1.03), -0.225, 0, 0);
  slab(panel, 4.85, 3.326, 0.139, 0.184, aluminium, 0, 1.663, -0.052, 0.057);
  specularEdge(panel, 4.843, 3.31, 0.049, 0.176, chrome, 0, 1.667, 0.011);
  specularEdge(panel, 4.797, 3.29, 0.041, 0.167, frame, 0, 1.667, 0.033);
  screenFace(panel, 4.598, 2.897, 0.013, 0.074, codeScreen(), 0, 1.744, 0.057);
  slab(panel, 0.509, 0.079, 0.019, 0.034, frame, 0, 3.166, 0.068, 0.007);
  dot(panel, 0.025, 0.018, cobalt, 0, 3.17, 0.083);
  dot(panel, 0.012, 0.011, ice, 0.006, 3.175, 0.093);
  const detail = group(p);
  // Compact compute tower with a satin frame, drive bays and a mesh intake.
  const rack = rot(group(detail, 2.222, 1.011, 0.652), 0, -0.31, 0);
  rack.scale.set(0.823, 0.795, 0.774);
  slab(rack, 1.358, 2.192, 1.53, 0.184, silver, 0, 0, 0, 0.098);
  slab(rack, 1.354, 2.168, 1.34, 0.17, aluminium, 0, 0.008, -0.069, 0.075);
  slab(rack, 1.325, 2.12, 0.145, 0.145, chrome, 0, 0, 0.722, 0.046);
  slab(rack, 1.258, 2.05, 0.082, 0.121, frame, 0, 0, 0.771, 0.036);
  dot(rack, 0.103, 0.031, chrome, 0.371, 0.802, 0.833);
  dot(rack, 0.073, 0.035, navy, 0.371, 0.802, 0.846);
  dot(rack, 0.035, 0.024, aqua, 0.371, 0.802, 0.866);
  for (let row = 0; row < 3; row++) {
    let y = 0.426 - row * 0.312;
    slab(rack, 1.1, 0.274, 0.077, 0.055, key, 0, y, 0.841, 0.024);
    slab(rack, 0.54, 0.066, 0.021, 0.031, frame, -0.091, y, 0.882, 0.008);
    slab(
      rack,
      0.112,
      0.04,
      0.027,
      0.019,
      row === 1 ? M.aqua : M.glow,
      0.381,
      y,
      0.887,
      0.01,
    );
    dot(rack, 0.033, 0.021, silver, -0.45, y, 0.886);
  }
  for (let j = 0; j < 9; j++)
    strip(rack, 0, -0.87 + j * 0.053, 0.826, 1.017, 0.015, silver);
  for (let i = 0; i < 4; i++)
    strip(
      rack,
      -0.429 + i * 0.105,
      0.8,
      0.822,
      0.079,
      0.064,
      i === 3 ? aqua : M.glow,
    );
  return detail;
}
function webDesign(p, M) {
  const { white, silver, chrome, navy, cobalt, ice, sky, aqua } = M;
  const aluminium = solid("#bfcee1", 0.85, 0.222),
    black = enamel("#050917", 0.32, 0.23, 0.27);
  const monitor = rot(group(p, -0.401, 0, -0.572), 0, 0.295, 0);
  tile(monitor, 2.187, 1.43, 0.106, 0.147, chrome, 0, 0.2, 0.167, 0.042);
  tile(monitor, 2.154, 1.4, 0.035, 0.137, aluminium, 0, 0.252, 0.167, 0.016);
  rot(
    slab(monitor, 0.739, 1.51, 0.19, 0.063, aluminium, 0, 0.918, -0.165, 0.059),
    0.077,
    0,
    0,
  );
  slab(monitor, 0.457, 0.273, 0.058, 0.128, silver, 0, 0.55, -0.048, 0.02);
  const head = rot(group(monitor, 0, 2.399, 0), -0.153, 0, 0);
  slab(head, 4.977, 3.187, 0.21, 0.198, aluminium, 0, 0, -0.097, 0.084);
  specularEdge(head, 4.979, 3.174, 0.047, 0.186, chrome, 0, 0, 0.001);
  specularEdge(head, 4.932, 3.144, 0.038, 0.161, black, 0, 0.003, 0.026);
  screenFace(
    head,
    4.721,
    2.821,
    0.016,
    0.072,
    storeScreen(false),
    0,
    0.054,
    0.053,
  );
  dot(head, 0.024, 0.012, ice, 2.201, -1.447, 0.049);
  dot(head, 0.025, 0.018, cobalt, 0, 1.514, 0.058);
  const detail = group(p);
  // Edge-to-edge phone with a machined rail, speaker cutout and side switches.
  const phone = rot(group(detail, 1.862, 1.638, 0.696), -0.197, -0.088, -0.052);
  slab(phone, 1.514, 3.029, 0.244, 0.242, aluminium, 0, 0, 0, 0.077);
  specularEdge(phone, 1.51, 3.024, 0.044, 0.234, chrome, 0, 0, 0.101);
  specularEdge(phone, 1.463, 2.995, 0.066, 0.228, black, 0, 0, 0.131);
  screenFace(phone, 1.368, 2.871, 0.016, 0.187, storeScreen(true), 0, 0, 0.168);
  slab(phone, 0.418, 0.108, 0.019, 0.051, black, 0, 1.318, 0.186, 0.007);
  dot(phone, 0.029, 0.013, cobalt, 0.137, 1.319, 0.198);
  dot(phone, 0.013, 0.011, sky, 0.134, 1.324, 0.205);
  for (const y of [0.68, 0.285])
    slab(phone, 0.046, 0.29, 0.089, 0.019, chrome, -0.76, y, 0, 0.011);
  slab(phone, 0.045, 0.533, 0.097, 0.022, chrome, 0.759, 0.322, 0, 0.016);
  slab(phone, 0.485, 0.037, 0.012, 0.016, navy, 0, -1.357, 0.18, 0.005);
  // A short keyboard sits in front of the stand.
  const board = rot(group(monitor, -0.46, 0.196, 1.409), 0, 0.04, 0);
  tile(board, 2.746, 0.835, 0.089, 0.082, chrome, 0, 0, 0, 0.033);
  tile(board, 2.676, 0.773, 0.02, 0.059, silver, 0, 0.047, 0, 0.008);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 14; j++) {
      if (i === 4 && j >= 5 && j < 10) continue;
      const space = i === 4 && j === 4;
      mesh(
        board,
        new T.BoxGeometry(space ? 1.099 : 0.166, 0.049, 0.121),
        white,
        (j - 6.5 + (space ? 2.5 : 0)) * 0.185,
        0.081,
        (i - 2) * 0.147,
      );
    }
  detail.attach(board);
  return detail;
}

// Consolidate static meshes by material inside each moving part.
function batch(parent) {
  parent.updateWorldMatrix(true, true);
  const inverse = parent.matrixWorld.clone().invert();
  const objects = new Map();
  parent.traverse((o) => {
    if (!o.isMesh || o.material.transparent) return;
    const entries = objects.get(o.material) || [];
    entries.push(o);
    objects.set(o.material, entries);
  });
  for (const [mat, meshes] of objects) {
    if (meshes.length < 2) continue;
    const geometries = meshes.map((o) => {
      const local = inverse.clone().multiply(o.matrixWorld);
      return (
        o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      ).applyMatrix4(local);
    });
    const combined = mergeGeometries(geometries);
    geometries.forEach((g) => g.dispose());
    if (!combined) continue;
    for (const o of meshes) {
      o.geometry.dispose();
      o.removeFromParent();
    }
    mesh(parent, combined, mat, 0, 0, 0);
  }
}
function hub(p, M, logo) {
  const node = group(p, 0, 0.78, 0);
  const deck = group(node);
  deck.scale.set(0.625, 0.83, 0.625);
  platform(deck, M);
  batch(deck);
  const tex = new T.Texture(logo);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  tex.anisotropy = 4;
  const painted = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const badge = mesh(
    node,
    new T.PlaneGeometry(2.24, 1.68),
    painted,
    0,
    0.122,
    0,
  );
  badge.rotation.x = -PI / 2;
  badge.castShadow = false;
  return node;
}
export function setup(canvas, logo) {
  const r = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  });
  const scene = new T.Scene(),
    M = palette();
  r.shadowMap.enabled = true;
  r.transmissionResolutionScale = 0.76;
  r.shadowMap.type = T.PCFShadowMap;
  const env = new T.Scene();
  env.background = new T.Color("#94a5c3");
  for (let [x, y, z, w, h, intensity] of [
    [-3, 5, 3, 7, 3, 5],
    [2, 2, -4, 3, 7, 4],
    [5, 1, 1, 2, 6, 4],
    [0, -4, 2, 9, 1, 0.15],
    [-4, 0.5, 4, 3, 3, 0.065],
    [-4, 2, 3, 0.45, 7, 5],
    [-2, 0, 5, 4, 0.39, 2.25],
    [4, -0.8, 1, 2, 0.3, 3.5],
    [-4, 0, -2, 3, 6, 5],
    [1, 1, 5, 4, 1.5, 3],
  ]) {
    const obj = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(intensity, intensity, intensity * 1.05),
        side: T.DoubleSide,
      }),
    );
    env.add(obj);
    obj.position.set(x, y, z);
    obj.lookAt(0, 0, 0);
  }
  const pmrem = new T.PMREMGenerator(r);
  const target = pmrem.fromScene(env, 0.015, 0.1, 20, { size: 128 });
  scene.environment = target.texture;
  scene.environmentIntensity = 0.36;
  env.children.forEach((m) => {
    m.geometry.dispose();
    m.material.dispose();
  });
  pmrem.dispose();
  const camera = new T.OrthographicCamera(-4.6, 4.6, 3.85, -3.85, 0.1, 60);
  camera.position.set(0, 11.25, 20);
  camera.lookAt(0, 1.25, 0);
  const key = add(scene, new T.DirectionalLight("#fff8f2", 1.85), -7, 14, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.radius = 4.7;
  Object.assign(key.shadow.camera, {
    top: 13,
    bottom: -11,
    left: -13,
    right: 13,
    near: 0.5,
    far: 41,
  });
  key.shadow.normalBias = 0.016;
  key.shadow.bias = -0.00022;
  add(scene, new T.HemisphereLight("#f3faff", "#6394ff", 0.39));
  add(scene, new T.DirectionalLight("#c4e6ff", 1.09), 4, 3, -5);
  const root = group(scene);

  const center = hub(root, M, logo);
  center.scale.setScalar(0.91);
  // Each pivot is aligned with the camera's horizontal and vertical axes.
  // The model itself keeps the natural camera elevation and its own rest pose.
  const home = new T.Vector3(0, 1.25, 0);
  const subjects = [fullStack, webDesign, social, search].map((fn, i) => {
    const mount = group(root);
    const pivot = group(mount);
    const upright = group(pivot);
    upright.quaternion.copy(camera.quaternion).invert();
    const art = group(upright);
    const front = fn(art, M);
    if (i === 2) art.rotation.y = -0.066;
    // Merge the front and back separately for the non-WebGL export.
    art.remove(front);
    batch(art);
    batch(front);
    art.add(front);
    // Centre the pivot on the visible geometry instead of the former base.
    const visibleBox = new T.Box3().setFromObject(upright, true);
    const origin = visibleBox.getCenter(new T.Vector3());
    upright.position.copy(origin).negate();
    mount.quaternion.copy(camera.quaternion);
    const midX = i % 2 ? 0.778 : 0.222,
      midY = modelY[i];
    const center = new T.Vector3(
      (midX - 0.5) * 16.44,
      (0.5 - midY) * 13.7,
      i < 2 ? -6 : 6,
    )
      .applyQuaternion(camera.quaternion)
      .add(home);
    const back = art.children.filter((node) => node !== front);
    return { mount, pivot, center, front, back };
  });
  const span = 6.85;
  camera.top = span;
  camera.bottom = -span;
  function size(w, h) {
    r.setSize(w, h, false);
    camera.left = (-span * w) / h;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
  }
  const offset = new T.Vector3();
  // For a source export, choose an individual service, all four (5), or the hub (4).
  // Layer 0 contains the core device and layer 1 the smaller foreground objects.
  function render(
    levels = [0, 0, 0, 0],
    t = 0,
    tilt = [],
    part = -1,
    layer = -1,
    opening = null,
  ) {
    center.visible = part < 0 || part === 4;
    center.position.y = 1.23;
    center.scale.setScalar(0.91 * (opening?.hubScale ?? 1));
    const idle = opening?.idle ?? 1;
    center.rotation.x = 0.095;
    subjects.forEach(({ mount, pivot, center, front, back }, i) => {
      mount.visible = part < 0 || part === i || part === 5;
      if (!mount.visible) return;
      front.visible = layer !== 0;
      for (const node of back) node.visible = layer !== 1;
      const a = levels[i];
      const phase = angle(i, t);
      const rise = part < 0 ? Math.sin(phase) * idle : 0;
      const travel = opening?.models[i];
      mount.position.copy(center);
      // Travel in camera space so all four devices are initially occluded
      // by the T box, even the two whose final positions are nearer the eye.
      if (travel) {
        offset
          .set(travel.x * 16.44, -travel.y * 13.7, travel.z)
          .applyQuaternion(camera.quaternion);
        mount.position.add(offset);
      }
      mount.position.y += lift(rise, a);
      pivot.scale.setScalar(modelScale * zoom(a) * (travel?.scale ?? 1));
      const pitch = tilt[i]?.pitch || 0,
        yaw = tilt[i]?.yaw || 0;
      const drift = part < 0 ? Math.sin(phase + 0.56) * 0.022 * idle : 0;
      pivot.rotation.set(
        pitch + (travel?.pitch ?? 0),
        yaw + drift + (travel?.yaw ?? 0),
        travel?.roll ?? 0,
        "YXZ",
      );
    });
    r.render(scene, camera);
  }
  function dispose() {
    const mats = new Set(Object.values(M));
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) mats.add(obj.material);
    });
    mats.forEach((mat) => {
      mat.map?.dispose();
      mat.dispose();
    });
    key.shadow.dispose();
    target.dispose();
    r.dispose();
  }
  return { render, size, dispose };
}
function hoop(p, r, b, m, ...v) {
  return mesh(p, new T.TorusGeometry(r, b, 12, 76), m, ...v);
}
function social(p, M) {
  const {
    ice,
    white,
    silver,
    chrome,
    navy,
    blue,
    sky,
    cobalt,
    red,
    aqua,
    glow,
    snow,
  } = M;
  const horn = rot(group(p, 0.153, 1.749, 0.31), -0.04, -0.564, 0.208);
  const rubber = solid("#10264c", 0.22, 0.49),
    steel = solid("#b6c7db", 0.84, 0.26);
  const axial = (r, w, material, x, b = 0.035) =>
    rot(disc(horn, r, w, material, x, 0, 0, b), 0, 0, -PI / 2);
  const lip = (r, w, m, x) => rot(hoop(horn, r, w, m, x, 0, 0), 0, PI / 2);
  function flare(points, m) {
    const profile = points.map(([x, r]) => new T.Vector2(r, x));
    return rot(
      mesh(horn, new T.LatheGeometry(profile, 80), m, 0, 0, 0),
      0,
      0,
      -PI / 2,
    );
  }
  // Exponential horn with a curved return on the rolled mouth.
  const outside = [],
    inside = [];
  for (let k = 0; k <= 24; k++) {
    const u = k / 24;
    const radius = 0.47 + 0.253 * u + 0.508 * u ** 2.65;
    outside.push([-0.841 + 2.254 * u, radius]);
    inside.push([-0.841 + 2.254 * u, radius - 0.067]);
  }
  flare(outside, white);
  flare(inside.reverse(), enamel("#c6d7eb", 0.14, 0.38, 0.3));
  lip(1.212, 0.119, blue, 1.36);
  lip(1.249, 0.027, chrome, 1.254);
  lip(1.122, 0.028, ice, 1.438);
  lip(1.179, 0.021, cobalt, 1.468);
  axial(0.523, 0.2, steel, -0.823, 0.058);
  axial(0.63, 0.973, blue, -1.34, 0.146);
  axial(0.547, 0.144, steel, -1.811, 0.059);
  axial(0.505, 0.186, cobalt, -1.916, 0.083);
  axial(0.386, 0.045, rubber, -2.009, 0.022);
  axial(0.643, 0.12, chrome, -1.041, 0.029);
  axial(0.655, 0.119, blue, -1.116, 0.025);
  for (let j = 0; j < 5; j++) lip(0.63, 0.023, rubber, -1.681 + j * 0.083);
  for (let i = 0; i < 12; i++) {
    const a = (2 * PI * i) / 12;
    const v = mesh(
      horn,
      new T.BoxGeometry(0.18, 0.043, 0.02),
      rubber,
      -1.288,
      0.644 * Math.cos(a),
      0.644 * Math.sin(a),
    );
    v.rotation.x = a - PI / 2;
  }
  flare(
    [
      [-0.68, 0.285],
      [0.25, 0.209],
      [0.716, 0.267],
      [0.943, 0.393],
      [1.025, 0.392],
    ],
    rubber,
  );
  axial(0.401, 0.148, blue, 0.967, 0.052);
  axial(0.37, 0.11, chrome, 1.063, 0.049);
  axial(0.318, 0.09, red, 1.129, 0.041);
  axial(0.241, 0.068, navy, 1.173, 0.019);
  for (let ring = 0; ring < 3; ring++) {
    const slots = ring === 0 ? 1 : ring === 1 ? 8 : 16;
    for (let j = 0; j < slots; j++) {
      const a = (2 * PI * j) / slots;
      const grill = mesh(
        horn,
        new T.CircleGeometry(0.022, 8),
        silver,
        1.209,
        0.086 * ring * Math.cos(a),
        0.086 * ring * Math.sin(a),
      );
      grill.rotation.y = PI / 2;
    }
  }
  for (let j = 0; j < 8; j++) {
    const a = (PI * j) / 4;
    const rivet = sphere(
      horn,
      0.032,
      chrome,
      1.479,
      1.217 * Math.cos(a),
      1.217 * Math.sin(a),
    );
    rivet.scale.x = 0.32;
  }
  const grip = rot(group(horn, -1.143, -1.052, 0), 0, 0, -0.229);
  slab(grip, 0.522, 1.42, 0.51, 0.148, blue, 0, 0, 0, 0.093);
  slab(grip, 0.309, 1.012, 0.538, 0.114, rubber, -0.141, -0.078, 0, 0.072);
  slab(grip, 0.19, 0.515, 0.343, 0.081, red, 0.292, 0.13, 0, 0.048);
  for (let j = 0; j < 6; j++)
    slab(
      grip,
      0.46,
      0.039,
      0.537,
      0.017,
      rubber,
      0.015,
      -0.537 + j * 0.084,
      0,
      0.013,
    );
  slab(grip, 0.571, 0.108, 0.561, 0.053, steel, 0, -0.683, 0, 0.038);

  const detail = group(p);
  const ig = rot(group(detail, -1.72, 3.062, -0.744), -0.047, -0.13, 0.184);
  const insta = ramp(["#594aff", "#b22bf9", "#ff1356", "#ff8e25", "#ffcd54"]);
  slab(
    ig,
    1.39,
    1.39,
    0.28,
    0.366,
    solid("#cc1984", 0.24, 0.27),
    0,
    0,
    0,
    0.096,
  );
  setUV(
    slab(ig, 1.38, 1.38, 0.107, 0.347, insta, 0, 0, 0.116, 0.046),
    1.38,
    1.38,
  );
  const camera = edgePath(0.953, 0.953, 0.282);
  camera.holes.push(edgePath(0.782, 0.782, 0.217));
  extrude(ig, camera, 0.053, 0.007, snow, 0, 0, 0.182);
  hoop(ig, 0.214, 0.047, snow, 0, 0, 0.19);
  dot(ig, 0.06, 0.04, snow, 0.254, 0.254, 0.19);
  const fb = rot(group(detail, -2.077, 1.022, 0.939), -0.2, 0.57, -0.198);
  dot(fb, 0.672, 0.235, blue, 0, 0, 0);
  const f = new T.Shape();
  f.moveTo(-0.11, -0.63);
  f.lineTo(0.135, -0.63);
  f.lineTo(0.135, -0.066);
  f.lineTo(0.32, -0.066);
  f.lineTo(0.35, 0.132);
  f.lineTo(0.135, 0.132);
  f.bezierCurveTo(0.113, 0.39, 0.156, 0.391, 0.344, 0.381);
  f.lineTo(0.344, 0.562);
  f.bezierCurveTo(-0.028, 0.632, -0.125, 0.526, -0.112, 0.132);
  f.lineTo(-0.28, 0.132);
  f.lineTo(-0.28, -0.066);
  f.lineTo(-0.11, -0.066);
  f.closePath();
  extrude(fb, f, 0.07, 0.008, snow, 0, 0, 0.132);
  const heart = rot(group(detail, 0.849, 3.802, -0.65), -0.18, 0.43, -0.15);
  slab(heart, 1.364, 1.061, 0.24, 0.311, red, 0, 0, 0, 0.094);
  glyph(
    heart,
    [
      [-0.214, -0.4],
      [0.16, -0.4],
      [-0.11, -0.692],
    ],
    red,
    0.179,
    0.022,
    0,
    0,
    0,
  );
  const h = new T.Shape();
  h.moveTo(0, -0.321);
  h.bezierCurveTo(-0.815, 0.206, -0.19, 0.469, 0, 0.209);
  h.bezierCurveTo(0.19, 0.469, 0.815, 0.206, 0, -0.321);
  extrude(heart, h, 0.066, 0.017, snow, 0, 0, 0.157);
  return detail;
}
function search(p, M) {
  const { navy, chrome, silver, blue, cobalt, sky, aqua, white, ice, red } = M;
  const matte = solid("#0d1831", 0.44, 0.42);
  const tablet = rot(group(p, -0.39, 2.007, -0.686), -0.229, 0.247, 0.007);
  slab(tablet, 4.618, 3.568, 0.219, 0.292, silver, 0, 0, -0.064, 0.087);
  slab(tablet, 4.613, 3.543, 0.095, 0.274, chrome, 0, 0, 0.017, 0.037);
  slab(tablet, 4.561, 3.506, 0.081, 0.253, matte, 0, 0, 0.064, 0.035);
  screenFace(
    tablet,
    4.331,
    3.188,
    0.015,
    0.136,
    searchScreen(),
    0,
    0.037,
    0.114,
  );
  dot(tablet, 0.031, 0.016, sky, 0, 1.687, 0.111);
  slab(tablet, 0.714, 0.026, 0.018, 0.013, chrome, 0, -1.628, 0.112, 0.006);

  const detail = group(p);
  const graph = rot(group(detail, 1.398, 0.222, 1.004), 0, 0.12, 0);
  const rgba = [
    enamel("#8addff", 0.35, 0.19, 0.6),
    enamel("#3887ff", 0.43, 0.178, 0.76),
    blue,
    cobalt,
  ];
  const path = [];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.55;
    const h = [0.71, 1.05, 1.684, 2.427][i];
    slab(graph, 0.468, h, 0.556, 0.061, rgba[i], x, h * 0.5, 0, 0.037);
    slab(graph, 0.451, 0.064, 0.535, 0.032, chrome, x, h + 0.012, 0, 0.023);
    slab(graph, 0.43, 0.046, 0.538, 0.023, rgba[i], x, h + 0.057, 0, 0.019);
    path.push([x, h + 0.536, 0.35]);
  }
  path.unshift([-0.998, 1.129, 0.35]);
  path.push([1.053, 3.331, 0.35]);
  for (let j = 1; j < path.length; j++) {
    line(graph, path[j - 1], path[j], 0.057, red);
    if (j < path.length - 1) sphere(graph, 0.058, red, ...path[j]);
  }
  const head = glyph(
    graph,
    [
      [-0.246, -0.091],
      [0, 0.271],
      [0.246, -0.091],
    ],
    red,
    0.14,
    0.026,
    1.053,
    3.331,
    0.35,
  );
  head.rotation.z = -0.562;

  // Ground glass with a convex profile. Two nickel bezels sandwich the lens.
  const mag = rot(group(p, -0.778, 1.932, 0.937), -0.263, 0.342, 0.021);
  const gunmetal = solid("#29446a", 0.96, 0.194);
  hoop(mag, 1.002, 0.098, chrome, 0, 0, 0);
  hoop(mag, 1.011, 0.055, gunmetal, 0, 0, 0.057);
  hoop(mag, 0.96, 0.026, silver, 0, 0, 0.083);
  hoop(mag, 0.933, 0.018, navy, 0, 0, 0.064);
  const optical = new T.MeshPhysicalMaterial({
    color: "#dcf5ff",
    metalness: 0,
    roughness: 0.034,
    ior: 1.45,
    transmission: 0.97,
    thickness: 0.46,
    clearcoat: 0.57,
    clearcoatRoughness: 0.063,
    attenuationDistance: 1.79,
    attenuationColor: "#85ceff",
    specularIntensity: 0.84,
  });
  const lens = sphere(mag, 0.947, optical, 0, 0, 0);
  lens.scale.z = 0.224;
  lens.castShadow = false;
  const glint = new T.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.67,
    depthWrite: false,
  });
  for (const [radius, length, offset, width] of [
    [0.842, 0.76, 1.974, 0.023],
    [0.79, 0.35, 2.37, 0.012],
    [0.868, 0.352, -0.642, 0.015],
  ]) {
    const streak = mesh(
      mag,
      new T.TorusGeometry(radius, width, 8, 32, length),
      glint,
      0,
      0,
      0.117,
    );
    streak.rotation.z = offset;
    streak.castShadow = false;
  }
  const axis = rot(group(mag), 0, 0, -0.602);
  const grip = (r, y, length, m, b = 0.02) =>
    disc(axis, r, length, m, 0, -y, 0, b);
  grip(0.113, 1.233, 0.434, chrome);
  grip(0.172, 1.152, 0.132, silver);
  grip(0.186, 1.389, 0.184, chrome);
  grip(0.178, 1.806, 0.834, matte, 0.049);
  for (let j = 0; j < 11; j++)
    grip(0.183, 1.536 + j * 0.058, 0.025, gunmetal, 0.01);
  for (const at of [1.452, 2.182]) grip(0.191, at, 0.061, chrome);
  grip(0.177, 2.246, 0.095, gunmetal, 0.039);
  return detail;
}

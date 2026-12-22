// Software renderer for browsers without accelerated WebGL 2.
// Cache the inverse sphere projection, then move only the longitude per frame.
import { parts, movement, frames, homes, relief, unit, pi } from "./parts";
const sheet = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
function planet(image) {
  const w = image.width,
    h = image.height,
    raw = sheet(w, h).getContext("2d");
  raw.drawImage(image, 0, 0);
  const tex = raw.getImageData(0, 0, w, h).data;
  const n = 392,
    view = sheet(n, n),
    c = view.getContext("2d"),
    pixels = c.createImageData(n, n);
  const u = new Float32Array(n * n),
    v = new Uint32Array(n * n);
  const light = new Float32Array(n * n),
    edge = new Float32Array(n * n),
    intensity = new Float32Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const dx = (2 * (x + 0.5)) / n - 1,
        dy = 1 - (2 * (y + 0.5)) / n;
      const r = dx * dx + dy * dy;
      if (r >= 1) continue;
      const z = Math.sqrt(1 - r),
        j = y * n + x;
      u[j] = w * (13 / 36 + Math.atan2(dx, z) / (2 * pi)) + 2 * w;
      v[j] =
        4 * w * Math.min(h - 1, Math.floor(h * (0.5 - Math.asin(dy) / pi)));
      light[j] = Math.max(0, -0.46 * dx + 0.53 * dy + 0.703 * z) ** 32 * 55;
      edge[j] = 0.65 * 255 * (1 - z) ** 3;
      intensity[j] = 0.93 + 0.07 * z;
      pixels.data[j * 4 + 3] = 255 * unit((1 - r) * n * 0.25);
    }
  let last = -1;
  return (spin) => {
    const offset = ((spin / (2 * pi)) % 1) * w;
    if (Math.abs(last - offset) < 0.1) return view;
    last = offset;
    const out = pixels.data;
    for (let j = 0; j < n * n; j++) {
      const k = j * 4;
      if (out[k + 3] === 0) continue;
      const a = u[j] - offset,
        q = a | 0,
        t = a - q,
        idx = v[j] + (q % w) * 4,
        idx2 = idx + 4;
      for (let ch = 0; ch < 3; ch++) {
        out[k + ch] =
          ((1 - t) * tex[idx + ch] + t * (tex[idx2 + ch] || 0)) * intensity[j] +
          light[j] +
          edge[j] * (0.26 + ch * 0.3);
      }
    }
    c.putImageData(pixels, 0, 0);
    return view;
  };
}
export function software(layers, images) {
  // The globe at rest is a pre-rendered image (assets/globe.webp); the per-pixel spinning
  // globe is only built once it actually turns, after the visitor interacts.
  let spinning = null;
  const earth = (spin) => {
    const turn = (((spin / (2 * pi)) % 1) + 1) % 1;
    if (!spinning && Math.min(turn, 1 - turn) < 5e-4) return images.globe;
    if (!spinning) spinning = planet(images.planet);
    return spinning(spin);
  };
  const surfaces = Array.from(
    layers.querySelectorAll(".tt-partcanvas"),
    (canvas) => canvas.getContext("2d"),
  );
  const last = [];
  return (i, partClock, clock, focus, tilt) => {
    const ctx = surfaces[i],
      [cx, cy, scale] = homes[i];
    const pose = movement(i, partClock, clock, focus);
    const now = [
      partClock.time,
      partClock.reset,
      focus,
      tilt.yaw,
      tilt.pitch,
      i === 3 ? pose.planet.spin : 0,
    ];
    if (last[i] && now.every((v, k) => Math.abs(v - last[i][k]) < 0.0002))
      return;
    last[i] = now;
    const length = ctx.canvas.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, length, length);
    ctx.imageSmoothingQuality = "high";
    const ratio = (length * scale) / 480;
    const pivotY = [0.46875, 0.48333, 0.50625, 0.50208][i];
    ctx.setTransform(
      ratio,
      0,
      0,
      ratio,
      length * 0.5 - cx * ratio,
      length * pivotY - cy * ratio,
    );
    let globe;
    for (const name of parts[i]) {
      const state = pose[name];
      if (state.alpha <= 0.001) continue;
      const [x, y, w, h] = frames[name];
      const z = relief(name, x + w / 2, y + h / 2) * 0.53;
      ctx.save();
      ctx.globalAlpha = state.alpha;
      if (name === "arrow") {
        ctx.beginPath();
        ctx.rect(860, 500, 520, 650);
        ctx.clip();
      }
      ctx.translate(
        state.x + state.dx + tilt.yaw * z,
        state.y + state.dy + tilt.pitch * z,
      );
      ctx.rotate(state.angle);
      ctx.scale(state.scale, state.scale);
      ctx.translate(-state.x, -state.y);
      if (name === "planet") {
        globe = earth(state.spin - tilt.yaw * 0.65);
        ctx.drawImage(globe, x, y, w, h);
      } else {
        ctx.drawImage(images[name], x, y, w, h);
        if (state.light > 0.005) {
          ctx.globalCompositeOperation = "screen";
          ctx.globalAlpha = state.light;
          ctx.drawImage(images[name], x, y, w, h);
        }
        if (name === "loupe") {
          const amount = unit(Math.abs(Math.sin(pose.planet.spin * 0.5)) * 5);
          if (amount > 0.01) {
            ctx.beginPath();
            ctx.ellipse(783, 958, 88, 83, -0.7, 0, 2 * pi);
            ctx.clip();
            ctx.globalAlpha = amount * 0.83;
            ctx.drawImage(globe, 633, 503, 658, 675);
          }
        }
        if (name === "browser") {
          const a = pose.pointer.ripple;
          ctx.strokeStyle = "rgba(150,225,255," + Math.sin(a * pi) + ")";
          ctx.beginPath();
          ctx.lineWidth = 5;
          ctx.arc(688, 390, 9 + 60 * a, 0, 2 * pi);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  };
}

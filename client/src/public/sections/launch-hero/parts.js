// The enamel finish (formerly finishes.js) is baked into the part images in assets/,
// so nothing is recomputed in the browser.
// Coordinates are millimetre-like units in the reference's 1254 square.
import { assets, bounds } from "./textures";
export const homes = [
  [315, 293, 0.715],
  [910, 306, 0.716],
  [316, 890, 0.646],
  [897, 899, 0.631],
];
export const parts = [
  ["cabinet", "processor", "bay0", "bay1", "bay2", "symbol"],
  ["browser", "phone", "pointer"],
  ["horn", "instagram", "facebook"],
  ["planet", "arrow", "loupe"],
];
export const frames = { ...bounds, planet: [690, 633, 472, 485] };

let pending;
export function loadParts() {
  if (!pending)
    pending = Promise.all(
      Object.entries(assets).map(async ([k, src]) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return [k, image];
      }),
    ).then(Object.fromEntries);
  return pending;
}
export const pi = Math.PI;
export const unit = (x) => Math.max(0, Math.min(1, x));
const ease = (a, b, t) => {
  const v = unit((t - a) / (b - a));
  return v * v * (3 - 2 * v);
};
const arrive = (a, b, t) => {
  const v = unit((t - a) / (b - a));
  return ease(0, 0.77, v) + 0.076 * Math.sin(pi * unit((v - 0.57) / 0.43)) ** 2;
};
const bell = (t, a, b, c) => ease(a, b, t) * (1 - ease(b, c, t));
// Keep the original hemisphere as the resting view between revolutions.
export function longitude(t, time) {
  const phase = (time + 3) % 16;
  return (
    2 * pi * (ease(0.51, 2.12, t) + ease(11.4, 16, phase)) +
    0.067 * Math.sin(time * 0.52)
  );
}
export function movement(i, { time: t, reset }, clock, focus) {
  const group = {};
  function set(name, opts = {}) {
    const [x, y, w, h] = frames[name];
    group[name] = {
      x: x + w / 2,
      y: y + h / 2,
      dx: 0,
      dy: 0,
      scale: 1,
      angle: 0,
      alpha: 1,
      light: 0,
      ...opts,
    };
  }
  if (i === 0) {
    set("cabinet");
    const lift = 1 - arrive(0.79, 1.54, t);
    set("processor", {
      dy: -lift * 100,
      dx: -lift * 12,
      angle: -0.17 * lift,
      scale: 1 - 0.26 * lift,
      alpha: ease(0.76, 0.92, t),
      light: 0.32 * bell(t, 1.19, 1.47, 1.81) + focus * 0.09,
    });
    for (let j = 0; j < 3; j++) {
      const at = 0.839 + 0.105 * j,
        u = 1 - arrive(at, at + 0.69, t);
      set("bay" + j, {
        dx: 82 * u,
        dy: 21 * u,
        alpha: ease(at, at + 0.16, t),
        light: bell(t, at + 0.38, at + 0.57, at + 0.86) * 0.23,
      });
    }
    const light = ease(1.28, 1.666, t);
    set("symbol", {
      alpha: light,
      scale: 0.8 + 0.2 * light,
      light: 0.25 * bell(t, 1.2, 1.51, 1.92),
    });
  }
  if (i === 1) {
    set("browser", { light: 0.14 * bell(t, 1.43, 1.55, 1.76) });
    const u = 1 - arrive(0.77, 1.522, t),
      v = 1 - arrive(1.012, 1.614, t);
    set("phone", {
      dx: -112 * u,
      dy: 56 * u,
      angle: -0.22 * u,
      scale: 1 - 0.56 * u,
      alpha: ease(0.72, 0.999, t),
    });
    const press = bell(t, 1.511, 1.625, 1.836);
    set("pointer", {
      dx: 148 * v,
      dy: 69 * v,
      angle: 0.33 * v,
      alpha: ease(1.025, 1.209, t),
      scale: (1 - 0.42 * v) * (1 - 0.16 * press),
    });
    const tap = ease(1.562, 2.032, t);
    group.pointer.ripple = tap;
  }
  if (i === 2) {
    set("horn", {
      angle: -0.04 * bell(t, 0.88, 1.1, 1.48),
      light: bell(t, 0.813, 1.04, 1.26) * 0.087,
    });
    for (let n = 0; n < 2; n++) {
      const name = n ? "facebook" : "instagram",
        start = 0.88 + n * 0.186;
      const a = arrive(start, start + 0.808, t),
        u = 1 - a;
      const [x, y] = n ? [518, 872] : [501, 721];
      set(name, {
        dx: (346 - x) * u + 33 * Math.sin(a * pi),
        dy: (842 - y) * u - 29 * Math.sin(a * pi),
        scale: 1 - 0.955 * u,
        angle: u * (n ? 0.74 : -0.74),
        alpha: ease(start, start + 0.14, t),
      });
    }
  }
  if (i === 3) {
    set("planet", { spin: longitude(t, clock) });
    // Swing the arrow about the center of its arc. Its tail emerges from behind the lens.
    const a = 1 - ease(0.868, 1.966, t);
    set("arrow", {
      x: 709,
      y: 556,
      angle: a * 0.987 - 0.021 * focus,
      alpha: ease(0.923, 1.16, t),
      light: 0.26 * bell(t, 1.65, 1.94, 2.32),
    });
    const v = 1 - arrive(0.68, 1.48, t);
    set("loupe", {
      dx: -111 * v,
      dy: 63 * v,
      scale: 1 - v * 0.56,
      alpha: ease(0.64, 0.934, t),
      angle: -v * 0.61,
    });
  }
  // The first part is always the body of the model. It retains its exact
  // size and opacity while the accessories soften out and animate back in.
  if (reset > 0) {
    for (const name of parts[i].slice(1)) {
      const piece = group[name];
      piece.alpha *= 1 - reset;
      // The arrow pivots away from its center, so fade it without scaling.
      if (name !== "arrow") piece.scale *= 1 - 0.14 * reset;
    }
  }
  return group;
}
// Each piece has its own surface in depth. At rest all surfaces project to
// the supplied artwork. The front, top and side of the cube meet at its ridge.
export function relief(name, x, y) {
  if (
    ["cabinet", "processor", "symbol"].includes(name) ||
    name.startsWith("bay")
  ) {
    const z = 78 + (x - 229) * 0.399 + (y - 340) * 0.288;
    const roof = y - 174 - 0.25 * (x - 121);
    const flank = x - 374;
    return (
      (z + Math.min(0, roof * 2.07, -flank * 1.79)) * 0.68 +
      (name === "cabinet" ? 0 : 6)
    );
  }
  switch (name) {
    case "browser":
      return (923 - x) * 0.232 - 35;
    case "pointer":
      return 90 + (713 - x) * 0.17;
    case "phone":
      return 46 + 0.123 * (x - 1106);
    case "horn": {
      const da = (x - 385) * 0.965 - (y - 831) * 0.265;
      const db = (y - 831) * 0.965 + (x - 385) * 0.265;
      const norm = Math.hypot(da / 116, db / 204);
      const flank =
        -37 +
        (x - 284) * 0.34 +
        Math.min(
          52,
          Math.sqrt(Math.max(0, 96 ** 2 - (y - 867 + 0.355 * (x - 209)) ** 2)) *
            0.535,
        );
      const dish = 84 - 92 * Math.max(0, 1 - norm ** 1.7) - da * 0.318;
      return flank + (dish - flank) * unit((1.14 - norm) / 0.28);
    }
    case "instagram":
    case "facebook":
      return 109 + 0.15 * (x - 515);
    case "arrow":
      return 163 - ((x - 994) ** 2 + (y - 890) ** 2) * 0.00146;
    case "loupe":
      return 187 - 0.132 * (x - 790) + 0.079 * (y - 940);
    default:
      return 0;
  }
}

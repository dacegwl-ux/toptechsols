// All times in seconds. The last part of the sequence blends into normal motion.
export const flightEnd = 1.48;
export const connectedAt = 2.16;
export const openingEnd = 2.72;
export const modelY = [0.225, 0.232, 0.723, 0.721];
const stagger = [0, 0.045, 0.075, 0.028];
const unit = (n) => Math.max(0, Math.min(1, n));
const smooth = (a, b, t) => {
  const s = unit((t - a) / (b - a));
  return s * s * (3 - 2 * s);
};
const pulse = (a, peak, b, t) => smooth(a, peak, t) * (1 - smooth(peak, b, t));

// Offsets are fractions of the full stage, measured from each home position.
// The four paths begin inside the hub, curve slightly, and arrive at rest.
function flight(t, i) {
  const sign = i % 2 ? 1 : -1;
  const up = i < 2 ? -1 : 1;
  const s = unit((t - 0.31 - stagger[i]) / (flightEnd - 0.31 - stagger[i]));
  const distance = 1 - (1 - s) ** 3 * (1 + 3 * s);
  const remaining = 1 - distance;
  const arc = 4 * distance * remaining;
  const size = smooth(0, 1, s);
  return {
    x: -sign * (0.278 * remaining - 0.016 * arc),
    y: (0.52 - modelY[i]) * remaining - 0.037 * arc,
    z: remaining * (i < 2 ? 3 : -9),
    scale: 0.045 + 0.955 * size,
    pitch: -up * 0.31 * remaining,
    yaw: -sign * 0.52 * remaining,
    roll: -sign * up * 0.115 * arc,
    shadow: smooth(0.52, 1, s),
  };
}

export function sampleOpening(t) {
  const stage =
    t < 0.31
      ? "charge"
      : t < flightEnd
        ? "launch"
        : t < connectedAt
          ? "connect"
          : t < openingEnd
            ? "flow"
            : "live";
  const emit = pulse(0, 0.37, 0.94, t);
  const connect = pulse(1.25, 1.64, 2.17, t);
  return {
    stage,
    models: stagger.map((_, i) => flight(t, i)),
    hubScale:
      1 + 0.056 * (1 - smooth(0.3, 0.9, t)) + 0.062 * emit + 0.027 * connect,
    charge: 0.96 * emit + 0.81 * connect + 0.38 * pulse(2.0, 2.2, 2.59, t),
    ring: smooth(0.17, 0.96, t),
    ringOpacity: pulse(0.17, 0.36, 0.91, t),
    label: smooth(flightEnd - 0.12, flightEnd + 0.24, t),
    // Each trace begins under the chip and terminates behind the device.
    trace: smooth(flightEnd, connectedAt, t),
    glow: pulse(1.85, 2.06, 2.58, t),
    flow: smooth(2.03, 2.41, t),
    idle: smooth(connectedAt, openingEnd, t),
  };
}

// Keep the reveal, head of light and junction on exactly the same SVG paths.
// Cache the geometry once so the animation never needs a layout measurement.
export function bindOpening(el) {
  const hub = el.querySelector(".tt-hub");
  const halo = el.querySelector(".tt-charge");
  const ring = el.querySelector(".tt-ring");
  const labels = el.querySelectorAll(".tt-service span");
  const beams = Array.from(el.querySelectorAll(".tt-beam"), (group) => {
    const path = group.querySelector(".tt-wire");
    const length = path.getTotalLength();
    return {
      path,
      length,
      tracks: group.querySelector(".tt-tracks"),
      joint: group.querySelector(".tt-joint"),
      head: group.querySelector(".tt-head"),
      bright: group.querySelector(".tt-current"),
      stream: group.querySelector(".tt-stream"),
    };
  });
  return (pose) => {
    if (el.dataset.sequence !== pose.stage) el.dataset.sequence = pose.stage;
    hub.style.transform = "scale(" + pose.hubScale + ")";
    hub.style.setProperty("--tt-seam", Math.min(1, 0.12 + pose.charge + pose.glow * 0.34));
    halo.style.opacity = pose.charge;
    ring.style.opacity = pose.ringOpacity;
    ring.style.transform =
      "translate(-50%, -50%) scale(" + (0.61 + 0.92 * pose.ring) + ")";
    beams.forEach(
      ({ path, length, tracks, joint, head, bright, stream }, i) => {
        const p = pose.trace;
        // Paths are authored device to center. A negative dash offset
        // reveals the final segment first, from the box outwards.
        tracks.setAttribute("stroke-dashoffset", -100 * (1 - p));
        tracks.style.opacity = p > 0 ? 1 : 0;
        const point = i < 2 ? 0.38 : 0.5;
        joint.style.opacity = smooth(point - 0.04, point + 0.05, p);
        bright.style.opacity = pose.glow;
        head.style.opacity = smooth(0, 0.17, p) * (1 - smooth(0.85, 1, p));
        if (p > 0 && p < 1) {
          const tip = path.getPointAtLength((1 - p) * length);
          head.setAttribute(
            "transform",
            "translate(" + tip.x + " " + tip.y + ")",
          );
        }
        stream.style.opacity = pose.flow;
        labels[i].style.opacity = pose.label;
        labels[i].style.translate = "0 " + (1 - pose.label) * 0.45 + "em";
      },
    );
  };
}

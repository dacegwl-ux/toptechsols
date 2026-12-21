// Shared geometry, float and pointer response in both renderers.
const cycles = [5.8, 6.6, 6.2, 7.1],
  starts = [0.04, 1.92, 3.25, 5.25];
export const angle = (i, t) => (t * 2 * Math.PI) / cycles[i] + starts[i];
export const modelScale = 0.847 * 1.1;
export const zoom = (focus) => 1 + 0.085 * focus;
export const lift = (rise, focus) => 0.154 * rise + 0.073 * focus;
export const maxYaw = (14 * Math.PI) / 180;
export const maxPitch = (10 * Math.PI) / 180;

// Exact integration of a critically damped spring. Angles are in radians.
// This responds consistently at 30, 60 and 120 Hz without a frame counter.
export function damp(state, angleKey, speedKey, target, seconds) {
  const omega = 23;
  const offset = state[angleKey] - target;
  const carry = state[speedKey] + omega * offset;
  const falloff = Math.exp(-omega * seconds);
  const delta = (offset + carry * seconds) * falloff;
  state[speedKey] = (state[speedKey] - omega * carry * seconds) * falloff;
  if (Math.abs(delta) < 0.00012 && Math.abs(state[speedKey]) < 0.003) {
    state[angleKey] = target;
    state[speedKey] = 0;
    return false;
  }
  state[angleKey] = target + delta;
  return true;
}

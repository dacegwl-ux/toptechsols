import { openingEnd } from "./opening.js";

// Only local part timers live here. The page intro alone controls the
// service positions, launch scales, T box, shadows and beam reveals.
const starts = [0.76, 0.72, 0.88, 0.51];
const ends = [1.94, 2.04, 1.89, 2.12];
const resetTime = 0.18;

export function createPartClocks() {
  const clocks = starts.map(() => ({ time: 0, reset: 0 }));
  const ages = starts.map(() => null);
  let previous = -1;
  return (dt, active, enabled, intro, tapped = false) => {
    const ready = enabled && intro >= openingEnd;
    const enter = ready && (tapped || active !== previous);
    previous = active;
    for (let i = 0; i < clocks.length; i++) {
      const part = clocks[i];
      if (!ready) ages[i] = null;
      else if (enter && active === i && (tapped || ages[i] === null)) ages[i] = 0;

      part.time = intro;
      part.reset = 0;
      if (ages[i] === null) continue;
      const age = ages[i];
      ages[i] += dt;
      if (age < resetTime) {
        // Ease just the accessories out before repeating their entrance.
        const u = age / resetTime;
        part.reset = u * u * (3 - 2 * u);
      } else {
        const t = starts[i] + age - resetTime;
        if (t < ends[i]) part.time = t;
        else ages[i] = null;
      }
    }
    return clocks;
  };
}

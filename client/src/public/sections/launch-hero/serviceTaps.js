// Keep the native anchor for the second tap, mouse, keyboard and assistive
// technology. Decide on click only, so a touch that turns into a scroll
// never counts as a preview or as confirmation.
const clamp = (n) => Math.max(-1, Math.min(1, n));

export function tapDirection(index, x, y, bounds) {
  const localX = (x - bounds.left) / bounds.width;
  const localY = (y - bounds.top) / bounds.height;
  const towardCenter = index % 2 ? -1 : 1;
  const component = (value, fallback) => {
    const sign = Math.abs(value) < 0.16 ? fallback : Math.sign(value);
    return sign * (0.58 + 0.42 * Math.abs(clamp(value)));
  };
  return {
    index,
    tx: component((localX - 0.5) / 0.43, towardCenter),
    ty: component((localY - 0.445) / 0.37, index < 2 ? 1 : -1),
  };
}

// Even a tap on the exact center gets a small, visible tilt. After the
// initial spring, keep a gentler angle for the selected service.
export function tapStrength(seconds) {
  const u = Math.max(0, Math.min(1, (seconds - 0.26) / 0.74));
  return 1 - 0.52 * u * u * (3 - 2 * u);
}

export function createServiceTaps(onChange) {
  let selection = null;
  let press = null;
  function clear() {
    press = null;
    if (selection) {
      selection = null;
      onChange(null);
    }
  }
  function begin(index, pointerType, point) {
    if (pointerType !== "touch") {
      clear();
      return;
    }
    press = { index, x: point.clientX, y: point.clientY, canceled: false };
  }
  function cancel() {
    if (press) press.canceled = true;
  }
  function activate(index, event) {
    const native = event.nativeEvent ?? event;
    const start = press?.index === index ? press : null;
    press = null;
    // Some Safari versions deliver the subsequent click as a MouseEvent.
    // Preserve the original touch until click, including after pointerleave.
    const touch = native.pointerType === "touch" ||
      (event.detail !== 0 && (start || native.sourceCapabilities?.firesTouchEvents));
    if (!touch || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      clear();
      return;
    }
    if (start?.canceled) {
      event.preventDefault();
      return;
    }
    if (selection?.index === index) {
      clear();
      return;
    }
    event.preventDefault();
    const bounds = event.currentTarget.getBoundingClientRect();
    selection = tapDirection(index, start?.x ?? event.clientX, start?.y ?? event.clientY, bounds);
    onChange(selection);
  }
  return { begin, cancel, activate, clear };
}

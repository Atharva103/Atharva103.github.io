// Touch-only pacing keeps ambient work regular on 60/90/120 Hz displays.
export const isMobileMotion = () => matchMedia('(max-width:900px) and (pointer:coarse)').matches;

export function createMobileFrameGate(enabled) {
  let due, previousRate;
  const ready = (now, rate = 30) => {
    if (!enabled) return true;
    const interval = 1000 / rate;
    if (due === undefined || rate !== previousRate) due = now;
    previousRate = rate;
    if (now + .5 < due) return false;
    // Drop missed deadlines rather than drawing a burst after a busy frame.
    due = now - due > interval ? now + interval : due + interval;
    return true;
  };
  ready.reset = () => { due = undefined; previousRate = undefined; };
  return ready;
}

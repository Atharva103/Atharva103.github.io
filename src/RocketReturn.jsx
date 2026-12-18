import { useEffect, useRef, useState } from 'react';
import playRocketLaunchSound from './rocketLaunchSound';
import './rocket-return.css';
import { createMobileFrameGate } from './mobileMotion';

const home = () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
  history.replaceState(history.state, '', '#home');
  const target = document.getElementById('home');
  target?.setAttribute('tabindex', '-1');
  target?.focus({ preventScroll: true });
};

export default function RocketReturn({ progressRing, visible, atEnd }) {
  const [phase, setPhase] = useState('idle');
  const [flightDuration, setFlightDuration] = useState(2050);
  const startY = useRef(0);
  const rocket = useRef(null);
  const launchSound = useRef(null);
  useEffect(() => () => launchSound.current?.(), []);
  useEffect(() => { if (phase === 'idle') launchSound.current?.(); }, [phase]);
  useEffect(() => {
    if (phase === 'idle') return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, timer = 0, mobileFlight = false;
    const stop = () => setPhase('idle');
    const pointer = event => { if (!event.target.closest('.rocket-return')) stop(); };
    const key = event => {
      if (['Escape','ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) stop();
    };
    const preference = () => { if (motion.matches) { home(); stop(); } };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', pointer);
    motion.addEventListener('change', preference);
    if (motion.matches) { home(); stop(); }
    else if (phase === 'igniting') timer = setTimeout(() => setPhase('flying'), 280);
    else if (matchMedia('(max-width: 900px) and (pointer: coarse)').matches) {
      mobileFlight = true;
      document.documentElement.dataset.mobileRocketFlight = 'true';
      const allowFrame = createMobileFrameGate(true);
      // Use one clock for the craft and the page, including slow phone frames.
      // Bound frame advances so a busy section cannot skip part of the ascent.
      const craftAnimations = rocket.current?.querySelector('.rocket-art')?.getAnimations() ?? [];
      craftAnimations.forEach(animation => animation.pause());
      let elapsed = 0, previous;
      const flight = now => {
        if (!allowFrame(now,60)) { frame=requestAnimationFrame(flight);return; }
        previous ??= now;
        elapsed = Math.min(flightDuration, elapsed + Math.min(34, now - previous));
        previous = now;
        const t = elapsed / flightDuration;
        const eased = t * t * (3 - 2 * t);
        window.scrollTo({ top: startY.current * (1 - eased), behavior: 'instant' });
        craftAnimations.forEach(animation => {
          animation.currentTime = elapsed + Number(animation.effect?.getTiming().delay ?? 0);
        });
        if (t < 1) frame = requestAnimationFrame(flight);
        else { home(); stop(); }
      };
      frame = requestAnimationFrame(flight);
    }
    else {
      const duration = flightDuration;
      let started;
      const flight = now => {
        started ??= now;
        const t = Math.min(1, (now - started) / duration);
        const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo({ top: startY.current * (1 - eased), behavior: 'instant' });
        if (t < 1) frame = requestAnimationFrame(flight);
        else { home(); stop(); }
      };
      frame = requestAnimationFrame(flight);
    }
    return () => {
      clearTimeout(timer); cancelAnimationFrame(frame);
      if (mobileFlight) delete document.documentElement.dataset.mobileRocketFlight;
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', pointer);
      motion.removeEventListener('change', preference);
    };
  }, [phase, flightDuration]);
  const launch = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (phase !== 'idle') return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    launchSound.current?.();
    launchSound.current = playRocketLaunchSound(reduced ? .7 : 1.83 + Math.min(.55, scrollY * .000035));
    if (reduced) { home(); return; }
    startY.current = scrollY;
    setFlightDuration(matchMedia('(max-width: 900px) and (pointer: coarse)').matches
      ? 3200 + Math.min(6800, startY.current * .18)
      : 2050 + Math.min(650, startY.current * .035));
    setPhase('igniting');
  };
  return <a ref={rocket} className="back-top rocket-return" href="#home" onClick={launch}
    data-phase={phase} data-ready={atEnd || undefined}
    style={{ '--rocket-flight-duration': `${flightDuration}ms` }}
    aria-label={phase !== 'idle' ? 'Launching to top' : atEnd ? 'Launch to top' : 'Back to top'}
    hidden={!visible && phase === 'idle'} aria-busy={phase !== 'idle' || undefined}>
    <span className="rocket-return-label" aria-hidden="true">{phase === 'idle' ? 'Launch to top' : 'Lifting off'}</span>
    <svg className="back-top-ring" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <circle className="back-top-track" cx="22" cy="22" r="20" strokeWidth=".6" />
      <circle ref={progressRing} className="back-top-progress" cx="22" cy="22" r="20" pathLength="100" strokeWidth=".8" strokeDasharray="100" strokeDashoffset="100" strokeLinecap="round" transform="rotate(-90 22 22)" />
    </svg>
    <span className="rocket-art" aria-hidden="true">
      <svg className="return-rocket" viewBox="0 0 56 76" fill="none">
        <defs>
          <linearGradient id="orbiter-hull" x1="20" y1="20" x2="36" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#6c7a86"/><stop offset=".28" stopColor="#edf1f2"/><stop offset=".48" stopColor="#d2dbdf"/><stop offset=".8" stopColor="#8c9ca8"/><stop offset="1" stopColor="#455463"/></linearGradient>
          <linearGradient id="orbiter-wing" x1="11" y1="35" x2="43" y2="60" gradientUnits="userSpaceOnUse"><stop stopColor="#e2e8eb"/><stop offset=".5" stopColor="#a1b0ba"/><stop offset="1" stopColor="#566877"/></linearGradient>
          <linearGradient id="orbiter-glass" x1="25" y1="14" x2="31" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#7bacc6"/><stop offset=".4" stopColor="#233e51"/><stop offset="1" stopColor="#070e16"/></linearGradient>
          <linearGradient id="orbiter-plume" x1="28" y1="62" x2="28" y2="79" gradientUnits="userSpaceOnUse"><stop stopColor="#f0faff"/><stop offset=".3" stopColor="#98cee9" stopOpacity=".85"/><stop offset="1" stopColor="#729abe" stopOpacity="0"/></linearGradient>
        </defs>
        <g className="rocket-exhaust"><path d="M22 63 24 77 27 64M29 64 32 77 34 63" fill="url(#orbiter-plume)"/><path d="M25 63 28 82 31 63" fill="url(#orbiter-plume)"/></g>
        <g className="rocket-body">
          <path d="M23 29 5 54 5 60 24 54M33 29 51 54 51 60 32 54" fill="#17212b" stroke="#6b7d8b" strokeWidth=".7" strokeLinejoin="round"/>
          <path d="M23 33 8 54 8 57 24 52M33 33 48 54 48 57 32 52" fill="url(#orbiter-wing)"/>
          <path d="M28 3C23 7 21.5 16 22 27L23 48 21 60 24 63H32L35 60 33 48 34 27C34.5 16 33 7 28 3Z" fill="url(#orbiter-hull)" stroke="#9cabb5" strokeWidth=".6"/>
          <path d="M28 3C25.6 5.2 24 8.8 23.2 12H32.8C32 8.8 30.4 5.2 28 3Z" fill="#25313b"/>
          <path d="M24 16.5 27.4 15.2V20L23.6 21ZM28.6 15.2 32 16.5 32.4 21 28.6 20Z" fill="url(#orbiter-glass)" stroke="#17232d" strokeWidth=".7"/>
          <path d="M23.7 22.3 26.8 21.4M29.2 21.4 32.3 22.3" stroke="#2e3c47" strokeWidth="1"/>
          <path d="M24.5 27.5H31.5V51H24.5Z" fill="#b5c1c8" fillOpacity=".45" stroke="#647786" strokeWidth=".45"/>
          <path d="M28 27.5V51M24.5 34H31.5M24.5 44.5H31.5M10 53 22.5 47M46 53 33.5 47" stroke="#718492" strokeWidth=".45"/>
          <path d="M27.3 48 25.5 60 28 63 30.5 60 28.7 48Z" fill="#263541" stroke="#8e9fa9" strokeWidth=".4"/>
          <path d="M22 59 20.5 64H25.5L25 59M31 59 30.5 64H35.5L34 59M26 61 25.5 66H30.5L30 61" fill="#16212b" stroke="#8797a3" strokeWidth=".6"/>
          <path d="M24.2 24.5H26.5" stroke="#dba184" strokeWidth=".7"/>
        </g>
      </svg>
      <span className="rocket-wake" />
    </span>
  </a>;
}

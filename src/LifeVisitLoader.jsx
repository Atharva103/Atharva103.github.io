import { useEffect, useRef, useState } from 'react';
import './life-visit-loader.css';

export default function LifeVisitLoader({ onComplete }) {
 const [progress, setProgress] = useState(0);
 const [revealing, setRevealing] = useState(false);
 const [slow, setSlow] = useState(false);
 const complete = useRef(onComplete), label = useRef(null);
 complete.current = onComplete;
 useEffect(() => {
  let fontsReady = false, finished = false, cancelled = false, revealTimer, finishTimer;
  const start = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previous = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  label.current?.focus({ preventScroll: true });
  const check = () => {
   if (finished || cancelled) return;
   const scene = document.querySelector('.life-scene');
   const ready = scene?.dataset.foreground === 'ready' && scene.dataset.rendered === 'true';
   const fallback = scene?.dataset.fallback === 'true';
   setProgress((fontsReady ? 25 : 0) + (scene ? 20 : 0) + (ready || fallback ? 55 : 0));
   if (!fontsReady || (!ready && !fallback)) return;
   finished = true;
   observer.disconnect();
   clearTimeout(slowTimer);
   // Let the loaded frame settle and the progress line finish before dissolving.
   revealTimer = setTimeout(() => {
    if (cancelled) return;
    setRevealing(true);
    finishTimer = setTimeout(() => complete.current(), reduced ? 0 : 700);
   }, Math.max(reduced ? 0 : 350, 650 - (performance.now() - start)));
  };
  const observer = new MutationObserver(check);
  observer.observe(document.body, { subtree: true, childList: true, attributes: true,
   attributeFilter: ['data-foreground', 'data-rendered', 'data-fallback'] });
  const slowTimer = setTimeout(() => setSlow(true), 20000);
  // The Life stylesheet is lazy loaded. Wait for its handwriting face explicitly,
  // rather than resolving document.fonts.ready before that stylesheet arrives.
  const waitForFonts = async () => {
   if (!document.querySelector('.life-world')) return;
   try {
    await document.fonts.load('32px LifeHand');
    await document.fonts.ready;
   } catch { /* A missing optional font must not prevent the scene opening. */ }
   if (!cancelled) { fontsReady = true; check(); }
  };
  const fontObserver = new MutationObserver(() => {
   if (!document.querySelector('.life-world')) return;
   fontObserver.disconnect();
   void waitForFonts();
  });
  fontObserver.observe(document.body, { subtree: true, childList: true });
  if (document.querySelector('.life-world')) { fontObserver.disconnect(); void waitForFonts(); }
  check();
  return () => {
   cancelled = true;
   observer.disconnect(); fontObserver.disconnect();
   clearTimeout(slowTimer); clearTimeout(revealTimer); clearTimeout(finishTimer);
   document.documentElement.style.overflow = previous;
  };
 }, []);
 return <div className="life-visit-loader" data-revealing={revealing || undefined}>
  <div className="life-visit-loader-copy" ref={label} tabIndex={-1} role="status" aria-live="polite" aria-label="Loading Atharva's Life portfolio">
   <p>Atharva</p>
   <div className="life-visit-loader-track" aria-hidden="true"><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
   <small>{revealing ? 'Welcome.' : 'Loading a little beyond the code…'}</small>
   {slow && !revealing && <a href="#home">Taking a little longer. Back to the technical portfolio ↗</a>}
  </div>
 </div>;
}

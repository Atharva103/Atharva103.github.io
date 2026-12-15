import { useEffect } from 'react';

// Keep the original recording intact; only its playback gain follows the scroll.
export default function useLifeMusic(pendingLaunch) {
 useEffect(() => {
  if (pendingLaunch) return;
  const song = new Audio('/audio/Latest_song.mp3');
  song.preload = 'auto';
  song.loop = true;
  song.volume = 0;
  let context, gain, frame, started = false, priming = false;
  let disposed = false, playing = false, level = 0, target = 0, lastTime = 0;
  let trigger = Infinity, end = Infinity, heroEnd = 0;

  const measure = () => {
   const contact = document.getElementById('life-contact');
   if (!contact) return;
   trigger = contact.getBoundingClientRect().top + scrollY
    + Math.max(0, contact.offsetHeight - innerHeight) + innerHeight * .08;
   end = Math.max(trigger + 1, document.documentElement.scrollHeight - innerHeight);
   const hero = document.querySelector('.life-hero');
   heroEnd = hero ? hero.getBoundingClientRect().bottom + scrollY : innerHeight;
  };
  const play = () => {
   if (disposed || playing || priming || document.hidden) return;
   playing = true;
   song.play().catch(() => { playing = false; });
  };
  const animate = time => {
   const delta = lastTime ? Math.min((time - lastTime) / 1000, .1) : 0;
   lastTime = time;
   level += (target - level) * (1 - Math.exp(-delta * 2));
   if (gain) gain.gain.setTargetAtTime(level, context.currentTime, .08);
   else song.volume = level;
   if (!disposed && Math.abs(target - level) > .001) frame = requestAnimationFrame(animate);
   else { frame = null; lastTime = 0; }
  };
  const sync = () => {
   if (!started && scrollY > trigger) started = true;
   if (!started) return;
   const progress = Math.max(0, Math.min(1, (scrollY - trigger) / (end - trigger)));
   const smooth = progress * progress * (3 - 2 * progress);
   // After the song has begun, returning to the hero gently lifts it above
   // the quiet reading level, while the final scene remains the loudest.
   const opening = Math.max(0, Math.min(1, (heroEnd - scrollY) / Math.max(1, heroEnd * .75)));
   const openingSmooth = opening * opening * (3 - 2 * opening);
   target = .14 + .18 * openingSmooth + .46 * smooth;
   play();
   if (!frame) frame = requestAnimationFrame(animate);
  };
  // Unlock both media playback and Web Audio on an actual interaction. A gain
  // node also provides smooth volume changes on iOS, where media.volume is fixed.
  const unlock = () => {
   if (disposed || document.hidden) return;
   if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
     context = new AudioContext();
     gain = context.createGain();
     gain.gain.value = 0;
     context.createMediaElementSource(song).connect(gain);
     gain.connect(context.destination);
     song.volume = 1;
    } else song.volume = 0;
   }
   if (context?.state === 'suspended') void context.resume().catch(() => {});
   if (started) { play(); return; }
   if (priming) return;
   priming = true;
   song.play().then(() => {
    priming = false;
    if (disposed) { song.pause(); return; }
    if (started && !document.hidden) { playing = true; sync(); }
    else { song.pause(); song.currentTime = 0; }
   }).catch(() => { priming = false; });
  };
  const resize = () => { measure(); sync(); };
  const visibility = () => {
   if (document.hidden) { song.pause(); playing = false; }
   else if (started) sync();
  };
  measure();
  const observer = new ResizeObserver(resize);
  observer.observe(document.querySelector('.life-main'));
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchend', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', visibility);
  return () => {
   disposed = true;
   cancelAnimationFrame(frame);
   observer.disconnect();
   window.removeEventListener('scroll', sync);
   window.removeEventListener('resize', resize);
   window.removeEventListener('pointerdown', unlock);
   window.removeEventListener('touchend', unlock);
   window.removeEventListener('keydown', unlock);
   document.removeEventListener('visibilitychange', visibility);
   song.pause();
   song.removeAttribute('src');
   song.load();
   if (context) void context.close().catch(() => {});
  };
 }, [pendingLaunch]);
}

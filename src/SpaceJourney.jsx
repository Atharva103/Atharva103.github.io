import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './space-journey.css';
import EarthHorizon from './EarthHorizon';
import SolarPassage from './SolarPassage';
import DepartureFlight from './DepartureFlight';
import LifeApproach from './life/LifeApproach';
import InterstellarPassage, { prepareInterstellarCloud } from './InterstellarPassage';

const INTRO_KEY = 'atharva-universe-entered';
export function needsLaunch() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.location.hash && window.location.hash !== '#home') return false;
  try { return sessionStorage.getItem(INTRO_KEY) !== '1'; } catch { return true; }
}

const MODEL_COMMAND = 'python atharva.py';
const flightChecks = ['Preparing the flight path', 'Opening an interstellar route', 'Destination: Atharva\u2019s Universe'];

// A quiet, locally synthesised entry cue, unlocked by the visitor's gesture.
function playInferenceCue(context) {
  const start = context.currentTime + .03;
  const master = context.createGain();
  master.gain.value = .1;
  master.connect(context.destination);
  [196, 293.665, 392, 587.33].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency * .82, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency, start + .6);
    const when = start + index * .11;
    envelope.gain.setValueAtTime(0, when);
    envelope.gain.linearRampToValueAtTime(.23, when + .15);
    envelope.gain.exponentialRampToValueAtTime(.001, when + 1.35);
    oscillator.connect(envelope).connect(master);
    oscillator.start(when);
    oscillator.stop(when + 1.45);
  });
  const noise = context.createBuffer(1, Math.floor(context.sampleRate * 1.25), context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const air = context.createGain();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.Q.value = .6;
  filter.frequency.setValueAtTime(250, start);
  filter.frequency.exponentialRampToValueAtTime(1400, start + .55);
  filter.frequency.exponentialRampToValueAtTime(350, start + 1.2);
  air.gain.setValueAtTime(0, start);
  air.gain.linearRampToValueAtTime(.08, start + .45);
  air.gain.exponentialRampToValueAtTime(.001, start + 1.2);
  source.connect(filter).connect(air).connect(master);
  source.start(start);
  source.stop(start + 1.25);
}

// Gesture-unlocked, filtered air/engine cue; follows the existing mute control.
function playTravelWhoosh(context) {
  const start=context.currentTime,buffer=context.createBuffer(1,context.sampleRate,context.sampleRate);
  const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=buffer;source.loop=true;filter.type='bandpass';filter.Q.value=.45;
  filter.frequency.setValueAtTime(180,start);filter.frequency.exponentialRampToValueAtTime(700,start+2.9);filter.frequency.exponentialRampToValueAtTime(2400,start+4);filter.frequency.exponentialRampToValueAtTime(1700,start+5.4);filter.frequency.exponentialRampToValueAtTime(220,start+7.7);
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.035,start+.65);gain.gain.linearRampToValueAtTime(.05,start+2.9);gain.gain.linearRampToValueAtTime(.18,start+3.8);gain.gain.linearRampToValueAtTime(.14,start+5.2);gain.gain.linearRampToValueAtTime(.045,start+6.4);gain.gain.linearRampToValueAtTime(0,start+7.7);
  source.connect(filter).connect(gain).connect(context.destination);source.start(start);source.stop(start+7.8);
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
}

export function LaunchSequence({ onComplete, onReveal, sharedJourney, returnFocusRef }) {
  const [phase, setPhase] = useState('uplinking');
  const [command, setCommand] = useState('');
  const [reply, setReply] = useState('Type the command, or use the launch button below.');
  const [progress, setProgress] = useState(0);
  const departureStarted = useRef(0);
  const fallbackJourney = useRef({ approach: 0, passage: 0, arrival: 0, phase: 'uplinking' });
  const journey = sharedJourney || fallbackJourney;
  journey.current.phase = phase;
  useEffect(() => { Object.assign(journey.current, { approach: 0, passage: 0, arrival: 0, cruise: 0, cruiseSeconds: 0, departureTurn: 0 }); }, [journey]);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try { return sessionStorage.getItem('atharva-entry-sound') !== 'off'; } catch { return true; }
  });
  const audio = useRef(null);
  const soundPreference = useRef(soundEnabled);
  soundPreference.current = soundEnabled;
  const dialog = useRef(null);
  const mobileTerminalHeight = useRef(null);
  const callback = useRef(onComplete);
  callback.current = onComplete;
  const revealCallback = useRef(onReveal);
  revealCallback.current = onReveal;
  const finish = () => {
    if(phase==='life-zoom'){window.location.hash='#life';return;}
    journey.current.phase = 'idle';
    journey.current.arrival = 1;
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* Storage may be unavailable. */ }
    callback.current();
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const prepareAudio = () => {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) {
        audio.current ??= new Audio();
        void audio.current.resume().catch(() => {});
      }
    } catch { /* Entry remains usable if audio is unavailable. */ }
  };
  const beginInference = () => {
    if (matchMedia('(max-width:600px)').matches && dialog.current) {
      const stage=dialog.current.querySelector('.launch-stage');
      const header=dialog.current.querySelector('.launch-topline');
      const terminal=dialog.current.querySelector('.launch-console');
      if(stage&&header&&terminal){
        dialog.current.style.setProperty('--mobile-launch-stage-offset',`${stage.getBoundingClientRect().top-header.getBoundingClientRect().bottom}px`);
        mobileTerminalHeight.current=terminal.getBoundingClientRect().height;
      }
    }
    document.getElementById('main-content')?.style.setProperty('--journey-arrival', '0');
    if (soundEnabled) prepareAudio();
    Object.assign(journey.current, { approach: 0, passage: 0, arrival: 0, cruise: 0, cruiseSeconds: 0, departureTurn: 0 });
    setPhase('running');
  };
  useLayoutEffect(()=>{
    if(phase!=='running'||mobileTerminalHeight.current===null)return;
    const terminal=dialog.current?.querySelector('.launch-console');
    if(!terminal||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const from=mobileTerminalHeight.current,to=terminal.getBoundingClientRect().height;
    const animation=terminal.animate?.([{height:`${from}px`},{height:`${to}px`}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
    return()=>animation?.cancel();
  },[phase]);
  const beginLife = () => {
    if(phase!=='ready')return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){window.location.hash='#life';return;}
    // Prepare the destination behind the existing, still-playing Earth shot.
    window.dispatchEvent(new Event('atharva:prepare-life'));
    setPhase('life-zoom');
  };
  const toggleSound = () => {
    const enabled = !soundEnabled;
    setSoundEnabled(enabled);
    if (enabled) prepareAudio();
    if (!enabled && audio.current) void audio.current.suspend().catch(() => {});
    try { sessionStorage.setItem('atharva-entry-sound', enabled ? 'on' : 'off'); } catch { /* Optional preference. */ }
  };
  useEffect(() => () => { if (audio.current) void audio.current.close().catch(() => {}); }, []);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    const oldFocus = returnFocusRef?.current || document.activeElement;
    const background = [...document.querySelectorAll('.site-header, main, .site-footer, .back-top, .skip-link')];
    const previousInert = background.map((node) => node.inert);
    background.forEach((node) => { node.inert = true; });
    document.body.style.overflow = 'hidden';
    dialog.current.focus({ preventScroll: true });
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => { if (motion.matches) finishRef.current(); };
    const keys = (event) => {
      if (event.key === 'Escape') finishRef.current();
      if (event.key !== 'Tab') return;
      const controls = [...dialog.current.querySelectorAll('button:not(:disabled), input:not(:disabled)')];
      const first = controls[0], last = controls.at(-1);
      if (!first) { event.preventDefault(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keys);
    motion.addEventListener('change', preference);
    return () => {
      document.body.style.overflow = originalOverflow;
      background.forEach((node, index) => { node.inert = previousInert[index]; });
      document.removeEventListener('keydown', keys);
      motion.removeEventListener('change', preference);
      requestAnimationFrame(() => {
        if (oldFocus instanceof HTMLElement && oldFocus !== document.body && oldFocus.isConnected && !oldFocus.closest('.launch-sequence')) oldFocus.focus({ preventScroll: true });
        else document.querySelector('.hero-actions a')?.focus({ preventScroll: true });
      });
    };
  }, []);

  useEffect(() => {
    if (phase === 'uplinking' || phase === 'connected') {
      const timer = window.setTimeout(() => setPhase(phase === 'uplinking' ? 'connected' : 'ready'), phase === 'uplinking' ? 850 : 650);
      return () => clearTimeout(timer);
    }
    if (phase === 'ready') dialog.current.focus({ preventScroll: true });
    if (phase === 'life-zoom') {
      dialog.current.querySelector('.launch-skip')?.focus({preventScroll:true});
      const start=performance.now();let frame=0,revealStart=0;
      const smooth=(a,b,value)=>{const t=Math.max(0,Math.min(1,(value-a)/(b-a)));return t*t*t*(t*(t*6-15)+10);};
      const zoom=now=>{
        const elapsed=now-start;
        // Stay on the original Earth video from departure until the reveal.
        // There is no regional image, replacement sphere or second camera.
        // Conceal the orbital texture in atmospheric haze before the valley
        // emerges, so the two ground planes never visibly overlap.
        const values={
          '--life-cloud':smooth(450,2100,elapsed)*.62,
          '--life-air':smooth(600,2700,elapsed),
          '--life-earth-fade':smooth(2700,2850,elapsed),
          '--life-cloud-pass':smooth(350,1700,elapsed)*(1-smooth(2400,4400,elapsed)),
        };
        for(const [name,value] of Object.entries(values))dialog.current?.style.setProperty(name,String(value));
        const scene=document.querySelector('.life-scene');
        const ready=scene?.dataset.foreground==='ready'||scene?.dataset.fallback==='true';
        const fontsReady=!document.fonts||document.fonts.status==='loaded';
        if(!revealStart&&elapsed>=2850&&((ready&&fontsReady)||elapsed>=8000))revealStart=now;
        const reveal=revealStart?Math.min(1,(now-revealStart)/2800):0;
        dialog.current?.style.setProperty('--life-reveal',String(smooth(0,1,reveal)));
        scene?.closest('.life-world')?.style.setProperty('--life-copy-reveal',String(smooth(.32,1,reveal)));
        if(reveal>=1){finishRef.current();return;}
        frame=requestAnimationFrame(zoom);
      };
      frame=requestAnimationFrame(zoom);
      return()=>cancelAnimationFrame(frame);
    }
    if (phase === 'running') {
      // Prepare the tiny cached texture before flight, so the solar flyby
      // never stalls while the next scene is being assembled.
      const prepare = window.setTimeout(prepareInterstellarCloud, 100);
      const start = performance.now();
      const interval = window.setInterval(() => setProgress(Math.min(100, Math.floor((performance.now() - start) / 18))), 50);
      const timer = window.setTimeout(() => { setProgress(100); setPhase('warp'); }, 1800);
      return () => { clearInterval(interval); clearTimeout(timer); clearTimeout(prepare); };
    }
    if (['warp', 'transit', 'cruise', 'reveal'].includes(phase)) {
      if (phase === 'warp') departureStarted.current = performance.now();
      if (phase === 'warp' && soundPreference.current && audio.current?.state === 'running') {
        try { playInferenceCue(audio.current); playTravelWhoosh(audio.current); } catch { /* No audio must never block entry. */ }
      }
      if (phase === 'reveal') revealCallback.current?.();
      const duration = phase === 'warp' ? 1600 : phase === 'transit' ? 1300 : phase === 'cruise' ? 3500 : 1300;
      // One flight clock prevents render delays between stages accumulating
      // into pauses in the Sun-to-landing colour handoff.
      const start = departureStarted.current + (phase === 'warp' ? 0 : phase === 'transit' ? 1600 : phase === 'cruise' ? 2900 : 6400);
      const landing = phase === 'reveal' ? document.getElementById('main-content') : null;
      let frame = 0;
      const travel = (now) => {
        const t = Math.max(0, Math.min(1, (now - start) / duration));
        // Accelerate into open space, then ease continuously into the destination.
        const value = phase === 'warp' ? t * t : phase === 'transit'
          ? -.67 * t * t * t + .99 * t * t + .68 * t
          : t * t * (3 - 2 * t);
        const channel = phase === 'warp' ? 'approach' : phase === 'transit' ? 'passage' : phase === 'cruise' ? 'cruise' : 'arrival';
        journey.current[channel] = value;
        if (landing) landing.style.setProperty('--journey-arrival', String(value));
        if (phase === 'cruise') journey.current.cruiseSeconds = t * 3.5;
        dialog.current?.style.setProperty(`--flight-${channel}`, String(value));
        if (phase === 'warp') {
          // Turn the camera through space before acquiring the solar heading.
          const turn = Math.min(1, value / .3);
          journey.current.departureTurn = turn * turn * (3 - 2 * turn);
          dialog.current?.style.setProperty('--departure-turn', String(journey.current.departureTurn));
        }
        if (t < 1) frame = requestAnimationFrame(travel);
        else if (phase === 'warp') setPhase('transit');
        else if (phase === 'transit') setPhase('cruise');
        else if (phase === 'cruise') setPhase('reveal');
        else finishRef.current();
      };
      frame = requestAnimationFrame(travel);
      return () => cancelAnimationFrame(frame);
    }
  }, [phase]);

  const submit = (event) => {
    event.preventDefault();
    const value = command.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!value || [MODEL_COMMAND, 'python3 atharva.py'].includes(value)) beginInference();
    else if (['python atharva_life.py', 'python3 atharva_life.py'].includes(value)) beginLife();
    else if (value === 'skip') finish();
    else setReply(value === 'help' ? `${MODEL_COMMAND} → explore the output · skip → enter directly` : `Try “${MODEL_COMMAND}”, or use the launch button below.`);
  };

  const booting = phase === 'uplinking' || phase === 'connected';
  return <div ref={dialog} className="launch-sequence" data-phase={phase} role="dialog" aria-modal="true" aria-label="Enter Atharva's Universe" tabIndex={-1}>
    <div className="launch-atmosphere" aria-hidden="true" />
    <div className="launch-horizon" aria-hidden="true"><EarthHorizon active={['ready', 'running', 'warp', 'transit','life-zoom'].includes(phase)} journey={journey} />{phase==='life-zoom'&&<LifeApproach/>}</div>
    {phase==='warp' && <DepartureFlight journey={journey} />}
    {['cruise','reveal'].includes(phase) && <InterstellarPassage journey={journey} />}
    {booting && <div className="launch-uplink" role="status" aria-live="polite"><span className="uplink-cursor" aria-hidden="true" /><span>{phase === 'uplinking' ? "Uplinking with Atharva's Universe" : 'Uplink established.'}</span></div>}
    <div className="journey-air" aria-hidden="true"><span className="journey-air-rim"/><span className="journey-air-mist"/></div>
    {['warp','transit','cruise','reveal'].includes(phase) && <SolarPassage journey={journey} phase={phase} />}
    {['cruise','reveal'].includes(phase) && <p className="journey-destination" role="status"><span>ARRIVING AT</span> Atharva&apos;s Universe</p>}
    <div className="launch-topline"><span className="launch-brand">ATHARVA<span>.</span></span><div className="launch-controls"><button className="launch-skip" type="button" onClick={finish} disabled={booting}><span className="launch-skip-label">Skip intro</span> <span aria-hidden="true">↗</span></button><button className="launch-sound" type="button" aria-label={soundEnabled ? 'Mute entry sound' : 'Enable entry sound'} aria-pressed={soundEnabled} onClick={toggleSound} disabled={booting}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M11 4 6 8H3v8h3l5 4V4Z" />{soundEnabled ? <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /> : <path d="m16 9 5 6m0-6-5 6" />}</svg><span className="launch-sound-label">Sound {soundEnabled ? 'on' : 'off'}</span></button></div></div>
    <div className="launch-stage">
      <div className="launch-console">
        <div className="launch-console-bar"><span aria-hidden="true"><i /><i /><i /></span><span>atharva / inference console</span><span className="launch-online">ONLINE</span></div>
        <div className="launch-console-body">
          <p className="launch-console-label">CURIOSITY IN. POSSIBILITIES OUT.</p><p className="launch-console-welcome"><span aria-hidden="true">✦</span> Uplink to Atharva&apos;s Universe established.</p><p className="launch-console-description">Every idea starts as a question. Let&apos;s run with yours.</p>
          {booting || phase === 'ready' || phase === 'life-zoom' ? <form onSubmit={submit}>
            <label htmlFor="launch-command">~/atharva/universe</label><div className="launch-command-line"><span aria-hidden="true">❯</span><input id="launch-command" value={command} placeholder={MODEL_COMMAND} onChange={(event) => setCommand(event.target.value)} onKeyDown={(event) => { if (event.key === 'Tab' && !command) { event.preventDefault(); setCommand(MODEL_COMMAND); } }} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={60} aria-describedby="launch-reply" disabled={booting || phase === 'life-zoom'} /></div>
            <p id="launch-reply" className="launch-reply" aria-live="polite">{reply}</p>
          </form> : <div className="launch-flight-log"><div className="launch-log-lines">{flightChecks.map((line, index) => <p key={line} className={progress >= index * 33 ? 'is-checked' : ''}><span aria-hidden="true">✓</span>{line}</p>)}</div><div className="launch-progress-track"><span style={{ transform: `scaleX(${progress / 100})` }} /></div><p className="launch-counter"><span>{phase === 'running' ? 'LAUNCH SEQUENCE' : 'FLIGHT PATH ESTABLISHED'}</span><b className="launch-countdown" aria-label="Launch countdown"><small>T−</small><span key={phase === 'running' ? Math.max(1,3-Math.floor(progress/34)) : 0}>{phase === 'running' ? String(Math.max(1,3-Math.floor(progress/34))).padStart(2,'0') : '00'}</span></b></p></div>}
        </div>
        <div className="launch-console-footer"><span>AI / ML × ENGINEERING</span><span className="inference-pipeline"><svg viewBox="0 0 100 18" fill="none" aria-hidden="true"><path d="M8 9h84" className="inference-connection" /><path d="M8 9h84" pathLength="1" className="inference-signal" /><circle cx="8" cy="9" r="3" /><circle cx="50" cy="9" r="4" /><circle cx="92" cy="9" r="3" /></svg><span>INPUT → MODEL → OUTPUT</span></span></div>
      </div>
      <div className="launch-entry-actions"><p>Type <kbd>{MODEL_COMMAND}</kbd> or <kbd>python atharva_life.py</kbd> and press <kbd>Enter</kbd></p><button className="launch-button" type="button" onClick={beginInference} disabled={phase !== 'ready'}>Launch it for yourself <span aria-hidden="true">↗</span></button><small>Follow your curiosity.</small><button className="launch-life-choice" type="button" disabled={phase !== 'ready'} onClick={beginLife}><span className="launch-life-label">Beyond the code</span> <span aria-hidden="true">&#8600;</span><small>python atharva_life.py</small></button></div>
    </div>
  </div>;
}

const destinations = { home: ['00', 'Home base'], about: ['01', 'The human behind the code'], projects: ['04', 'Ideas in flight'], contact: ['07', 'Open a channel'] };
export function JourneyTransition({ sharedJourney }) {
  const [destination, setDestination] = useState(null);
  const timer = useRef(0);
  useEffect(() => {
    const travel = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || !link.matches('.nav-links a, .hero-actions a, .brand')) return;
      const id = link.hash.slice(1), target = document.getElementById(id);
      if (!target || !destinations[id]) return;
      const top = target.getBoundingClientRect().top;
      if (top >= 0 && top < 150) return;
      event.preventDefault();
      clearTimeout(timer.current);
      if (sharedJourney) sharedJourney.current.navigationUntil = performance.now() + 950;
      setDestination({ id, stamp: performance.now(), details: destinations[id] });
      history.pushState(null, '', `#${id}`);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      timer.current = window.setTimeout(() => setDestination(null), 1000);
    };
    document.addEventListener('click', travel);
    return () => { document.removeEventListener('click', travel); clearTimeout(timer.current); };
  }, []);
  if (!destination) return null;
  return <div className="journey-transit" aria-hidden="true" key={destination.stamp}><div className="transit-caption"><span>DESTINATION / {destination.details[0]}</span><strong>{destination.details[1]}</strong></div></div>;
}

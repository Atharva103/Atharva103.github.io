import { useEffect, useRef, useState } from 'react';
import './earth-cinema.css';

// The reference's original 20-second orbital shot, bundled locally without its engine.
export default function EarthHorizon({ active }) {
  const videoRef=useRef(null),host=useRef(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const video=videoRef.current,motion=matchMedia('(prefers-reduced-motion: reduce)');
    let disposed=false;
    const sync=()=>{
      if(disposed)return;
      if(!active||document.hidden||motion.matches){video.pause();return;}
      video.playbackRate=.68;
      void video.play().catch(()=>{ /* Matching poster remains if autoplay is unavailable. */ });
    };
    const pointer=e=>{
      if(e.pointerType!=='mouse'||motion.matches||host.current?.closest('[data-phase="life-zoom"]'))return;
      host.current?.style.setProperty('--earth-pan-x',`${(e.clientX/innerWidth-.5)*-2.5}vw`);
      host.current?.style.setProperty('--earth-pan-y',`${(e.clientY/innerHeight-.5)*-2.5}vh`);
    };
    const leave=()=>{host.current?.style.setProperty('--earth-pan-x','0px');host.current?.style.setProperty('--earth-pan-y','0px');};
    document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);video.addEventListener('canplay',sync);window.addEventListener('pointermove',pointer,{passive:true});window.addEventListener('blur',leave);sync();
    return()=>{disposed=true;video.pause();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);video.removeEventListener('canplay',sync);window.removeEventListener('pointermove',pointer);window.removeEventListener('blur',leave);};
  },[active]);
  return <div ref={host} className="launch-earth earth-cinema" data-rendered={ready||undefined} data-moving={active||undefined} aria-hidden="true">
    <div className="earth-cinema-drift"><video ref={videoRef} className="earth-cinema-video" src="/images/space/earth-orbit-edolus.mp4" poster="/images/space/earth-orbit-poster.jpg" muted playsInline loop preload="auto" onLoadedData={()=>setReady(true)} tabIndex={-1}/></div>
    <div className="earth-cinema-vignette"/>
  </div>;
}

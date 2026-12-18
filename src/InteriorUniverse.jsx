import { useEffect, useRef } from 'react';
import { createMobileFrameGate, isMobileMotion } from './mobileMotion';

export function InteriorAtmosphere({ active }) {
  const ref=useRef(null);
  useEffect(()=>{
    if(!active)return;
    const canvas=ref.current,ctx=canvas.getContext('2d');if(!ctx)return;
    const motion=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer:coarse)');
    const mobileMotion=isMobileMotion(),allowFrame=createMobileFrameGate(mobileMotion);
    const phoneLighting=matchMedia('(max-width:600px),(pointer:coarse) and (max-width:900px) and (max-height:500px)');
    let scrollFrame=0;
    let frame=0,last=0,time=0,width=0,height=0,camera=scrollY/innerHeight,target=camera;
    const fraction=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
    const dust=Array.from({length:touch.matches?650:1500},(_,i)=>{const z=fraction(i+41)*20;return {x:Math.sin(z*.48)*4+(fraction(i+901)-.5)*16,y:Math.cos(z*.3)*2+(fraction(i+1801)-.5)*10,z,light:fraction(i+2701),warm:i%13===0};});
    let shots=[],chapters=[];
    const collect=()=>{shots=[...document.querySelectorAll('.mission-card,.about-photo,.achievement-card')];chapters=[...document.querySelectorAll('.film-chapter')];};
    const updateShotsImmediate=()=>{for(const shot of shots){const r=shot.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const p=(r.top+r.height*.5-innerHeight*.5)/innerHeight,limit=Math.min(9,(shot.querySelector('.project-image,.about-photo-frame')?.clientHeight||300)*.022);shot.style.setProperty('--shot-offset',`${motion.matches?0:Math.max(-limit,Math.min(limit,p*15))}px`);}};
    const updateShots=()=>{
      if(!mobileMotion){updateShotsImmediate();return;}
      // Finish geometry reads before any style writes on the scrolling thread.
      const updates=[];
      for(const shot of shots){const r=shot.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const p=(r.top+r.height*.5-innerHeight*.5)/innerHeight,limit=Math.min(9,(shot.querySelector('.project-image,.about-photo-frame')?.clientHeight||300)*.022);updates.push([shot,motion.matches?0:Math.max(-limit,Math.min(limit,p*15))]);}
      for(const [shot,offset] of updates)shot.style.setProperty('--shot-offset',`${offset}px`);
    };
    const pointer={x:0,y:0,tx:0,ty:0};
    const glows=new Map();
    let glowWidth=0,glowRatio=0;
    const cacheGlows=dpr=>{
      if(phoneLighting.matches||!mobileMotion||(glowWidth===width&&glowRatio===dpr))return;
      glowWidth=width;glowRatio=dpr;glows.clear();
      for(const [factor,color] of [[.58,'rgba(36,100,157,.16)'],[.44,'rgba(147,67,38,.075)']]){
        const radius=width*factor,surface=document.createElement('canvas');
        surface.width=surface.height=Math.ceil(radius*2*dpr);
        const glow=surface.getContext('2d');if(!glow)continue;
        glow.setTransform(dpr,0,0,dpr,0,0);
        const gradient=glow.createRadialGradient(radius,radius,0,radius,radius,radius);
        gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');
        glow.fillStyle=gradient;glow.fillRect(0,0,radius*2,radius*2);
        glows.set(color,surface);
      }
    };
    const measure=()=>{width=innerWidth;height=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.25);canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);cacheGlows(dpr);};
    const paint=now=>{
      const dt=last?Math.min(now-last,100)/1000:0;last=now;if(!motion.matches)time+=dt;
      const oldCamera=camera,ease=motion.matches?1:1-Math.exp(-dt*4);camera+=(target-camera)*ease;pointer.x+=(pointer.tx-pointer.x)*ease;pointer.y+=(pointer.ty-pointer.y)*ease;
      ctx.clearRect(0,0,width,height);
      const light=(x,y,r,color)=>{const cached=mobileMotion&&glows.get(color);if(cached){ctx.drawImage(cached,x-r,y-r,r*2,r*2);return;}const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,width,height);};
      const drift=Math.sin(time*.045+camera*.38);
      if(!phoneLighting.matches){
        light(width*(.82+drift*.13)+pointer.x,height*(.34+Math.sin(camera*.6)*.25),width*.58,'rgba(36,100,157,.16)');
        light(width*(.12+Math.sin(camera*.4)*.12),height*.72+pointer.y,width*.44,'rgba(147,67,38,.075)');
      }
      // A continuous world-space volume: scrolling advances the camera, reversing
      // the scroll retraces the same space rather than triggering canned scenes.
      const travel=motion.matches?0:camera*.62;
      const focal=Math.max(width,height)*.67,cx=width*(.5+Math.sin(camera*.16)*.07)+pointer.x,cy=height*.48+pointer.y;
      for(const point of dust){
        const z=((point.z-travel+200)%20)+.6;
        const x=cx+point.x*focal/z,y=cy+point.y*focal/z;
        if(x<0||x>width||y<0||y>height)continue;
        const depth=1-z/21,alpha=(.035+point.light*.12)*(.4+depth*.6);
        ctx.fillStyle=point.warm?`rgba(209,155,124,${alpha})`:`rgba(131,185,220,${alpha})`;
        ctx.beginPath();ctx.arc(x,y,.25+depth*.6,0,Math.PI*2);ctx.fill();
        if(!motion.matches&&Math.abs(camera-oldCamera)>.004){const previousZ=z+(camera-oldCamera)*.62,px=cx+point.x*focal/Math.max(.3,previousZ),py=cy+point.y*focal/Math.max(.3,previousZ),dx=x-px,dy=y-py,cap=Math.min(1,24/Math.max(1,Math.hypot(dx,dy)));ctx.strokeStyle=`rgba(154,196,227,${alpha*.6})`;ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(x-dx*cap,y-dy*cap);ctx.lineTo(x,y);ctx.stroke();}
      }
      canvas.dataset.time=time.toFixed(3);canvas.dataset.camera=camera.toFixed(3);
    };
    const tick=now=>{frame=0;if(document.hidden||motion.matches){canvas.dataset.running='false';return;}if(mobileMotion?allowFrame(now,document.documentElement.dataset.mobileRocketFlight==='true'?20:30):!last||now-last>(touch.matches?48:32))paint(now);frame=requestAnimationFrame(tick);};
    const sync=()=>{cancelAnimationFrame(frame);last=0;allowFrame.reset();canvas.dataset.running=String(!document.hidden&&!motion.matches);if(document.hidden)return;paint(performance.now());if(!motion.matches)frame=requestAnimationFrame(tick);};
    const readScroll=()=>{target=scrollY/innerHeight;for(const chapter of chapters){const r=chapter.getBoundingClientRect();if(r.height>innerHeight)target+=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)))*3;}updateShots();};
    const scroll=()=>{if(!mobileMotion){readScroll();return;}if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;readScroll();});};
    const resize=()=>{measure();scroll();if(motion.matches)paint(performance.now());};
    const move=e=>{if(e.pointerType==='mouse'&&!motion.matches){pointer.tx=(e.clientX/width-.5)*20;pointer.ty=(e.clientY/height-.5)*10;}};
    collect();const observer=new MutationObserver(collect);observer.observe(document.querySelector('.project-results'),{childList:true,subtree:true});measure();sync();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
    return()=>{cancelAnimationFrame(scrollFrame);observer.disconnect();glows.clear();for(const shot of shots)shot.style.removeProperty('--shot-offset');cancelAnimationFrame(frame);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);ctx.clearRect(0,0,width,height);};
  },[active]);
  return <canvas ref={ref} className="interior-atmosphere" data-active={active||undefined} aria-hidden="true"/>;
}

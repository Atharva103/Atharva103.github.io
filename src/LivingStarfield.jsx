import { useEffect, useRef } from 'react';
import { createMobileFrameGate, isMobileMotion } from './mobileMotion';

// One projected star volume survives the launch and every chapter of the portfolio.
export default function LivingStarfield({ journey }) {
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current,backdrop=canvas.parentElement,ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer: coarse)');
  let width=0,height=0,frame=0,last=0,time=0,velocity=.023,serial=1,disposed=false,stars=[],lastYaw=0;
  const mobileMotion=isMobileMotion(),allowFrame=createMobileFrameGate(mobileMotion);
  const pointer={x:0,y:0,tx:0,ty:0,px:-1000,py:-1000};
  const fraction=n=>{const value=Math.sin(n*127.1+311.7)*43758.5453;return value-Math.floor(value);};
  const distant=Array.from({length:420},(_,i)=>({x:fraction(i+901),y:fraction(i+1701),size:.35+fraction(i+2401)*.8,phase:fraction(i+3201)*Math.PI*2,light:.24+fraction(i+4001)*.55}));
  const spawn=(far=false)=>{const seed=serial++;return {x:(fraction(seed)-.5)*2.8,y:(fraction(seed+91)-.5)*2.8,z:far?2:.18+fraction(seed+189)*1.82,warm:fraction(seed+269)>.84,phase:fraction(seed+359)*Math.PI*2};};
  const measure=()=>{
   width=innerWidth;height=innerHeight;const ratio=Math.min(devicePixelRatio||1,touch.matches?1.5:2);
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap='round';
   const count=width<650?90:200;if(stars.length!==count)stars=Array.from({length:count},()=>spawn());
  };
  const paint=now=>{
   const dt=last?Math.min(now-last,60)/1000:0;last=now;
   const trip=journey.current,phase=trip.phase||'idle',flying=['warp','transit','cruise','reveal'].includes(phase);
   const seconds=trip.cruiseSeconds||0;
   const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
   const boost=phase==='cruise'?smooth(.25,.8,seconds)*(1-smooth(2.3,3.5,seconds)):0;
   const target=phase==='warp'?.045+Math.sqrt(trip.approach)*1.25:phase==='transit'?1.295-trip.passage*.25:phase==='cruise'?1.045+boost*2.55-smooth(2.3,3.5,seconds)*.55:phase==='reveal'?.023+.472*(1-trip.arrival):phase==='running'?.045:now<(trip.navigationUntil||0)?.095:.023;
   if(!reduced.matches){time+=dt;velocity+=(target-velocity)*(1-Math.exp(-dt*3.2));}
   const easing=reduced.matches?1:1-Math.exp(-dt*2.5);pointer.x+=(pointer.tx-pointer.x)*easing;pointer.y+=(pointer.ty-pointer.y)*easing;
   const turn=trip.departureTurn||0,yaw=turn*1.9,yawStep=phase==='warp'?Math.max(0,yaw-lastYaw):0;
   lastYaw=phase==='warp'?yaw:0;
   const heading=phase==='warp'?Math.min(1,trip.approach/.7):['transit','cruise'].includes(phase)?1:phase==='reveal'?1-trip.arrival:0;
   const focal=Math.max(width,height)*.47*(1-boost*.12),cx=width*(.5-heading*.16)+pointer.x,cy=height*(.46-heading*.1)+pointer.y;
   const energy=Math.max(0,Math.min(1,(velocity-.023)/.7));
   trip.energy=reduced.matches?0:energy;trip.time=time;
   backdrop.style.setProperty('--space-travel',String(trip.energy));backdrop.dataset.phase=phase;
   ctx.clearRect(0,0,width,height);
   // A full, distant sky behind the launch, rather than only near-camera stars.
   // Fade it away with arrival so the reading chapters retain their quieter sky.
   const launchLight=phase==='idle'?0:phase==='reveal'?1-trip.arrival:1;
   if(launchLight>0){
    const count=width<650?190:distant.length;
    for(let i=0;i<count;i++){
     const star=distant[i],drift=reduced.matches?0:time*(.45+star.size*.25);
     const x=(star.x*width+drift+pointer.x*.12)%width,y=(star.y*height-drift*.2+height)%height;
     const shimmer=reduced.matches?1:.86+.14*Math.sin(time*.55+star.phase);
     const alpha=star.light*shimmer*launchLight*(1-energy*.6)*(flying?1-turn:1);
     ctx.fillStyle=`rgba(199,219,241,${alpha})`;ctx.beginPath();ctx.arc(x,y,star.size,0,Math.PI*2);ctx.fill();
    }
   }
   for(const star of stars){
    // Rotate 3D coordinates with the departing camera. Near and far points
    // follow different arcs and velocities; nothing pans as a flat layer.
    const oldX=star.x,oldZ=star.z;
    if(yawStep){star.x=oldX*Math.cos(yawStep)+oldZ*Math.sin(yawStep);star.z=oldZ*Math.cos(yawStep)-oldX*Math.sin(yawStep);}
    if(!reduced.matches)star.z-=dt*velocity;
    if(star.z<.14){Object.assign(star,spawn(true));continue;}
    let x=cx+star.x*focal/star.z,y=cy+star.y*focal/star.z;
    if(x < -80||x>width+80||y < -80||y>height+80){Object.assign(star,spawn(true));continue;}
    const proximity=reduced.matches||touch.matches||flying?0:Math.exp(-((x-pointer.px)**2+(y-pointer.py)**2)/18000);
    x+=(pointer.px-x)*proximity*.012;y+=(pointer.py-y)*proximity*.012;
    const near=(2-star.z)/1.86,twinkle=reduced.matches?1:.82+.18*Math.sin(time*.6+star.phase),alpha=(.17+near*.53)*twinkle+proximity*.1;
    const color=star.warm?'238,162,135':'169,203,237';
    if(energy>.035){
     const exposure=energy*.035,previousX=cx+oldX*focal/(oldZ+exposure),previousY=cy+star.y*focal/(oldZ+exposure);
     const dx=x-previousX,dy=y-previousY,scale=Math.min(1,(width<650?25+boost*20:48+boost*65)/Math.max(1,Math.hypot(dx,dy)));
     ctx.strokeStyle=`rgba(${color},${alpha*.75})`;ctx.lineWidth=.45+near*.7;ctx.beginPath();ctx.moveTo(x-dx*scale,y-dy*scale);ctx.lineTo(x,y);ctx.stroke();
    }
    ctx.fillStyle=`rgba(${color},${alpha})`;ctx.beginPath();ctx.arc(x,y,.4+near*.85,0,Math.PI*2);ctx.fill();
   }
   canvas.dataset.boost=boost.toFixed(3);canvas.dataset.time=time.toFixed(3);canvas.dataset.velocity=velocity.toFixed(4);canvas.dataset.phase=phase;
  };
  const tick=now=>{frame=0;if(disposed)return;if(document.hidden||reduced.matches){canvas.dataset.running='false';backdrop.removeAttribute('data-moving');last=0;if(reduced.matches)paint(now);return;}if(mobileMotion?!allowFrame(now,document.documentElement.dataset.mobileRocketFlight==='true'?20:30):touch.matches&&last&&now-last<30){frame=requestAnimationFrame(tick);return;}paint(now);frame=requestAnimationFrame(tick);};
  const sync=()=>{cancelAnimationFrame(frame);frame=0;last=0;allowFrame.reset();const moving=!document.hidden&&!reduced.matches;canvas.dataset.running=String(moving);backdrop.toggleAttribute('data-moving',moving);if(document.hidden){canvas.width=1;canvas.height=1;return;}measure();paint(performance.now());if(moving)frame=requestAnimationFrame(tick);};
  const resize=()=>{measure();if(reduced.matches)paint(performance.now());};
  const move=event=>{if(event.pointerType!=='mouse'||touch.matches||reduced.matches)return;pointer.tx=(event.clientX/innerWidth-.5)*18;pointer.ty=(event.clientY/innerHeight-.5)*12;pointer.px=event.clientX;pointer.py=event.clientY;};
  const leave=()=>{pointer.tx=0;pointer.ty=0;pointer.px=-1000;pointer.py=-1000;};
  window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);sync();
  return()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);document.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);backdrop.removeAttribute('data-moving');};
 },[journey]);
 return <canvas ref={ref} className="living-starfield" aria-hidden="true"/>;
}

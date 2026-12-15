import { useEffect, useRef } from 'react';

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y),u=ease(x-ix),v=ease(y-iy);return (hash(ix,iy)*(1-u)+hash(ix+1,iy)*u)*(1-v)+(hash(ix,iy+1)*(1-u)+hash(ix+1,iy+1)*u)*v;}

// Build one small, cached cloud texture. Only its perspective and opacity
// animate; no downloaded background or expensive per-frame noise is needed.
function cloudTexture(){
 const image=document.createElement('canvas');image.width=320;image.height=200;
 const ctx=image.getContext('2d'),pixels=ctx.createImageData(image.width,image.height);
 for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++){
  const u=(x/image.width-.5)*4,v=(y/image.height-.5)*2.5;
  const warp=noise(u*1.2+8,v*1.1+9),ridge=v+Math.sin(u*1.5)*.38+(warp-.5)*.55;
  const grain=noise(u*2+19,v*2+5)*.55+noise(u*4+6,v*4+8)*.3+noise(u*8+3,v*8+1)*.15;
  const envelope=Math.exp(-ridge*ridge*4.5-u*u*.27)*ease((2-Math.abs(u))/.5)*ease((1.25-Math.abs(v))/.3);
  const density=clamp((grain-.29)*2)*envelope;
  const warm=clamp(.55-u*.25),offset=(y*image.width+x)*4;
  pixels.data[offset]=60+warm*170;pixels.data[offset+1]=92+warm*12;pixels.data[offset+2]=181-warm*88;pixels.data[offset+3]=Math.round(density*205);
 }
 ctx.putImageData(pixels,0,0);return image;
}

let cachedCloud;
export function prepareInterstellarCloud(){return cachedCloud??=cloudTexture();}

export default function InterstellarPassage({ journey }){
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d');if(!ctx)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),cloud=prepareInterstellarCloud();
  let width=0,height=0,frame=0,last=0;
  const dust=Array.from({length:innerWidth<650?70:140},(_,i)=>({x:(hash(i,71)-.5)*4,y:(hash(i,91)-.5)*3,z:hash(i,19)*3+.25,size:hash(i,39)}));
  const measure=()=>{width=innerWidth;height=innerHeight;const ratio=Math.min(devicePixelRatio||1,width<650?1:1.25);canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);};
  const paint=now=>{
   frame=0;if(document.hidden||motion.matches)return;
   if(now-last<32){frame=requestAnimationFrame(paint);return;}last=now;
   const trip=journey.current,arriving=trip.phase==='reveal',c=trip.cruise||0,r=trip.arrival||0;
   const seconds=trip.cruiseSeconds||0;
   const encounter=ease((seconds-2.5)/1);
   const travel=arriving?1+r*.2:encounter,show=arriving?1:encounter,settle=arriving?1-ease(r):1;
   const route=arriving?3.5+r*.2:seconds;
   ctx.clearRect(0,0,width,height);
   // Entering the cloud slowly opens its structure around the viewer.
   const scale=.65+ease(travel/1.2)*.9;
   ctx.globalCompositeOperation='screen';ctx.globalAlpha=show*.8;
   ctx.drawImage(cloud,width*(.46-scale*.5),height*(.48-scale*.5),width*scale,height*scale);
   ctx.globalAlpha=show*.19;ctx.drawImage(cloud,width*(.48-scale*.7),height*(.45-scale*.65),width*scale*1.4,height*scale*1.3);
   ctx.globalCompositeOperation='source-over';
   const focal=Math.max(width,height)*.48;
   for(const point of dust){const z=((point.z-route*2.5)%3+3)%3+.18,x=width*.4+point.x*focal/z,y=height*.4+point.y*focal/z;if(x<0||x>width||y<0||y>height)continue;const near=1-z/3.2;ctx.globalAlpha=ease(seconds/.7)*settle*(.06+near*.25);ctx.fillStyle=point.size>.85?'#efb297':'#a9c8e6';ctx.beginPath();ctx.arc(x,y,.3+near*point.size,0,Math.PI*2);ctx.fill();}
   ctx.globalAlpha=1;canvas.dataset.seconds=seconds.toFixed(3);canvas.dataset.progress=travel.toFixed(3);canvas.dataset.nebula=show.toFixed(3);canvas.dataset.phase=trip.phase;
   frame=requestAnimationFrame(paint);
  };
  const sync=()=>{cancelAnimationFrame(frame);last=0;if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(paint);};
  measure();sync();window.addEventListener('resize',measure);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',measure);document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);};
 },[journey]);
 return <canvas ref={ref} className="interstellar-passage" aria-hidden="true"/>;
}

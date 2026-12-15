import { useEffect, useRef } from 'react';
import './solar-passage.css';

const vertex='attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
const fragment=`
precision highp float;
uniform vec2 viewport;
uniform vec2 center;
uniform float radius;
uniform float opacity;
uniform float time;
uniform float warmth;
uniform float detail;
uniform float coral;
uniform vec3 landingColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float grain(vec2 p){return noise(p)*.55+noise(p*2.03)*.28+noise(p*4.07)*.17;}
void main(){
 vec2 p=(gl_FragCoord.xy-vec2(center.x,viewport.y-center.y))/radius;
 float d=length(p);
 if(d>1.){
  float distance=(d-1.)*radius;
  // A narrow luminous limb over a restrained, broad corona. Matching the
  // disc's edge luminance avoids an outlined, flat-looking yellow circle.
  float glow=exp(-distance/(radius*.025+1.4))*.28+exp(-distance/(radius*.11+min(viewport.x,viewport.y)*.008))*.42+exp(-distance/(radius*.55+min(viewport.x,viewport.y)*.014))*.12+exp(-distance/(radius*1.5+min(viewport.x,viewport.y)*.025))*.04;
  vec3 light=mix(vec3(1.,.995,.96),vec3(1.,.96,.82),warmth);
  light=mix(light,landingColor,coral);
  gl_FragColor=vec4(light,glow*opacity);return;
 }
 float z=sqrt(max(0.,1.-d*d));
 float turn=time*.035;vec2 uv=vec2(p.x*cos(turn)+z*sin(turn),p.y);
 float cells=grain(uv*115.+vec2(time*.09,-time*.04));
 float limb=.76+.24*pow(z,.45);
 float granulation=1.-detail*(1.-cells)*.045;
 vec3 exposed=mix(vec3(1.,.992,.95),vec3(1.,.94,.76),warmth*(1.-z*.6));
 vec3 color=min(vec3(1.),exposed*limb*granulation*1.14);
 color=mix(color,landingColor*(.95+cells*.05),coral*.85);
 float coverage=1.-smoothstep(1.-2./radius,1.,d);
 // The bright core retains fine surface structure without darkening into
 // a painted sphere. Edge bloom joins continuously to the outer corona.
 color=mix(vec3(.87,.85,.78),color,coverage);
 gl_FragColor=vec4(color,mix(.98,.995,coverage)*opacity);
}`;

// This scene exists only after Launch: it never touches the ready-state Earth.
export default function SolarPassage({ journey, phase }) {
 const host=useRef(null),canvas=useRef(null),currentPhase=useRef(phase);currentPhase.current=phase;
 useEffect(()=>{
  const node=host.current,surface=canvas.current;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const gl=surface.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
  let program,buffer,uniforms,frame=0,last=0,time=0,width=innerWidth,height=innerHeight,lost=false;
  if(gl){
   const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;};
   const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
   if(vs&&fs){program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
    if(gl.getProgramParameter(program,gl.LINK_STATUS)){gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);uniforms=Object.fromEntries(['viewport','center','radius','opacity','time','warmth','detail','coral','landingColor'].map(name=>[name,gl.getUniformLocation(program,name)]));node.dataset.rendered='true';}
   }else{if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);}
  }
  const measure=()=>{width=innerWidth;height=innerHeight;surface.width=width;surface.height=height;if(uniforms&&!lost)gl.viewport(0,0,width,height);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
  const landingStyle=getComputedStyle(document.querySelector('.hero')||document.documentElement);
  const landingHex=(landingStyle.getPropertyValue('--hero-ambient').match(/#[\da-f]{6}/i)||['#ff7844'])[0];
  const landingRGB=[1,3,5].map(offset=>parseInt(landingHex.slice(offset,offset+2),16));
  if(uniforms)gl.uniform3f(uniforms.landingColor,...landingRGB.map(value=>value/255));
  const paint=now=>{
   const dt=last?Math.min(now-last,80)/1000:0;last=now;time+=dt;
   const trip=journey.current,phase=currentPhase.current,a=trip.approach||0,p=trip.passage||0,r=trip.arrival||0,c=trip.cruise||0;
   let x,y,size,alpha,warmth,detail;
   // Earth exits during approach 0–.3. Leave a beat of open sky, then acquire
   // the distant source on the new heading. Never composite Earth and Sun.
   if(phase==='warp'){x=mix(.08,.34,smooth(.34,.7,a));y=mix(.3,.36,a);size=mix(.0035,.006,a);alpha=smooth(.38,.56,a);warmth=0;detail=0;}
   // An offset flight path: inverse-distance growth carries the near limb
   // across the left edge, rather than flying into the centre of a solar disc.
   else if(phase==='transit'){y=mix(.36,.42,p);const distance=Math.exp(Math.log(.012)*p);size=.006/distance;x=.34-1.6*(size-.006)*Math.min(width,height)/width;alpha=1;warmth=smooth(.55,1,p)*.48;detail=smooth(.25,.9,p);}
   else if(phase==='cruise'){const seconds=Math.min(.5,trip.cruiseSeconds||0);size=.5*Math.exp(Math.log(1/.012)*.65*seconds/1.3);x=.34-1.6*(size-.006)*Math.min(width,height)/width;y=.42+.06*.65*seconds/1.3;alpha=1-smooth(.08,.5,seconds);warmth=.48;detail=1;}
   else{x=-1.35;y=.5;size=.65;alpha=0;warmth=.65;detail=1;}
   // Keep the Sun pale yellow/white throughout the flyby. Only the nebula
   // supplies the coral colour of the landing page.
   const coral=0;
   const light=[255,193,104].map((value,index)=>Math.round(mix(value,landingRGB[index],coral)));
   node.style.setProperty('--solar-light-rgb',light.join(' '));node.style.setProperty('--solar-coral',String(coral));node.dataset.coral=coral.toFixed(3);
   const radius=Math.min(width,height)*size;
   node.style.setProperty('--solar-x',`${x*width}px`);node.style.setProperty('--solar-y',`${y*height}px`);node.style.setProperty('--solar-radius',`${radius}px`);node.style.setProperty('--solar-opacity',String(alpha));node.style.setProperty('--solar-warmth',String(warmth));node.dataset.phase=phase;node.dataset.opacity=alpha.toFixed(3);node.dataset.warmth=warmth.toFixed(3);node.dataset.radius=radius.toFixed(2);node.dataset.x=x.toFixed(3);
   if(uniforms&&!lost){if(alpha<=0)gl.clear(gl.COLOR_BUFFER_BIT);else{gl.uniform2f(uniforms.viewport,width,height);gl.uniform2f(uniforms.center,x*width,y*height);gl.uniform1f(uniforms.radius,radius);gl.uniform1f(uniforms.opacity,alpha);gl.uniform1f(uniforms.time,time);gl.uniform1f(uniforms.warmth,warmth);gl.uniform1f(uniforms.detail,detail);gl.uniform1f(uniforms.coral,coral);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}}
  };
  const tick=now=>{frame=0;if(document.hidden||motion.matches)return;if(!last||now-last>30)paint(now);frame=requestAnimationFrame(tick);};
  const sync=()=>{cancelAnimationFrame(frame);last=0;if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(tick);};
  const loss=event=>{event.preventDefault();lost=true;delete node.dataset.rendered;};
  measure();sync();window.addEventListener('resize',measure);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);surface.addEventListener('webglcontextlost',loss);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',measure);document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);surface.removeEventListener('webglcontextlost',loss);if(gl&&!lost){if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);}};
 },[journey]);
 return <div ref={host} className="solar-passage" aria-hidden="true"><div className="solar-fallback"/><canvas ref={canvas}/><div className="solar-grade"/></div>;
}

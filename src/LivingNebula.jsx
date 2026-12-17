import { useEffect, useRef } from 'react';
import { createMobileFrameGate, isMobileMotion } from './mobileMotion';

const vertex='attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
const fragment=`
precision highp float;
uniform sampler2D artwork;
uniform vec2 viewport;
uniform float imageAspect;
uniform float clock;
uniform float energy;
uniform vec2 pointer;
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 float aspect=viewport.x/viewport.y;
 if(aspect>imageAspect)uv.y=(uv.y-.5)*imageAspect/aspect+.5;
 else uv.x=(uv.x-.5)*aspect/imageAspect+.5;
 // Slow, small advection moves the filaments without turning the image into a wave.
 float pace=clock*.055;
 vec2 flow=vec2(sin(uv.y*7.+pace)+sin(uv.x*4.-pace*.7),cos(uv.x*6.-pace*.8)+sin(uv.y*5.+pace*.6))*.0028;
 uv=(uv-.5)/1.045+.5+flow+pointer*.003;
 uv+=vec2(sin(clock*.018),cos(clock*.014))*.004;
 vec3 color=texture2D(artwork,clamp(uv,vec2(.002),vec2(.998))).rgb;
 float light=.96+.04*sin(clock*.12+uv.y*3.);
 color*=light;
 color+=vec3(.06,.13,.2)*energy*exp(-length(gl_FragCoord.xy/viewport-vec2(.5,.46))*4.);
 gl_FragColor=vec4(color,1.);
}`;

export default function LivingNebula({ imageRef, journey }) {
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current,image=imageRef.current;if(!image)return;
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer: coarse)');
  let program,buffer,texture,uniforms,frame=0,last=0,time=0,disposed=false,lost=false,ready=false,width=0,height=0,source='';
  const mobileMotion=isMobileMotion(),allowFrame=createMobileFrameGate(mobileMotion);
  const pointer={x:0,y:0,tx:0,ty:0};
  const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
  program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
  gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  uniforms=Object.fromEntries(['artwork','viewport','imageAspect','clock','energy','pointer'].map(name=>[name,gl.getUniformLocation(program,name)]));
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1i(uniforms.artwork,0);
  const measure=()=>{const dpr=Math.min(devicePixelRatio||1,touch.matches?1:1.25);width=Math.round(innerWidth*dpr);height=Math.round(innerHeight*dpr);canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);gl.uniform2f(uniforms.viewport,width,height);};
  const paint=now=>{
   if(!ready||lost||disposed)return;
   const dt=last?Math.min(now-last,100)/1000:0;last=now;if(!reduced.matches)time+=dt;
   const ease=reduced.matches?1:1-Math.exp(-dt*1.5);pointer.x+=(pointer.tx-pointer.x)*ease;pointer.y+=(pointer.ty-pointer.y)*ease;
   gl.uniform1f(uniforms.clock,time);gl.uniform1f(uniforms.energy,journey?.current.energy||0);gl.uniform2f(uniforms.pointer,pointer.x,pointer.y);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   canvas.dataset.time=time.toFixed(3);
  };
  const tick=now=>{frame=0;if(disposed||lost)return;if(document.hidden||reduced.matches){canvas.dataset.running='false';last=0;return;}if(mobileMotion?!allowFrame(now):last&&now-last<(touch.matches?42:32)){frame=requestAnimationFrame(tick);return;}paint(now);frame=requestAnimationFrame(tick);};
  const sync=()=>{cancelAnimationFrame(frame);frame=0;last=0;allowFrame.reset();const moving=ready&&!lost&&!document.hidden&&!reduced.matches;canvas.dataset.running=String(moving);if(document.hidden||!ready||lost)return;paint(performance.now());if(moving)frame=requestAnimationFrame(tick);};
  const upload=async()=>{
   if(!image.complete||!image.naturalWidth||source===image.currentSrc||disposed||lost)return;
   const current=image.currentSrc;
   try{
    // A bitmap reports encoded dimensions even when srcset adjusts naturalWidth.
    const bitmap=await createImageBitmap(image);if(disposed||lost){bitmap.close();return;}
    const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);let pixels=bitmap;
    if(bitmap.width>max||bitmap.height>max){const scale=Math.min(max/bitmap.width,max/bitmap.height),map=document.createElement('canvas');map.width=Math.round(bitmap.width*scale);map.height=Math.round(bitmap.height*scale);map.getContext('2d').drawImage(bitmap,0,0,map.width,map.height);pixels=map;}
    gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    // HTML image upload honours the unpack flip consistently across browsers.
    if(pixels===bitmap)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,pixels);
    gl.uniform1f(uniforms.imageAspect,bitmap.width/bitmap.height);bitmap.close();source=current;ready=true;measure();paint(performance.now());canvas.dataset.rendered='true';sync();
   }catch{delete canvas.dataset.rendered;}
  };
  const resize=()=>{if(ready&&!lost){measure();if(reduced.matches)paint(performance.now());}void upload();};
  const move=event=>{if(event.pointerType!=='mouse'||touch.matches||reduced.matches)return;pointer.tx=(event.clientX/innerWidth-.5)*2;pointer.ty=(.5-event.clientY/innerHeight)*2;};
  const leave=()=>{pointer.tx=0;pointer.ty=0;};
  const loss=event=>{event.preventDefault();lost=true;cancelAnimationFrame(frame);delete canvas.dataset.rendered;canvas.dataset.running='false';};
  image.addEventListener('load',upload);window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});window.addEventListener('blur',leave);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);canvas.addEventListener('webglcontextlost',loss);void upload();
  return()=>{disposed=true;cancelAnimationFrame(frame);image.removeEventListener('load',upload);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);window.removeEventListener('blur',leave);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);canvas.removeEventListener('webglcontextlost',loss);if(!lost){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
 },[imageRef,journey]);
 return <canvas ref={ref} className="nebula-flow" aria-hidden="true"/>;
}

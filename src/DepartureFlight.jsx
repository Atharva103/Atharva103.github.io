import { useEffect, useRef } from 'react';

const vertex='attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
const fragment=`
precision highp float;
uniform sampler2D footage;
uniform vec2 viewport;
uniform vec2 crop;
uniform vec2 sourceOffset;
uniform vec2 sourcePan;
uniform float videoAspect;
uniform float yaw;
uniform float pitch;
uniform float roll;
uniform float forward;
uniform float visibility;
void main(){
 vec2 screen=gl_FragCoord.xy/viewport*2.-1.;
 float lens=.625;
 vec2 initialUV=((screen*.5-sourcePan)/1.04+.5)*crop+sourceOffset;
 vec3 ray=normalize(vec3((initialUV.x*2.-1.)*videoAspect*lens,(initialUV.y*2.-1.)*lens,-1.));
 // Rotate the viewing rays, not the image rectangle. The horizon changes
 // perspective as the camera banks and turns left into its new heading.
 ray.xy=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*ray.xy;
 ray.yz=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch))*ray.yz;
 ray.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*ray.xz;
 // A spherical depth proxy fitted to the photographic limb. The footage is
 // projected onto its surface from the original camera, so departure has
 // actual curvature/parallax and cannot reveal a rectangular image edge.
 vec3 earth=vec3(1.65617,-2.83402,-2.28592);
 float radius=3.64750;
 vec3 origin=vec3(-forward*.9,forward*.12,-forward*.18);
 vec3 oc=origin-earth;
 float b=dot(oc,ray),c=dot(oc,oc)-radius*radius;
 float discriminant=b*b-c;
 float atmosphere=b*b-(dot(oc,oc)-(radius+.021)*(radius+.021));
 float halo=atmosphere>0.&&-b>0.?smoothstep(0.,.15,atmosphere)*.4:0.;
 if(discriminant>0.&&-b>0.){
  vec3 hit=origin+ray*(-b-sqrt(discriminant));
  vec2 uv=hit.xy/(-hit.z*vec2(videoAspect*lens,lens))*.5+.5;
  // Preserve the recorded surface colours. Continue outside its capture
  // with nearby photographed clouds/ocean, never an artificial dark strip.
  vec3 recorded=texture2D(footage,clamp(uv,vec2(.001),vec2(.999))).rgb;
  vec3 normal=normalize(hit-earth);
  vec2 recordedEdge=min(uv,1.-uv);
  float captured=smoothstep(-.01,.045,min(recordedEdge.x,recordedEdge.y));
  captured=mix(1.,captured,smoothstep(0.,.18,yaw));
  vec3 color=recorded;
  if(captured<.999){
   vec2 continuationUV=vec2(.57+normal.x*.12,.27+normal.y*.08);
   color=mix(texture2D(footage,continuationUV).rgb,recorded,captured);
  }
  // Unite the photographed limb and generated air: their old gap read as
  // a black outline as soon as the viewpoint moved away from the capture.
  float rim=1.-smoothstep(0.,.16,max(0.,dot(normal,-ray)));
  color=mix(color,vec3(.3,.59,.92),rim*.82);
  float coverage=smoothstep(0.,.012,discriminant);
  float alpha=coverage+halo*(1.-coverage);
  color=(color*coverage+vec3(.2,.48,.85)*halo*(1.-coverage))/max(alpha,.001);
  gl_FragColor=vec4(color,alpha*visibility);return;
 }
 // Retain the blue limb beyond the solid surface, without an image border.
 if(atmosphere>0.&&-b>0.){
  gl_FragColor=vec4(.2,.48,.85,halo*visibility);return;
 }
 // The global star volume supplies space. Sampling the footage here also
 // copied its original horizon, creating a second rim and a dark gap.
 gl_FragColor=vec4(0.);
}`;

// Mounted only after the countdown. The original launch video stays untouched.
export default function DepartureFlight({ journey }) {
 const ref=useRef(null);
 useEffect(()=>{
  const surface=ref.current,dialog=surface.closest('.launch-sequence');
  const video=dialog.querySelector('.earth-cinema-video');
  const gl=surface.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
  if(!gl||!video)return;
  const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(gl.getShaderParameter(shader,gl.COMPILE_STATUS))return shader;gl.deleteShader(shader);return null;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const attribute=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
  const uniform=Object.fromEntries(['footage','viewport','crop','sourceOffset','sourcePan','videoAspect','yaw','pitch','roll','forward','visibility'].map(name=>[name,gl.getUniformLocation(program,name)]));
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.uniform1i(uniform.footage,0);
  let frame=0,last=0,width=0,height=0,lost=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
  const measure=()=>{
   width=innerWidth;height=innerHeight;surface.width=width;surface.height=height;gl.viewport(0,0,width,height);gl.uniform2f(uniform.viewport,width,height);
   const aspect=width/height,videoAspect=(video.videoWidth||1920)/(video.videoHeight||1080);
   const cropX=Math.min(1,aspect/videoAspect),cropY=Math.min(1,videoAspect/aspect);
   gl.uniform1f(uniform.videoAspect,videoAspect);
   gl.uniform2f(uniform.crop,cropX,cropY);gl.uniform2f(uniform.sourceOffset,(width<=600?.56:.5)*(1-cropX),.5*(1-cropY));
   const drift=new DOMMatrixReadOnly(getComputedStyle(video.parentElement).transform);
   gl.uniform2f(uniform.sourcePan,drift.m41/width,-drift.m42/height);
  };
  const paint=now=>{
   frame=0;if(lost||document.hidden||motion.matches)return;
   if(now-last>=30&&video.readyState>=2){
    last=now;const turn=journey.current.departureTurn||0,a=journey.current.approach||0;
    gl.uniform1f(uniform.yaw,turn*1.9);gl.uniform1f(uniform.pitch,Math.sin(turn*Math.PI)*.075);gl.uniform1f(uniform.roll,Math.sin(turn*Math.PI)*-.035);gl.uniform1f(uniform.forward,a*.32);
    const visibility=1-smooth(.64,.94,turn);gl.uniform1f(uniform.visibility,visibility);
    if(visibility>0){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    else gl.clear(gl.COLOR_BUFFER_BIT);
    surface.dataset.rendered='true';surface.dataset.visibility=visibility.toFixed(3);surface.dataset.yaw=(turn*1.9).toFixed(3);surface.dataset.forward=(a*.32).toFixed(3);dialog.dataset.departureReady='true';
   }
   frame=requestAnimationFrame(paint);
  };
  const sync=()=>{cancelAnimationFrame(frame);last=0;if(!document.hidden&&!motion.matches&&!lost)frame=requestAnimationFrame(paint);};
  const loss=e=>{e.preventDefault();lost=true;cancelAnimationFrame(frame);surface.style.opacity='0';delete dialog.dataset.departureReady;};
  measure();sync();window.addEventListener('resize',measure);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);surface.addEventListener('webglcontextlost',loss);
  return()=>{cancelAnimationFrame(frame);delete dialog.dataset.departureReady;window.removeEventListener('resize',measure);document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);surface.removeEventListener('webglcontextlost',loss);if(!lost){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
 },[journey]);
 return <canvas ref={ref} className="departure-flight" aria-hidden="true"/>;
}

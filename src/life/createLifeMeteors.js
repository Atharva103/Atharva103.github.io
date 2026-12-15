import * as THREE from 'three';

const random=n=>{const x=Math.sin(n*91.173+37.619)*43758.5453;return x-Math.floor(x);};
const smooth=(a,b,x)=>{const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

// One small, camera-facing ribbon. It uses the existing pausable scene clock,
// needs no texture, and clips against sky altitude rather than crossing land.
export function createLifeMeteors({keep,mobile,clock}){
 const material=keep(new THREE.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
  blending:THREE.AdditiveBlending,
  uniforms:{
   head:{value:new THREE.Vector2()},direction:{value:new THREE.Vector2()},
   viewport:{value:new THREE.Vector2()},trail:{value:0},strength:{value:0},
   cameraBasis:{value:new THREE.Matrix4()},lens:{value:new THREE.Vector2()},
  },
  vertexShader:`
   uniform vec2 head,direction,viewport;uniform float trail;
   varying vec2 ribbon,screen;
   void main(){
    ribbon=uv;
    vec2 across=vec2(-direction.y,direction.x);
    vec2 pixelOffset=direction*((uv.x-1.)*trail)+across*((uv.y-.5)*7.);
    screen=head+pixelOffset*2./viewport;
    gl_Position=vec4(screen,.999,1.);
   }`,
  fragmentShader:`
   uniform float strength;uniform mat4 cameraBasis;uniform vec2 lens;
   varying vec2 ribbon,screen;
   void main(){
    vec3 ray=normalize(mat3(cameraBasis)*vec3(screen*lens,-1.));
    float sky=smoothstep(.06,.18,ray.y);
    float taper=mix(.035,.19,pow(ribbon.x,1.5));
    float filament=exp(-pow((ribbon.y-.5)/taper,2.)*2.);
    float tail=pow(ribbon.x,1.6)*smoothstep(0.,.08,ribbon.x);
    float core=exp(-pow((ribbon.x-.98)*38.,2.)-pow((ribbon.y-.5)*9.,2.));
    float alpha=(filament*tail*.65+core*.25)*strength*sky;
    if(alpha<.002)discard;
    gl_FragColor=vec4(mix(vec3(.58,.73,1.),vec3(.96,.97,1.),ribbon.x),alpha);
   }`,
 }));
 const mesh=new THREE.Mesh(keep(new THREE.PlaneGeometry(2,2)),material);
 mesh.frustumCulled=false;mesh.renderOrder=5;mesh.visible=false;
 const uniforms=material.uniforms;
 return {mesh,update({night,camera,width,height,enabled}){
  const interval=mobile?23:18,cycle=Math.floor(clock.value/interval);
  const age=clock.value-cycle*interval-(5+random(cycle+17)*5);
  const duration=.9+random(cycle+51)*.45;
  mesh.visible=enabled&&age>=0&&age<duration;
  if(!mesh.visible)return;
  const progress=age/duration,angle=-(.35+random(cycle+71)*.35);
  const directionX=random(cycle+93)>.35?1:-1;
  uniforms.direction.value.set(Math.cos(angle)*directionX,Math.sin(angle));
  const travel=(mobile?width*.43:Math.min(360,width*.30))*progress;
  uniforms.head.value.set(
   -.55+random(cycle+119)*1.0+uniforms.direction.value.x*travel*2/width,
   .74-random(cycle+137)*.48+uniforms.direction.value.y*travel*2/height,
  );
  uniforms.viewport.value.set(width,height);
  uniforms.trail.value=(mobile?75:140)*smooth(0,.18,progress);
  uniforms.strength.value=smooth(0,.08,progress)*(1-smooth(.55,1,progress))*(.16+night*.60);
  camera.updateMatrixWorld();uniforms.cameraBasis.value.copy(camera.matrixWorld);
  const lens=Math.tan(THREE.MathUtils.degToRad(camera.fov*.5));
  uniforms.lens.value.set(lens*camera.aspect,lens);
 }};
}

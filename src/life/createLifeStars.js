import * as THREE from 'three';

// Mostly distant pinpoints, a small middle layer, and rare brighter anchors.
// One draw call; all motion shares the scene's pausable clock.
export function createLifeStars({keep,mobile,clock}){
 const count=mobile?10000:18000,upperCount=mobile?3600:6000;
 const positions=new Float32Array((count+upperCount)*3),colours=new Float32Array((count+upperCount)*3);
 const tiers=new Float32Array(count+upperCount),seeds=new Float32Array(count+upperCount);
 const random=n=>{const a=Math.sin(n*91.173+37.619)*43758.5453;return a-Math.floor(a);};
 for(let i=0;i<count;i++){
  const azimuth=random(i+31)*Math.PI*2;
  let elevation=random(i+593)*.96+.025;
  if(random(i+1093)<.18)elevation=Math.max(.035,Math.min(.985,.46+Math.sin(azimuth*1.8)*.22+(random(i+1357)-.5)*.30));
  const span=Math.sqrt(1-elevation*elevation),distance=3300+random(i+123)*900;
  positions.set([Math.cos(azimuth)*span*distance,elevation*distance,Math.sin(azimuth)*span*distance],i*3);
  const rank=random(i+1907),palette=random(i+2399);
  tiers[i]=rank>.997?2:rank>.955?1:0;seeds[i]=random(i+3011);
  colours.set(palette<.10?[1,.82,.66]:palette<.32?[1,.98,.91]:[.83,.91,1],i*3);
 }
 // Fill only the high sky; the original field and its night behaviour stay intact.
 for(let j=0;j<upperCount;j++){
  const i=count+j,azimuth=random(j+4301)*Math.PI*2;
  const elevation=.32+random(j+4703)*.60;
  const span=Math.sqrt(1-elevation*elevation),distance=3300+random(j+5099)*900;
  positions.set([Math.cos(azimuth)*span*distance,elevation*distance,Math.sin(azimuth)*span*distance],i*3);
  tiers[i]=0;seeds[i]=.65+random(j+5441)*.35;
  colours.set([.83,.91,1],i*3);
 }
 const geometry=keep(new THREE.BufferGeometry());
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.BufferAttribute(colours,3));
 geometry.setAttribute('tier',new THREE.BufferAttribute(tiers,1));
 geometry.setAttribute('seed',new THREE.BufferAttribute(seeds,1));
 const material=keep(new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:true,vertexColors:true,toneMapped:false,
  blending:THREE.AdditiveBlending,
  uniforms:{time:clock,night:{value:0},pixelRatio:{value:1}},
  vertexShader:`
   attribute float tier,seed;uniform float time,night,pixelRatio;
   varying vec3 tint;varying float level,radius,visibility;
   void main(){
    level=tier;tint=color;
    vec3 world=(modelMatrix*vec4(position,1.)).xyz;
    float altitude=normalize(world-cameraPosition).y;
    float boundary=mix(.10,-.10,night)-tier*.065*(1.-night);
    float dusk=smoothstep(boundary,boundary+.35,altitude);
    float phase=seed*170.;
    float flicker=sin(time*(.32+seed*.38)+phase)*sin(time*.19+phase*.37);
    float amplitude=tier<.5?.12:tier<1.5?.23:.32;
    float energy=tier<.5?.18+pow(seed,3.)*.48:tier<1.5?.85+seed*.65:1.4+seed*.6;
    visibility=energy*(1.+flicker*amplitude)*dusk*mix(.25,1.,sqrt(night));
    float diameter=tier<.5?3.:tier<1.5?9.:20.;
    radius=diameter*.5;gl_PointSize=diameter*pixelRatio;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`
   varying vec3 tint;varying float level,radius,visibility;
   void main(){
    vec2 p=(gl_PointCoord-.5)*radius*2.;float r=length(p);
    float sigma=level<.5?.36:level<1.5?.60:.68;
    float core=exp(-dot(p,p)/(2.*sigma*sigma));
    float glow=level<.5?0.:exp(-r*1.25)*(level<1.5?.075:.15);
    float rays=0.;
    if(level>1.5){
     rays=(exp(-abs(p.x)*12.)*exp(-abs(p.y)*.72)+exp(-abs(p.y)*12.)*exp(-abs(p.x)*.72))*.18;
    }
    float edge=1.-smoothstep(radius*.7,radius,r);
    float alpha=(core+glow+rays)*visibility*edge;
    if(alpha<.001)discard;gl_FragColor=vec4(tint,alpha);
   }`,
 }));
 const field=new THREE.Points(geometry,material);
 return {field,update(night,pixelRatio){material.uniforms.night.value=night;material.uniforms.pixelRatio.value=pixelRatio;}};
}

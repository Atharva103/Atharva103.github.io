import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { createForeground, createHilltopTree } from './landscape';
import { createSunsetLighting } from './sunsetLighting';
import { createWindGrassMaterial } from './windGrass';
import { mountainProfile } from './mountainProfile';
import { createLifeStars } from './createLifeStars';
import { createLifeMeteors } from './createLifeMeteors';
import { isLifePhone } from './phoneViewport';

const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const hillHeight=(z,edge=3)=>-.15-Math.pow(Math.max(0,-z-edge)*.15,1.3);
const terrainNoise=(x,seed)=>{const cell=Math.floor(x),f=x-cell,t=f*f*f*(f*(f*6-15)+10);return rnd(cell+seed)*(1-t)+rnd(cell+1+seed)*t;};
const valleyHeight=(x,z)=>-52+Math.sin(x*.0017)*4+Math.sin(z*.0023+.4)*3;
const settlementDensity=(x,z,phone=false)=>{
 const patch=(cx,cz,rx,rz)=>Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
 // Phones show only two small, scattered settlements, with empty land around
 // them. Desktop keeps its existing city layout and density unchanged.
 const built=phone
  ?Math.max(patch(-145,-820,120,100)*.62,patch(35,-1010,95,115)*.48,patch(165,-760,75,90)*.32)
  :Math.max(patch(-570,-950,260,220),patch(470,-1120,310,180),patch(80,-480,170,130),patch(-800,-440,90,90));
 return smooth(.16,.76,built);
};

// Independent, slow atmospheric scintillation. The same clock drives the wind
// and clouds, so Pause wind and reduced motion also freeze the distant lights.
function addTwinkle(material,geometry,clock,{amount,speed,varied=false}){
 const phases=new Float32Array(geometry.attributes.position.count),sizes=new Float32Array(phases.length);
 for(let i=0;i<phases.length;i++){phases[i]=rnd(i+3191)*1000;sizes[i]=varied?.55+Math.pow(rnd(i+7119),4)*1.8:1;}
 geometry.setAttribute('lifePhase',new THREE.BufferAttribute(phases,1));
 geometry.setAttribute('lifeSize',new THREE.BufferAttribute(sizes,1));
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{lifeTime:clock,lifeAmount:{value:amount},lifeSpeed:{value:speed},lifeStar:{value:varied?1:0}});
  shader.vertexShader='attribute float lifeSize;attribute float lifePhase;uniform float lifeTime;uniform float lifeAmount;uniform float lifeSpeed;uniform float lifeStar;varying float lifeShimmer;\n'+shader.vertexShader.replace('#include <logdepthbuf_vertex>','gl_PointSize*=lifeSize;gl_PointSize=mix(gl_PointSize,clamp(gl_PointSize,1.25,3.),lifeStar);\n#include <logdepthbuf_vertex>').replace('#include <begin_vertex>',`#include <begin_vertex>
   float phase=lifePhase;
   float wave=sin(lifeTime*lifeSpeed*(.7+fract(phase)*.6)+phase);
   wave*=sin(lifeTime*lifeSpeed*.37+phase*1.7);
   lifeShimmer=1.-lifeAmount*(.5+.5*wave);
  `);
  shader.fragmentShader='uniform float lifeStar;varying float lifeShimmer;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','vec2 offset=gl_PointCoord-.5;float core=1.-smoothstep(.02,.5,length(offset));float starGlow=exp(-dot(offset,offset)*9.);diffuseColor.a*=lifeShimmer*mix(.35+.65*core,starGlow,lifeStar);\n#include <opaque_fragment>');
 };
}
export default function LifeScene(){
 const host=useRef(null);
 useEffect(()=>{
  const mount=host.current,reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=isLifePhone();
  let sceneWidth=1,sceneHeight=1,viewHeight=1; const viewportHeight=()=>viewHeight||window.innerHeight;
  const measureScene=()=>{
   const rect=mount.getBoundingClientRect();
   sceneWidth=Math.max(1,Math.round(rect.width||document.documentElement.clientWidth||innerWidth));
   sceneHeight=Math.max(1,Math.round(rect.height||viewportHeight()));
   // Chrome's 100lvh includes space hidden behind its toolbar. Frame the
   // opening against the visible viewport, then keep that projection fixed
   // while the toolbar collapses. The canvas still overdraws below it.
   viewHeight=mobile?Math.max(1,Math.min(sceneHeight-120,Math.round(window.visualViewport?.height||innerHeight))):sceneHeight;
  };
  measureScene();
  // A broader level shelf separates the phone foreground from the drop.
  const ground=z=>hillHeight(z,mobile?6:3);
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch{mount.dataset.fallback='true';return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.4));renderer.setSize(sceneWidth,sceneHeight,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.375;renderer.setClearColor('#0a1928');mount.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(47,sceneWidth/viewHeight,.1,5000);
  const disposables=[],keep=thing=>{disposables.push(thing);return thing;},ambientClock={value:0};
  const sunset=createSunsetLighting(scene,keep,mobile);
  const sky=new Sky();sky.scale.setScalar(10000);const skyMat=sky.material;keep(sky.geometry);keep(skyMat);
  Object.assign(skyMat.uniforms,{night:{value:0}});
  skyMat.uniforms.turbidity.value=3.8;skyMat.uniforms.rayleigh.value=3.4;skyMat.uniforms.mieCoefficient.value=.007;skyMat.uniforms.mieDirectionalG.value=.7;
  skyMat.uniforms.cloudScale.value=.00025;skyMat.uniforms.cloudSpeed.value=.000045;skyMat.uniforms.cloudCoverage.value=.46;skyMat.uniforms.cloudDensity.value=.56;skyMat.uniforms.cloudElevation.value=.925;skyMat.uniforms.showSunDisc.value=0;
  skyMat.fragmentShader='uniform float night;\n'+skyMat.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
   vec3 view=normalize(vWorldPosition-cameraPosition);
   float toward=pow(max(0.,dot(view,vSunDirection)),10.);
   vec3 horizon=mix(vec3(.51,.26,.31),vec3(.91,.61,.38),toward);
   vec3 grade=mix(horizon,vec3(.075,.16,.26),smoothstep(-.06,.42,view.y));
   float cloudLight=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
   float upperSky=smoothstep(.02,.38,view.y);
   vec3 atmosphere=gl_FragColor.rgb*vec3(1.,.91,1.025)*(1.-upperSky*.44);
   grade=mix(atmosphere,grade,.30);
   vec2 cloudSheet=vec2(atan(view.x,-view.z)*1.8,view.y*4.5);
   vec2 cloudDrift=vec2(time*.022,time*.0016);
   float wisps=fbm(cloudSheet*vec2(1.3,3.)+cloudDrift,time*.0015)*.65+.35;
   float wispMask=smoothstep(.10,.65,wisps)*smoothstep(.04,.2,view.y)*(1.-smoothstep(.7,.98,view.y));
   grade=mix(grade,grade*.6+vec3(.08,.09,.10),wispMask*.22);
   float disc=smoothstep(.999945,.999962,dot(view,vSunDirection));
   float aureole=exp(-max(0.,1.-dot(view,vSunDirection))*1800.)*.025;
   grade+=vec3(1.,.43,.18)*aureole;
   grade=mix(grade,vec3(1.,.96,.83),disc);
   vec3 dark=mix(vec3(.065,.1,.14),vec3(.025,.06,.1),smoothstep(-.07,.65,view.y));
   dark*=(.75+cloudLight*.35)*(1.-wispMask*.10);
   // A low atmospheric haze behind the ridges; it fades before the upper sky
   // and is occluded naturally by the mountains and foreground silhouettes.
   float nightHaze=exp(-pow((view.y-.015)/.12,2.));
   dark+=vec3(.035,.043,.050)*nightHaze*(1.-wispMask*.16);
   gl_FragColor.rgb=mix(grade,dark,night);
  `);
  if(mobile){
   skyMat.fragmentShader=skyMat.fragmentShader.replace('grade=mix(grade,vec3(1.,.96,.83),disc);',`
    float horizonAir=exp(-pow((view.y-.025)/.095,2.));
    vec3 evening=mix(vec3(.69,.32,.34),vec3(.96,.60,.36),toward);
    grade=mix(grade,evening,horizonAir*.10);
    float wideGlow=exp(-max(0.,1.-dot(view,vSunDirection))*130.);
    grade+=vec3(.040,.019,.007)*wideGlow*horizonAir;
    grade=mix(grade,vec3(1.,.96,.83),disc);
   `);
  }
  scene.add(sky);
  const fog=new THREE.FogExp2('#5e5360',.0035);scene.fog=fog;
  const panorama=new THREE.Group();scene.add(panorama);
  const ridges=new THREE.Group();panorama.add(ridges);
  const cityMaterials=[];
  // Dense, smoothly interpolated contours avoid the old low-resolution steps.
  // Distant ridge scale and the lower valley floor establish the hilltop height.
  for(let layer=0;layer<6;layer++){
   // Identical sampling and world geometry on desktop and phones. Only the
   // camera viewport crops the scene; the ridge itself is never reshaped.
   const vertices=[],indices=[],shades=[],depth=-1800-layer*270,segments=1024,rows=10;
   for(let row=0;row<=rows;row++)for(let i=0;i<=segments;i++){
    const x=(i/segments-.5)*6000,v=row/rows;
    const peak=mountainProfile(x/-depth,layer)*-depth;
    const ravine=(terrainNoise(x*.009+v*3,173+layer)-.5)*36*v*(1-v);
    const y=peak+(-90-peak)*Math.pow(v,.88)+ravine;
    vertices.push(x,y,depth+v*320+Math.sin(x*.011+layer)*v*32+ravine*1.2);
    const shade=.63+Math.sin(x*.014+v*13+layer)*.17+terrainNoise(x*.03+v*7,173+layer)*.23;
    shades.push(shade*.88,shade*.92,shade);
    if(row<rows&&i<segments){const a=row*(segments+1)+i,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1);}
   }
   const geometry=keep(new THREE.BufferGeometry());geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));geometry.setIndex(indices);geometry.computeVertexNormals();
   const material=sunset.material({color:new THREE.Color().setRGB(.045+layer*.003,.027+layer*.002,.022+layer*.002),vertexColors:true});cityMaterials.push(material);ridges.add(new THREE.Mesh(geometry,material));
  }
  const count=mobile?5000:10000,box=keep(new THREE.BoxGeometry(1,1,1)),buildingMat=sunset.material({color:'#49372c'});
  const buildings=new THREE.InstancedMesh(box,buildingMat,count),matrix=new THREE.Matrix4(),quaternion=new THREE.Quaternion(),position=new THREE.Vector3(),scale=new THREE.Vector3();
  let builtCount=0;
  for(let i=0;i<count;i++){
   const x=(rnd(i+1)-.5)*1900,z=-210-rnd(i+201)*1410,h=.35+Math.pow(rnd(i+921),4)*3.3;
   if(rnd(i+1101)>settlementDensity(x,z,mobile))continue;
   position.set(x,valleyHeight(x,z)+h*.5,z);scale.set(1.3+rnd(i+121)*3.4,h,1.4+rnd(i+441)*3.6);matrix.compose(position,quaternion,scale);buildings.setMatrixAt(builtCount++,matrix);
  }
  buildings.count=builtCount;buildings.instanceMatrix.needsUpdate=true;panorama.add(buildings);
  const valleyGeo=keep(new THREE.PlaneGeometry(2800,1800,100,70));valleyGeo.rotateX(-Math.PI/2);valleyGeo.translate(0,0,-1000);
  const valleyPoints=valleyGeo.attributes.position;
  for(let i=0;i<valleyPoints.count;i++)valleyPoints.setY(i,valleyHeight(valleyPoints.getX(i),valleyPoints.getZ(i))-.2);
  valleyGeo.computeVertexNormals();
  panorama.add(new THREE.Mesh(valleyGeo,sunset.material({color:'#403027'})));
  const roadMat=keep(new THREE.LineBasicMaterial({color:'#c48a50',transparent:true,opacity:.07,fog:false}));
  for(let road=0;road<7;road++){
   const points=[];for(let i=0;i<100;i++){const z=-350-i*11,x=(road-3)*230+Math.sin(z*.003+road)*90+Math.sin(z*.007+road*.7)*25;points.push(new THREE.Vector3(x,valleyHeight(x,z)+.1,z));}
   const roadGeo=keep(new THREE.BufferGeometry().setFromPoints(points));panorama.add(new THREE.Line(roadGeo,roadMat));
  }
  // Warm windows and roads, rather than a flat illustrated skyline.
  const lightCount=mobile?14000:32000,lights=new Float32Array(lightCount*3),colors=new Float32Array(lightCount*3);
  for(let i=0;i<lightCount;i++){
   const alongRoad=rnd(i+1301)<.10,road=Math.floor(rnd(i+78)*7),z=-250-rnd(i+191)*1370;
   const x=alongRoad?(road-3)*230+Math.sin(z*.003+road)*90+Math.sin(z*.007+road*.7)*25+(rnd(i+913)-.5)*7:(rnd(i+71)-.5)*2100;
   const district=terrainNoise(x*.004+terrainNoise(z*.003,210)*2,91)*terrainNoise(z*.004+terrainNoise(x*.003,193)*2,317);
   const settlement=settlementDensity(x,z,mobile)*(.35+district*1.9)+(alongRoad&&rnd(i+1907)<.05?.025:0);
   const outskirts=smooth(230,360,-z)*(1-smooth(1100,1620,-z));
   lights.set([x,valleyHeight(x,z)+.4+rnd(i+389)*1.2,z],i*3);const warm=rnd(i+591),brightness=(.5+Math.pow(rnd(i+492),2)*1.5)*settlement*outskirts*(alongRoad?.65:1)*(mobile?1.15:1);
   const cool=rnd(i+971)<.07;
   colors.set([brightness,brightness*(cool?.91:.57+warm*.27),brightness*(cool?.88:.25+warm*.22)],i*3);
  }
  const lightGeo=keep(new THREE.BufferGeometry());lightGeo.setAttribute('position',new THREE.BufferAttribute(lights,3));lightGeo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const lightMat=keep(new THREE.PointsMaterial({size:mobile?1.1:.85,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));panorama.add(new THREE.Points(lightGeo,lightMat));
  addTwinkle(lightMat,lightGeo,ambientClock,{amount:.25,speed:.65});
  // Phone-only settlement ribbons: uneven roads and off-road homes, with
  // unlit breaks and distance layers. No change to the desktop light field.
  const villagePositions=[],villageColours=[];
  for(let i=0;i<160;i++){
   const lane=Math.floor(i/40),along=(i%40)/39;
   const density=.20+terrainNoise(along*7,420+lane)*.65;
   if(rnd(i+7211)>density)continue;
   const home=i%4!==0;
   const x=-235+along*285+(rnd(i+7241)-.5)*(home?15:4);
   const z=[-1390,-1180,-980,-820][lane]+Math.sin(along*6+lane)*38+Math.sin(along*13+lane*.4)*13+(rnd(i+7271)-.5)*(home?46:6);
   const distance=Math.min(1.1,Math.sqrt(1100/-z));
   const brightness=(.33+Math.pow(rnd(i+7301),1.5)*.6)*distance;
   villagePositions.push(x,valleyHeight(x,z)+.7,z);
   villageColours.push(brightness,brightness*(.64+rnd(i+7331)*.13),brightness*(.32+rnd(i+7351)*.12));
  }
  const villageGeometry=keep(new THREE.BufferGeometry());
  villageGeometry.setAttribute('position',new THREE.Float32BufferAttribute(villagePositions,3));
  villageGeometry.setAttribute('color',new THREE.Float32BufferAttribute(villageColours,3));
  const villageMaterial=keep(new THREE.PointsMaterial({size:.95,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.58,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending}));
  const phoneVillage=new THREE.Points(villageGeometry,villageMaterial);
  phoneVillage.visible=isLifePhone();panorama.add(phoneVillage);
  addTwinkle(villageMaterial,villageGeometry,ambientClock,{amount:.12,speed:.45});
  // A real foreground slope, with wind affecting the grass tips only.
  const hillGeo=keep(new THREE.PlaneGeometry(125,85,80,65));hillGeo.rotateX(-Math.PI/2);hillGeo.translate(0,0,-20);
  const hp=hillGeo.attributes.position;for(let i=0;i<hp.count;i++)hp.setY(i,ground(hp.getZ(i))+Math.sin(hp.getX(i)*.2)*.06);hillGeo.computeVertexNormals();
  const hillMat=keep(new THREE.MeshBasicMaterial({color:mobile?'#080b09':'#030605',side:THREE.DoubleSide}));scene.add(new THREE.Mesh(hillGeo,hillMat));
  const bladeGeo=keep(new THREE.PlaneGeometry(.028,.42,1,5));bladeGeo.translate(0,.21,0);
  const grassMat=createWindGrassMaterial(keep);
  const grassCount=mobile?16000:38000,grass=new THREE.InstancedMesh(bladeGeo,grassMat,grassCount);
  for(let i=0;i<grassCount;i++){
   const x=(rnd(i+18)-.5)*45,z=9-rnd(i+27)*30;
   const cleared=Math.exp(-((x-1)*(x-1)/2.8+(z-3)*(z-3)/1.8));
   const clump=terrainNoise(x*.9+terrainNoise(z*.7,17)*2,53)*terrainNoise(z*1.1,83);
   const length=(.15+Math.pow(clump,.7)*1.7)*(.55+rnd(i+47)*.9)*.78;
   position.set(x,ground(z)+Math.sin(x*.2)*.06,z);scale.set(.4+rnd(i+93)*1.1,length*(1.-cleared*.93)*(z>3?.6:1),1);quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd(i+551)*Math.PI);matrix.compose(position,quaternion,scale);grass.setMatrixAt(i,matrix);
  }
  grass.instanceMatrix.needsUpdate=true;scene.add(grass);
  const rimGrass=new THREE.InstancedMesh(bladeGeo,grassMat,mobile?3000:6000);
  for(let i=0;i<rimGrass.count;i++){
   const x=(rnd(i+7301)-.5)*28,z=(mobile?-5.7:-2.7)+Math.sin(x*.47)*.28+(terrainNoise(x*.8,73)-.5)*.65+(rnd(i+7391)-.5)*1.4;
   const tuft=terrainNoise(x*1.3,137);
   position.set(x,ground(z)+Math.sin(x*.2)*.06,z);
   scale.set(.45+rnd(i+7521)*.95,(.25+Math.pow(tuft,.8)*.8)*(.65+rnd(i+7611)*.7)*.78,1);
   quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),rnd(i+7721)*Math.PI);
   matrix.compose(position,quaternion,scale);rimGrass.setMatrixAt(i,matrix);
  }
  scene.add(rimGrass);
  const loader=new THREE.TextureLoader();let alive=true;
  const foreground=createForeground({keep,loader,isAlive:()=>alive,bladeGeometry:bladeGeo,grassMaterial:grassMat,mobile});foreground.layout(sceneWidth,ground,viewHeight);scene.add(foreground.group);
  // Small settlement only in the exposed valley beyond the SUV's rear edge.
  // Keep the established middle valley and phone light field untouched.
   const rightLamps=Array.from({length:mobile?46:58},(_,i)=>i).filter(i=>rnd(i+8101)>(mobile?.34:.30));
  const rightPositions=new Float32Array(rightLamps.length*3),rightColours=new Float32Array(rightPositions.length);
  rightLamps.forEach((i,index)=>{
    const brightness=mobile?.20+Math.pow(rnd(i+8131),2)*.62:.35+Math.pow(rnd(i+8131),1.5)*.5;
    rightColours.set(mobile?[brightness,brightness*(.58+rnd(i+8161)*.16),brightness*(.28+rnd(i+8171)*.10)]:[brightness,brightness*(.64+rnd(i+8161)*.12),brightness*.35],index*3);
  });
  const rightGeometry=keep(new THREE.BufferGeometry());
  rightGeometry.setAttribute('position',new THREE.BufferAttribute(rightPositions,3));
  rightGeometry.setAttribute('color',new THREE.BufferAttribute(rightColours,3));
   const rightMaterial=keep(new THREE.PointsMaterial({size:mobile?.95:.9,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:mobile?.56:.5,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending}));
  const rightTown=new THREE.Points(rightGeometry,rightMaterial);panorama.add(rightTown);
  addTwinkle(rightMaterial,rightGeometry,ambientClock,{amount:.12,speed:.4});
  const frameRightTown=()=>{
   const halfView=Math.tan(47*Math.PI/360)*(sceneWidth/viewHeight),vehicle=foreground.vehicle;
   const cameraZ=isLifePhone()?9:6;
   const visibleEdge=vehicle.position.x+.387*vehicle.geometry.parameters.width*Math.abs(vehicle.scale.x);
   const edge=visibleEdge/((cameraZ-vehicle.position.z)*halfView)+.012;
    rightTown.visible=mobile?edge<1.055:edge<.98;
   if(!rightTown.visible)return;
   rightLamps.forEach((i,index)=>{
     const depthBand=Math.floor(rnd(i+8191)*4);
     const z=mobile?[-430,-610,-820,-1040][depthBand]+(rnd(i+8201)-.5)*[100,130,150,150][depthBand]:-1220-rnd(i+8191)*350;
     const along=rnd(i+8221),clumped=along<.48?along*.7:.56+(along-.48)*.85;
     const start=Math.min(.99,Math.max(-.98,edge+.012));
     const width=Math.max(.008,1.055-start);
     const group=rnd(i+8221),neighborhood=group<.48?.18:group<.79?.58:.88;
     const jitter=(rnd(i+8231)-.5)*(group<.48?.28:group<.79?.34:.20);
     const heading=mobile?start+width*Math.max(0,Math.min(1,neighborhood+jitter)):edge+(1.025-edge)*clumped;
    const x=heading*halfView*(cameraZ-z);
     rightPositions.set([x,valleyHeight(x,z)+(mobile?.18+rnd(i+8241)*.22:.8),z],index*3);
   });
   rightGeometry.attributes.position.needsUpdate=true;rightGeometry.computeBoundingSphere();
  };
  frameRightTown();
  const tree=createHilltopTree({keep,mobile});scene.add(tree.root);
  const treeBounds=new THREE.Box3().setFromObject(tree.root);
  const frameTree=()=>{
   const phone=isLifePhone(),depth=-7;
   const halfView=Math.tan(47*Math.PI/360)*(sceneWidth/viewHeight);
   if(phone){
    // Preserve the desktop tree/person height relationship in perspective.
    // Fit just this tree, then crop its left canopy rather than miniaturising
    // the whole scene to make every branch fit a narrow phone viewport.
    const depthRatio=9.4/6;
    const personScale=Math.min(.82,halfView*depthRatio/(Math.tan(47*Math.PI/360)*1.15));
    const treeScale=personScale;
    tree.root.scale.setScalar(treeScale);
    const nearDistance=9-depth-treeBounds.max.z*treeScale;
    const x=-.46*halfView*nearDistance-treeBounds.max.x*treeScale;
    tree.root.position.set(x,ground(depth),depth);
   }else{
    tree.root.scale.setScalar(1);tree.root.position.set(-6,ground(depth),depth);
   }
  };
  frameTree();
  const stars=createLifeStars({keep,mobile,clock:ambientClock}),starField=stars.field;scene.add(starField);
  const meteors=createLifeMeteors({keep,mobile,clock:ambientClock});scene.add(meteors.mesh);
  const sunProjection=new THREE.Vector3();
  const world=mount.closest('.life-world'),story=world.querySelector('#life-about');
  let frame=0,last=0,time=0,progress=0,target=0,px=0,py=0,tx=0,ty=0;
  let scrollRange=1,liftStart=0,liftEnd=1;
  const measureOpening=()=>{
   scrollRange=Math.max(1,document.documentElement.scrollHeight-viewportHeight());
   // Let the story enter as the camera begins rising, rather than leaving
   // an empty sky interval between the introduction and the next heading.
   const storyTop=story.getBoundingClientRect().top+scrollY+parseFloat(getComputedStyle(story).paddingTop);
   liftStart=Math.max(viewportHeight()*.2,storyTop-viewportHeight());
   liftEnd=liftStart+viewportHeight()*.52;
  };
  const readScroll=()=>{
   // The preloaded Life scene starts beneath a fixed launch wrapper; the
   // document range changes when that wrapper is released after arrival.
   scrollRange=Math.max(1,document.documentElement.scrollHeight-viewportHeight());
   target=Math.max(0,Math.min(1,scrollY/scrollRange));
  };
  const pointer=e=>{if(e.pointerType==='mouse'){tx=(e.clientX/sceneWidth-.5)*.08;ty=(e.clientY/viewportHeight()-.5)*.025;}};
  let layoutReady=false;
  const resize=()=>{const previousWidth=sceneWidth,previousHeight=sceneHeight,previousViewHeight=viewHeight;measureScene();if(layoutReady&&mobile&&sceneWidth===previousWidth){sceneHeight=previousHeight;viewHeight=previousViewHeight;readScroll();return;}
  if(mobile)camera.setViewOffset(sceneWidth,viewHeight,0,0,sceneWidth,sceneHeight);
  else{camera.clearViewOffset();camera.aspect=sceneWidth/sceneHeight;camera.updateProjectionMatrix();}
  renderer.setSize(sceneWidth,sceneHeight,false);
  foreground.layout(sceneWidth,ground,viewHeight);
  frameTree();
  frameRightTown();
  phoneVillage.visible=isLifePhone();
  measureOpening();
  readScroll();
  layoutReady=true;};
  const tick=now=>{
   frame=0;if(!alive||document.hidden)return;
   // Keep camera movement in step with native touch scrolling. Only idle
   // ambient scenery is capped on phones; active scrolling can use 60 fps.
   const moving=Math.abs(target-progress)>.00005;
   if(mobile&&!moving&&last&&now-last<32){frame=requestAnimationFrame(tick);return;}
   const dt=last?Math.min(.06,(now-last)/1000):0;last=now;
   if(!reduced.matches&&document.documentElement.dataset.lifeStill!=='true')time+=dt;
   const ease=reduced.matches?1:1-Math.exp(-dt*7);progress+=(target-progress)*ease;px+=(tx-px)*ease;py+=(ty-py)*ease;
   if(Math.abs(target-progress)<.00001)progress=target;
   const travelled=progress*scrollRange;
   const up=smooth(liftStart,liftEnd,travelled)*(1-smooth(.82,1,progress));
   const night=smooth(liftStart/scrollRange,.72,progress);
   const introExit=Math.max(viewportHeight()*.1,liftStart-viewportHeight()*.06);
   world.style.setProperty('--life-intro-visibility',String(reduced.matches?1:1-smooth(viewportHeight()*.02,introExit,travelled)));
   // Keep the opening ridge and subjects higher in the visible phone frame.
   // The mountain geometry and desktop camera remain unchanged.
   const pitch=(mobile?.085:.13)+up*1.12;
   const cameraZ=isLifePhone()?9:6;
   const eyeY=1.25+up*(mobile?.25:.45);
   camera.position.set(px,eyeY,cameraZ);
   camera.lookAt(px*2+Math.sin(px)*4,eyeY+Math.tan(pitch+py)*100,cameraZ-100);
   sky.position.copy(camera.position);skyMat.uniforms.night.value=night;skyMat.uniforms.time.value=time;
   // Preserve the desktop sun. Portrait staging moves the figure left, so
   // keep the sun on his gaze side rather than behind his right shoulder.
   const sunHeight=.06-night*.20;
   const sunDepth=Math.cos(pitch)+sunHeight*Math.sin(pitch);
   const sunX=isLifePhone()?-.36*Math.tan(THREE.MathUtils.degToRad(camera.fov*.5))*camera.aspect*sunDepth:0;
   skyMat.uniforms.sunPosition.value.set(sunX,sunHeight,-1).normalize().multiplyScalar(450000);
   sunset.update(skyMat.uniforms.sunPosition.value,night);
   ambientClock.value=time;
   starField.rotation.y=time*.00018+(reduced.matches?0:progress*.09);
   starField.rotation.z=reduced.matches?0:up*.012+time*.000025;
   grassMat.uniforms.time.value=time;grassMat.uniforms.night.value=night;
   foreground.update(time,night,camera,skyMat.uniforms.sunPosition.value,renderer.domElement);tree.update(time,night);stars.update(night,renderer.getPixelRatio());lightMat.opacity=.78+night*.22;
   meteors.update({night,camera,width:sceneWidth,height:sceneHeight,enabled:!reduced.matches&&!document.hidden});
   villageMaterial.opacity=.58+night*.10;
    rightMaterial.opacity=mobile?.56+night*.10:.5+night*.12;
   fog.color.setRGB(.19-night*.184,.09-night*.080,.055-night*.038);fog.density=.0004;
   buildingMat.color.setRGB(.055-night*.049,.035-night*.027,.026-night*.014);
   renderer.render(scene,camera);
   sunProjection.copy(skyMat.uniforms.sunPosition.value).add(camera.position).project(camera);
   mount.dataset.sunX=((sunProjection.x+1)*.5).toFixed(3);mount.dataset.sunY=((1-sunProjection.y)*.5).toFixed(3);
   mount.dataset.camera=up.toFixed(3);mount.dataset.night=night.toFixed(3);mount.dataset.rendered='true';mount.dataset.foreground=foreground.group.userData.personReady&&foreground.group.userData.vehicleReady?'ready':'loading';
   mount.dataset.meteor=meteors.mesh.visible?'visible':'quiet';
   frame=requestAnimationFrame(tick);
  };
  const sync=()=>{cancelAnimationFrame(frame);last=0;if(!document.hidden)frame=requestAnimationFrame(tick);};
  // Font swaps and responsive text wrapping can change the scroll range.
  const layoutObserver=new ResizeObserver(()=>{measureOpening();readScroll();});
  layoutObserver.observe(world);
  const viewportObserver=new ResizeObserver(resize);
  viewportObserver.observe(mount);
  resize();
  progress=target;sync();
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',readScroll,{passive:true});
  window.addEventListener('pointermove',pointer,{passive:true});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  return()=>{alive=false;layoutObserver.disconnect();viewportObserver.disconnect();cancelAnimationFrame(frame);world.style.removeProperty('--life-intro-visibility');window.removeEventListener('resize',resize);window.removeEventListener('scroll',readScroll);window.removeEventListener('pointermove',pointer);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);disposables.forEach(item=>item.dispose?.());renderer.dispose();renderer.domElement.remove();};
 },[]);
 return <div ref={host} className="life-scene" role="img" aria-label="Atharva stands beside a black Scorpio N, watching the sunset over a city valley. Wind moves the grass, leaves and clouds. Scrolling tilts the view into the stars, then returns to the same hilltop at night."/>;
}

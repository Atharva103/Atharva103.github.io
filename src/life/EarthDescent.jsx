import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function EarthDescent({ onComplete }){
 const host=useRef(null),done=useRef(onComplete);done.current=onComplete;
 useEffect(()=>{
  const mount=host.current,oldOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';window.scrollTo({top:0,behavior:'instant'});
  let renderer,frame=0,alive=true,start=0;
  const exit=()=>done.current();
  const keys=e=>{if(e.key==='Escape')exit();};window.addEventListener('keydown',keys);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');const preference=()=>{if(motion.matches)exit();};motion.addEventListener('change',preference);
  const resources=[];
  try{
   renderer=new THREE.WebGLRenderer({alpha:true,antialias:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.2));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;mount.prepend(renderer.domElement);
   const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.01,1000);
   const globe=new THREE.Group();globe.position.set(0,-1.1,-1.8);globe.rotation.z=.22;scene.add(globe);
   const geometry=new THREE.SphereGeometry(2.2,96,64),material=new THREE.MeshPhongMaterial({color:'#c9d8e6',shininess:12});resources.push(geometry,material);globe.add(new THREE.Mesh(geometry,material));
   const cloudGeometry=new THREE.SphereGeometry(2.224,80,48),cloudMaterial=new THREE.MeshPhongMaterial({color:'#ffffff',transparent:true,opacity:.7,depthWrite:false});resources.push(cloudGeometry,cloudMaterial);const clouds=new THREE.Mesh(cloudGeometry,cloudMaterial);clouds.visible=false;globe.add(clouds);
   const airGeometry=new THREE.SphereGeometry(2.25,80,48),airMaterial=new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 v;void main(){float rim=pow(max(0.,1.-abs(dot(normalize(n),normalize(v)))),3.);gl_FragColor=vec4(.12,.42,1.,rim*.65);}'});resources.push(airGeometry,airMaterial);globe.add(new THREE.Mesh(airGeometry,airMaterial));
   scene.add(new THREE.AmbientLight('#7195c8',1.2));const sunlight=new THREE.DirectionalLight('#fff4db',3.1);sunlight.position.set(4,3,5);scene.add(sunlight);
   const points=new Float32Array(1300*3);for(let i=0;i<points.length;i++)points[i]=(Math.sin(i*127.1)*43758.5453%1)*180;
   const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(points,3));const starMat=new THREE.PointsMaterial({color:'#c6d9ed',size:.12,transparent:true,opacity:.7});resources.push(starGeo,starMat);scene.add(new THREE.Points(starGeo,starMat));
   const loader=new THREE.TextureLoader();
   Promise.allSettled([loader.loadAsync('/images/space/earth-day-4k.jpg'),loader.loadAsync('/images/space/earth-clouds-4k.jpg')]).then(results=>{
    for(let i=0;i<results.length;i++){const result=results[i];if(result.status!=='fulfilled')continue;const texture=result.value;if(!alive){texture.dispose();continue;}resources.push(texture);if(i===0){texture.colorSpace=THREE.SRGBColorSpace;material.map=texture;material.needsUpdate=true;}else{cloudMaterial.alphaMap=texture;cloudMaterial.needsUpdate=true;clouds.visible=true;}}
    if(alive)start=performance.now();
   });
   const tick=now=>{
    if(!alive)return;const t=start?Math.min(1,(now-start)/4600):0,p=t*t*(3-2*t);
    camera.position.set(Math.sin(p*Math.PI)*.12,-p*.1,1.8-p*2);camera.lookAt(0,-.65-p*.3,-2.5);camera.rotateZ(Math.sin(p*Math.PI)*-.035);
    globe.rotation.y=.5+now*.000006;clouds.rotation.y=now*.000008;
    renderer.render(scene,camera);mount.style.setProperty('--descent',String(p));mount.dataset.progress=p.toFixed(3);
    mount.dataset.stage=p<.32?'orbit':p<.72?'atmosphere':'arriving';
    if(t>=1){exit();return;}frame=requestAnimationFrame(tick);
   };frame=requestAnimationFrame(tick);
   const resize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);};window.addEventListener('resize',resize);resources.push({dispose:()=>window.removeEventListener('resize',resize)});
  }catch{const timer=setTimeout(exit,600);resources.push({dispose:()=>clearTimeout(timer)});}
  return()=>{alive=false;cancelAnimationFrame(frame);resources.forEach(resource=>resource.dispose());renderer?.dispose();renderer?.domElement.remove();document.body.style.overflow=oldOverflow;window.removeEventListener('keydown',keys);motion.removeEventListener('change',preference);};
 },[]);
 return <div ref={host} className="life-descent" role="dialog" aria-modal="true" aria-label="Descending through Earth's atmosphere">
  <div className="life-entry-clouds" aria-hidden="true"/>
  <div className="life-descent-copy"><span className="life-orbit-label">BEYOND THE CODE</span><p className="life-entry-orbit">Returning to Earth.</p><p className="life-entry-atmosphere">Through the atmosphere.</p><p className="life-entry-arriving">A quieter horizon.</p></div>
  <button autoFocus type="button" onClick={()=>done.current()}>Skip arrival <span aria-hidden="true">↘</span></button>
 </div>;
}

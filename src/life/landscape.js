import * as THREE from 'three';
import { createIndianNumberPlate } from './indianNumberPlate';
import { windField } from './windField';
import { isLifePhone } from './phoneViewport';

const random = n => { const value = Math.sin(n * 127.1 + 311.7) * 43758.5453; return value - Math.floor(value); };

// Branches and individually oriented leaves keep the tree dimensional as the camera tilts.
export function createHilltopTree({ keep, mobile }) {
 const root = new THREE.Group(), branches = [], crowns = [];
 const windTime={value:0};
 const treeWind=`${windField}vec3 treeBend(vec3 p,float t){float height=max(0.,p.y)/7.;float gust=.55+.45*windGust(vec2(-6.,-7.),t);float sway=(sin(t*.9)*.7+sin(t*1.7+.8)*.3)*gust;p.x+=pow(height,1.8)*sway*.17;p.z-=pow(height,2.)*sway*.10;return p;}`;
 let seed = 420;
 const grow = (start, direction, length, radius, level) => {
  const bend = new THREE.Vector3((random(seed++) - .5) * .3, .07, (random(seed++) - .5) * .3);
  const middle = start.clone().addScaledVector(direction, length * .52).add(bend);
  const end = start.clone().addScaledVector(direction, length).add(bend.multiplyScalar(1.7));
  branches.push({ start, end: middle, radius }, { start: middle, end, radius: radius * .7 });
  if (level <= 1) crowns.push({ center: end, size: .65 + length * .4 });
  if (!level) return;
  const children = level === 4 ? 5 : 3;
  for (let i = 0; i < children; i++) {
   const angle = random(seed++) * Math.PI * 2;
   const next = direction.clone().multiplyScalar(.55).add(new THREE.Vector3(Math.cos(angle) * .72, .3 + random(seed++) * .45, Math.sin(angle) * .72)).normalize();
   grow(i === 0 ? middle : end, next, length * (.55 + random(seed++) * .22), radius * .47, level - 1);
  }
 };
 grow(new THREE.Vector3(), new THREE.Vector3(.045, 1, -.015).normalize(), 2.7, .17, 4);
 const bark = keep(new THREE.MeshBasicMaterial({ color: '#101512' }));
 bark.onBeforeCompile=shader=>{
  shader.uniforms.treeTime=windTime;
  shader.vertexShader='uniform float treeTime;\n'+treeWind+'\n'+shader.vertexShader.replace('#include <project_vertex>',`vec4 treePosition=instanceMatrix*vec4(transformed,1.);treePosition.xyz=treeBend(treePosition.xyz,treeTime);vec4 mvPosition=modelViewMatrix*treePosition;gl_Position=projectionMatrix*mvPosition;`);
 };
 const branchMesh = new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(.5, 1, 1, 6)), bark, branches.length);
 const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), direction = new THREE.Vector3();
 for (let i = 0; i < branches.length; i++) {
  const branch = branches[i]; direction.subVectors(branch.end, branch.start);
  rotation.setFromUnitVectors(up, direction.clone().normalize());
  matrix.compose(branch.start.clone().add(branch.end).multiplyScalar(.5), rotation, new THREE.Vector3(branch.radius, direction.length(), branch.radius));
  branchMesh.setMatrixAt(i, matrix);
 }
 root.add(branchMesh);
 const leafGeometry = keep(new THREE.PlaneGeometry(.095, .19, 1, 2));
 const leafPositions = leafGeometry.attributes.position;
 for (let i = 0; i < leafPositions.count; i++) leafPositions.setX(i, leafPositions.getX(i) * (1 - Math.abs(leafPositions.getY(i)) / .12));
 leafGeometry.computeVertexNormals();
 const leafMaterial = keep(new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { time: { value: 0 }, night: { value: 0 } },
  vertexShader: `uniform float time;varying float light;${treeWind}void main(){vec3 p=position;vec3 base=instanceMatrix[3].xyz;float flutter=sin(time*4.+base.x*.8+base.z*.6)*sin(time*2.3+base.y*.7);p.x+=flutter*.016*(p.y+.1);p.z+=flutter*.009;light=fract(sin(dot(base,vec3(12.3,45.1,23.7)))*43758.5);vec4 leaf=instanceMatrix*vec4(p,1.);leaf.xyz=treeBend(leaf.xyz,time);gl_Position=projectionMatrix*modelViewMatrix*leaf;}`,
  fragmentShader: `uniform float night;varying float light;void main(){vec3 c=mix(vec3(.006,.011,.009),vec3(.021,.027,.018),light);gl_FragColor=vec4(c*(1.-night*.72),1.);}`,
 }));
 const leaves = new THREE.InstancedMesh(leafGeometry, leafMaterial, mobile ? 11000 : 23000);
 const point = new THREE.Vector3(), size = new THREE.Vector3(), euler = new THREE.Euler();
 for (let i = 0; i < leaves.count; i++) {
  const crown = crowns[i % crowns.length], phi = random(seed++) * Math.PI * 2, y = random(seed++) * 2 - 1, radius = Math.cbrt(random(seed++)) * crown.size, span = Math.sqrt(1 - y * y);
  point.copy(crown.center).add(new THREE.Vector3(Math.cos(phi) * span * radius, y * radius * .7, Math.sin(phi) * span * radius));
  rotation.setFromEuler(euler.set(random(seed++) * Math.PI, random(seed++) * Math.PI * 2, random(seed++) * Math.PI));
  size.setScalar(.65 + random(seed++) * .85); matrix.compose(point, rotation, size); leaves.setMatrixAt(i, matrix);
 }
 root.add(leaves);
 return { root, update(time, night) { windTime.value=time;leafMaterial.uniforms.time.value = time; leafMaterial.uniforms.night.value = night; bark.color.setScalar(.012 - night * .006); } };
}

export function createForeground({ keep, loader, isAlive, bladeGeometry, grassMaterial, mobile }) {
 const group = new THREE.Group();
 // Mahindra: 4.662 m long, 1.917 m wide, 1.857 m high excluding rails/antenna.
 // Calibrate the SUV only; preserve the figure's established size/placement.
 const vehicleHeight=1.857;
 const vehiclePlaneHeight=vehicleHeight/((881-52)/906);
 const vehiclePlaneWidth=vehiclePlaneHeight*1735/906;
 const vehicleFoot=(906-881)/906;
 // Share the landscape's exposure and film response; the photographs must not
 // bypass the scene's sunset lighting as independently exposed image overlays.
 const duskResponse = shader => {
  shader.vertexShader = 'varying vec2 lifeUv;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlifeUv=uv;');
  shader.fragmentShader = 'varying vec2 lifeUv;\n' + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
   float luminance=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   diffuseColor.rgb=mix(vec3(luminance),diffuseColor.rgb,.82);
   diffuseColor.rgb/=1.+diffuseColor.rgb*2.4;
   float groundBlend=smoothstep(.025,.18,lifeUv.y);
   diffuseColor.rgb*=mix(.28,1.,groundBlend);
   diffuseColor.a*=smoothstep(.02,.13,lifeUv.y);
  `);
 };
 const personMaterial = keep(new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .06, depthWrite: true, color: '#777d88', toneMapped: true }));
 const personUniforms = { time: { value: 0 },rim: { value: 0 } };
 // A soft neck joint and chest motion; shoes remain fixed to the ground.
 personMaterial.onBeforeCompile = shader => {
  duskResponse(shader);
  shader.uniforms.lifeTime = personUniforms.time;
  shader.uniforms.personRim=personUniforms.rim;
  shader.fragmentShader='uniform float personRim;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`
   // The photograph is mirrored: its +U edge faces left in the scene.
   // Sample only inside the existing silhouette, never add an outer halo.
   #ifdef USE_MAP
    float neighbour=texture2D(map,vMapUv+vec2(2.2/850.,.5/1850.)).a;
    float innerEdge=max(0.,diffuseColor.a-neighbour);
    float headShoulders=smoothstep(.64,.75,lifeUv.y);
    diffuseColor.rgb+=vec3(1.,.57,.32)*innerEdge*headShoulders*personRim;
   #endif
   #include <alphamap_fragment>
  `);
  shader.vertexShader = 'uniform float lifeTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
   float head=smoothstep(.80,.855,uv.y);
   float gaze=sin(lifeTime*.29)*.16+sin(lifeTime*.13+.8)*.07;
   vec3 neck=vec3(.015,.64,0.);
   vec3 p=transformed-neck;
   vec3 turned=vec3(cos(gaze)*p.x+sin(gaze)*p.z,p.y,-sin(gaze)*p.x+cos(gaze)*p.z);
   transformed=mix(transformed,turned+neck,head);
   transformed.x+=sin(lifeTime*.48)*.003*smoothstep(.15,.7,uv.y);
   transformed.y+=sin(lifeTime*1.15)*.0025*smoothstep(.25,.75,uv.y);
  `);
 };
 const person = new THREE.Mesh(keep(new THREE.PlaneGeometry(.897,1.94,20,64)), personMaterial);
 person.name = 'Atharva — 1.82m'; person.visible = false; group.add(person);
 const vehicleMaterial = keep(new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .06, depthWrite: true, color: '#858a98', toneMapped: true }));
 const numberPlate = keep(createIndianNumberPlate());
 const rearShade={value:.16};
 const castShadow={
  silhouette:{value:null},frame:{value:new THREE.Vector4()},sun:{value:new THREE.Vector2()},
  viewport:{value:new THREE.Vector2(1,1)},strength:{value:0},
 };
 vehicleMaterial.onBeforeCompile = shader=>{
  duskResponse(shader);
  shader.uniforms.indianPlate={value:numberPlate};
  shader.fragmentShader='uniform sampler2D indianPlate;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   // UVs trace the photographed rear recess. Mirror the lettering back because
   // the complete vehicle is reflected horizontally in the composition.
   vec2 plateDelta=vMapUv-vec2(391./1735.,1.-488./906.);
   float plateV=plateDelta.y/(55./906.);
   float plateU=(plateDelta.x-plateV*(1./1735.))/(207./1735.);
   float inPlate=step(0.,plateU)*step(plateU,1.)*step(0.,plateV)*step(plateV,1.);
   vec3 plateInk=pow(texture2D(indianPlate,vec2(1.-plateU,plateV)).rgb,vec3(2.2));
   // The rear faces away from the sunset: keep the plate reflective in style,
   // but subdued under the same dusk grade as the surrounding bodywork.
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*plateInk*.16,inPlate);
  `);
  Object.assign(shader.uniforms,{rearShade,castSilhouette:castShadow.silhouette,castFrame:castShadow.frame,castSun:castShadow.sun,castViewport:castShadow.viewport,castStrength:castShadow.strength});
  shader.fragmentShader=`uniform sampler2D castSilhouette;uniform vec4 castFrame;uniform vec2 castSun,castViewport;uniform float castStrength,rearShade;\n`+shader.fragmentShader.replace('#include <alphamap_fragment>',`
   // Soft projection away from the visible low sun. This is photographic
   // compositing on an alpha cutout, not a volumetric vehicle shadow map.
   vec2 receiver=gl_FragCoord.xy/castViewport;
   vec2 caster=castSun+(receiver-castSun)/1.32;
   vec2 shadowUv=(caster-castFrame.xy)/max(castFrame.zw,vec2(.0001));
   float inside=step(0.,shadowUv.x)*step(shadowUv.x,1.)*step(0.,shadowUv.y)*step(shadowUv.y,1.);
   shadowUv.x=1.-shadowUv.x;
   vec2 feather=vec2(.035,.012);
   float shade=texture2D(castSilhouette,shadowUv).a*.36;
   shade+=(texture2D(castSilhouette,shadowUv+vec2(feather.x,0.)).a+texture2D(castSilhouette,shadowUv-vec2(feather.x,0.)).a)*.16;
   shade+=(texture2D(castSilhouette,shadowUv+vec2(0.,feather.y)).a+texture2D(castSilhouette,shadowUv-vec2(0.,feather.y)).a)*.16;
   diffuseColor.rgb*=1.-shade*inside*castStrength;
   // Original photo rear is at low U (screen-right after mirroring).
   // Shade the panel softly, retaining the upper rim and lower contact blend.
   float rearPanel=1.-smoothstep(.39,.58,lifeUv.x);
   float panelHeight=smoothstep(.04,.16,lifeUv.y)*(1.-smoothstep(.76,.94,lifeUv.y));
   diffuseColor.rgb*=1.-rearPanel*panelHeight*rearShade;
   #include <alphamap_fragment>
  `);
 };
 const vehicle = new THREE.Mesh(keep(new THREE.PlaneGeometry(vehiclePlaneWidth,vehiclePlaneHeight)), vehicleMaterial);
 vehicle.name = 'Scorpio N — 1.86m'; vehicle.visible = false; group.add(vehicle);
 const load = (url, material, object, key) => loader.load(url, texture => {
  if (!isAlive()) { texture.dispose(); return; }
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4; keep(texture);
  material.map = texture; material.needsUpdate = true; object.visible = true; group.userData[key] = true;
 });
 load('/images/life/atharva-sunset-pose.png', personMaterial, person, 'personReady');
 load('/images/life/scorpio-n-sunset.png', vehicleMaterial, vehicle, 'vehicleReady');
 const shadowMaterial = keep(new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 coord;void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 coord;void main(){float r=length(coord);float falloff=1.-smoothstep(.08,1.,r);float contact=1.-smoothstep(.03,.45,r);gl_FragColor=vec4(.001,.003,.004,falloff*.19+contact*.08);}',
 }));
 const shadowGeometry = keep(new THREE.PlaneGeometry(1, 1));
 const vehicleShadow = new THREE.Mesh(shadowGeometry, shadowMaterial), personShadow = new THREE.Mesh(shadowGeometry, shadowMaterial),frontWheelShadow=new THREE.Mesh(shadowGeometry,shadowMaterial);
 vehicleShadow.rotation.x = personShadow.rotation.x = frontWheelShadow.rotation.x = -Math.PI / 2; group.add(vehicleShadow, personShadow,frontWheelShadow);
 const contactStrength={value:.18};
 const contactMaterial=keep(new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{strength:contactStrength},
  vertexShader:shadowMaterial.vertexShader,
  fragmentShader:'uniform float strength;varying vec2 coord;void main(){float r2=dot(coord,coord);float core=exp(-r2*7.);float feather=exp(-r2*2.8)*(1.-smoothstep(.45,1.,sqrt(r2)));gl_FragColor=vec4(.001,.002,.003,(core*.65+feather*.35)*strength);}',
 }));
 const contactPatch=(u,v,width,length)=>{
  const mesh=new THREE.Mesh(shadowGeometry,contactMaterial);mesh.rotation.x=-Math.PI/2;group.add(mesh);
  return {mesh,u,v,width,length};
 };
 const tyreContacts=[contactPatch(.875,.15,.34,.52),contactPatch(.59,.027,.40,.58),contactPatch(.235,.052,.28,.46),contactPatch(.755,.17,.25,.40)];
 const footContacts=[contactPatch(.43,.026,.18,.34),contactPatch(.58,.024,.18,.34)];
 // These are real grass blades in front of the contact points, not a straight
 // image crop: the moving tips break up the shoes and tyre edges naturally.
 const coverMatrix = new THREE.Matrix4(), coverRotation = new THREE.Quaternion(), coverPosition = new THREE.Vector3(), coverScale = new THREE.Vector3();
 const makeCover = (count, width, seed, {depth=.58,offsetZ=.12,height=1}={}) => {
  const patch = new THREE.InstancedMesh(bladeGeometry, grassMaterial, count);
  for(let i=0;i<count;i++) {
   const x=(random(i+seed)-.5)*width,z=offsetZ+random(i+seed+71)*depth;
   coverPosition.set(x,0,z);
   coverRotation.setFromAxisAngle(new THREE.Vector3(0,1,0),random(i+seed+151)*Math.PI);
   coverScale.set(.65+random(i+seed+251)*.7,(.46+random(i+seed+351)*.5)*height,1);
   coverMatrix.compose(coverPosition,coverRotation,coverScale);patch.setMatrixAt(i,coverMatrix);
  }
  group.add(patch);return patch;
 };
 const personCover=makeCover(mobile?450:750,.76,6101),vehicleCover=makeCover(mobile?1500:2600,3.36,8101);
 const smallTuft={depth:.07,offsetZ:0,height:.4};
 const tyreTufts=[
  {patch:makeCover(mobile?65:100,.42,9101,smallTuft),u:.875,v:.145},
  {patch:makeCover(mobile?85:130,.52,9401,smallTuft),u:.59,v:.027},
  {patch:makeCover(mobile?55:85,.82,9701,{...smallTuft,height:.32}),u:.73,v:.155},
 ];
 const layout = (width, ground, height=window.innerHeight) => {
  const phone=isLifePhone(width,height),halfView=Math.tan(47*Math.PI/360)*(width/height);
  const cameraZ=phone?9:6,carDepth=phone?-.4:0;
  const depthRatio=(cameraZ-carDepth)/6;
  const size=phone?Math.min(.82,halfView*depthRatio/(Math.tan(47*Math.PI/360)*1.15)):1;
  const personSize=size*.98;
  vehicle.scale.set(-size,size,size);person.scale.set(-personSize,personSize,personSize);
  vehicle.position.set((phone?.41:.56)*halfView*(cameraZ-carDepth),ground(carDepth)+(.5-vehicleFoot)*vehiclePlaneHeight*size,carDepth);
  // Keep the established depth/size and move only X. The extra 0.30 m
  // creates roughly a 1–2 ft visible gap, accounting for the existing spacing.
  const personZ=phone?cameraZ-5.5*depthRatio:.5;
  const previousFrontWheelX=vehicle.position.x-1.28*size;
  person.position.set(previousFrontWheelX*(cameraZ-personZ)/(cameraZ-carDepth)-.78*size,ground(personZ)+.955*size,personZ);
  // Reduce around the photographed shoe contact, preserving the ground anchor.
  person.position.y-=(.5-42/1850)*1.94*(size-personSize);
  // Scale the desktop nudge with the smaller phone composition. Applying
  // the full 22 CSS px on a phone was closing the gap disproportionately.
  const nudgePixels=phone?22*(size*height/(cameraZ-personZ))/(844/5.5):22;
  person.position.x+=nudgePixels*2*Math.tan(47*Math.PI/360)*(cameraZ-personZ)/height;
  // Project only the vehicle's tyre shadow to match its resized photograph.
  const tyreX=vehicle.position.x-(.875-.5)*vehiclePlaneWidth*size;
  const tyreY=vehicle.position.y+(.16-.5)*vehiclePlaneHeight*size;
  const ray=(1.25-ground(carDepth))/(1.25-tyreY);
  const contactZ=cameraZ+(carDepth-cameraZ)*ray;
  vehicleShadow.position.set(vehicle.position.x,ground(carDepth)+.008,carDepth);vehicleShadow.scale.set(3.15*size,1.6*size,1);
  personShadow.position.set(person.position.x,ground(personZ)+.012,personZ);personShadow.scale.set(.55*personSize,.95*personSize,1);
  vehicleCover.position.set(vehicle.position.x,ground(carDepth)+.008,carDepth);vehicleCover.scale.setScalar(size);
  personCover.position.set(person.position.x,ground(personZ)+.005,personZ);personCover.scale.setScalar(personSize);
  frontWheelShadow.visible=false;
  frontWheelShadow.position.set(tyreX*ray,ground(contactZ)+.015,contactZ);frontWheelShadow.scale.set(.48*size/.72,.65*size/.72,1);
  // Put each photographed contact onto the SAME hill surface via its camera
  // ray. This preserves the cutouts' perspective without moving the subjects.
  const groundContacts=(contacts,object,planeWidth,planeHeight,contactScale=size)=>{
   for(const contact of contacts){
    const x=object.position.x+(.5-contact.u)*planeWidth*contactScale;
    const y=object.position.y+(contact.v-.5)*planeHeight*contactScale;
    let z=object.position.z,projection=1;
    for(let i=0;i<3;i++){
     projection=(1.25-ground(z))/(1.25-y);
     z=cameraZ+(object.position.z-cameraZ)*projection;
    }
    contact.mesh.position.set(x*projection,ground(z)+.01,z);
    contact.mesh.scale.set(contact.width*contactScale*projection,contact.length*contactScale*projection,1);
   }
  };
  groundContacts(tyreContacts,vehicle,vehiclePlaneWidth,vehiclePlaneHeight);
  groundContacts(footContacts,person,.897,1.94,personSize);
  // Sparse, short tufts sit just ahead of the photographed contact edges.
  // Match the photo's ground perspective without moving either subject.
  for(const {patch,u,v} of tyreTufts){
   const z=carDepth+.045*size,projection=(cameraZ-z)/(cameraZ-carDepth);
   const x=vehicle.position.x+(.5-u)*vehiclePlaneWidth*size;
   const y=vehicle.position.y+(v-.5)*vehiclePlaneHeight*size;
   patch.position.set(x*projection,1.25+(y-1.25)*projection,z);patch.scale.setScalar(size);
  }
 };
 const shadowLower=new THREE.Vector3(),shadowUpper=new THREE.Vector3(),sunScreen=new THREE.Vector3();
 return { group, person, vehicle, layout, update(time, night, camera, sunPosition, canvas) {
  personUniforms.time.value = time;
  personUniforms.rim.value=.0075*(1-night)*(1-night);
  contactStrength.value=.18*(1-night*.45);
  const ambient = 1 - night * .58;
  personMaterial.color.setRGB(.58 * ambient, .57 * ambient, .61 * ambient);
  vehicleMaterial.color.setRGB(.46 * ambient, .45 * ambient, .47 * ambient);
  rearShade.value=.16*(1-night*.75);
  if(camera&&personMaterial.map&&canvas){
   camera.updateMatrixWorld();person.updateWorldMatrix(true,false);
   shadowLower.set(-.897/2,-1.94/2,0).applyMatrix4(person.matrixWorld).project(camera);
   shadowUpper.set(.897/2,1.94/2,0).applyMatrix4(person.matrixWorld).project(camera);
   const x=Math.min(shadowLower.x,shadowUpper.x),y=Math.min(shadowLower.y,shadowUpper.y);
   castShadow.frame.value.set((x+1)*.5,(y+1)*.5,Math.abs(shadowUpper.x-shadowLower.x)*.5,Math.abs(shadowUpper.y-shadowLower.y)*.5);
   sunScreen.copy(sunPosition).add(camera.position).project(camera);
   castShadow.sun.value.set((sunScreen.x+1)*.5,(sunScreen.y+1)*.5);
   castShadow.viewport.value.set(canvas.width,canvas.height);
   castShadow.silhouette.value=personMaterial.map;
   castShadow.strength.value=.13*(1-night)*(1-night);
  }
 } };
}

import * as THREE from 'three';

export function createSunsetLighting(scene, keep, phone=false) {
 const direction = { value: new THREE.Vector3(.1, .06, -1).normalize() };
 const night = { value: 0 };
 const sun = new THREE.DirectionalLight('#ffbe87', 2.2);
 const fill = new THREE.HemisphereLight('#a9b4c6', '#261a17', .85);
 scene.add(sun, fill);

 const material = parameters => {
  const result = keep(new THREE.MeshLambertMaterial({ ...parameters, side: THREE.DoubleSide }));
  result.onBeforeCompile = shader => {
   shader.uniforms.sunsetDirection = direction;
   shader.uniforms.sunsetNight = night;
   shader.vertexShader = 'varying vec3 sunsetPoint;\n' + shader.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
    vec4 sunsetWorld=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     sunsetWorld=instanceMatrix*sunsetWorld;
    #endif
    sunsetPoint=(modelMatrix*sunsetWorld).xyz;
   `);
   shader.fragmentShader = 'uniform vec3 sunsetDirection;uniform float sunsetNight;varying vec3 sunsetPoint;float landHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    vec2 field=sunsetPoint.xz*.045;
    float parcel=landHash(floor(field));
    float grain=landHash(floor(sunsetPoint.xz*.23));
    float terrace=.5+.5*sin(sunsetPoint.x*.026+sin(sunsetPoint.z*.019)*3.);
    diffuseColor.rgb*=.79+parcel*.12+grain*.04+terrace*.13;
   `).replace('#include <fog_fragment>', `#include <fog_fragment>
    vec3 sight=normalize(sunsetPoint-cameraPosition);
    float towardSun=pow(max(0.,dot(sight,sunsetDirection)),12.);
    float opticalDepth=1.-exp(-length(sunsetPoint-cameraPosition)*.00048);
    float lowHaze=exp(-max(0.,sunsetPoint.y+40.)*.003);
    float daylight=(1.-sunsetNight)*(1.-sunsetNight);
    vec3 scattered=mix(vec3(.27,.17,.145),vec3(.62,.32,.19),towardSun);
    float aerial=opticalDepth*lowHaze*(.18+towardSun*.32)*daylight;
    gl_FragColor.rgb=mix(gl_FragColor.rgb,scattered,aerial);
    float sunward=sunsetPoint.x+sunsetPoint.z*sunsetDirection.x;
    float spread=160.+length(sunsetPoint-cameraPosition)*.20;
    float wash=exp(-pow(sunward/spread,2.))*opticalDepth*daylight;
    float lowLand=1.-smoothstep(-35.,15.,sunsetPoint.y);
    gl_FragColor.rgb+=vec3(.125,.049,.012)*wash*lowLand;
   `);
   if(phone){
    shader.fragmentShader=shader.fragmentShader.replace('gl_FragColor.rgb+=vec3(.125,.049,.012)*wash*lowLand;',`
     gl_FragColor.rgb+=vec3(.125,.049,.012)*wash*lowLand;
     float distantAir=opticalDepth*daylight*.07;
     gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.37,.21,.22),distantAir);
     gl_FragColor.rgb+=vec3(.018,.007,.004)*wash*lowLand;
    `);
   }
  };
  return result;
 };

 return {
  material,
  update(sunPosition, amount) {
   direction.value.copy(sunPosition).normalize();
   night.value = amount;
   sun.position.copy(direction.value).multiplyScalar(1000);
   sun.intensity = 2.2 * (1 - amount) ** 2;
   fill.intensity = .85 - amount * .62;
  },
 };
}

import * as THREE from 'three';
import { windField } from './windField';

export function createWindGrassMaterial(keep) {
 return keep(new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { time: { value: 0 }, night: { value: 0 } },
  vertexShader: `
   uniform float time;
   varying float height;
   varying float variety;
   ${windField}
   void main(){
    vec3 p=position;
    height=p.y/.42;
    vec3 base=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
    variety=fract(sin(dot(base.xz,vec2(12.3,78.1)))*43758.5);
    p.x*=pow(1.-height,.7);
    p.z-=height*height*(.06+variety*.08);
    p.x+=sin(base.x*2.3+base.z)*.035*height*height;
    // A travelling wind field bends every orientation in the same direction.
    // Roots stay planted while a slower envelope sends gusts across the hill.
    float gust=windGust(base.xz,time);
    float flutter=sin(time*3.1+base.x*2.3+base.z*.7)*.018*variety;
    float angle=(.16+gust*.48+flutter)*height*height;
    vec4 blade=instanceMatrix*vec4(p,1.);
    float rise=blade.y-instanceMatrix[3].y;
    blade.x+=sin(angle)*rise*.86;
    blade.z+=sin(angle)*rise*.51;
    blade.y=instanceMatrix[3].y+cos(angle)*rise;
    gl_Position=projectionMatrix*modelViewMatrix*blade;
   }
  `,
  fragmentShader: `
   precision highp float;
   uniform float night;
   varying float height;
   varying float variety;
   void main(){
    vec3 tip=mix(vec3(.004,.007,.004),vec3(.015,.012,.006),variety);
    vec3 color=mix(vec3(.0008,.0013,.0011),tip,height*height);
    float rim=pow(height,5.)*(.003+.004*variety)*(1.-night);
    color+=vec3(.9,.4,.16)*rim;
    color*=1.-night*.65;
    gl_FragColor=vec4(color,1.);
   }
  `,
 }));
}

// Smooth travelling turbulence shared by the grass and tree shaders.
export const windField = `
 float windHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float windNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(windHash(i),windHash(i+vec2(1.,0.)),u.x),mix(windHash(i+vec2(0.,1.)),windHash(i+vec2(1.,1.)),u.x),u.y);
 }
 float windGust(vec2 p,float t){
  vec2 flow=p*.14-vec2(t*.20,t*.16);
  return windNoise(flow)*.72+windNoise(flow*2.1+vec2(t*.035,-t*.02))*.28;
 }
`;

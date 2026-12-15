// Keep a touch phone in its mobile composition when rotated to landscape.
export const isLifePhone=(width=innerWidth,height=innerHeight)=>width<700||
 (width<=1000&&height<=500&&matchMedia('(pointer:coarse)').matches);

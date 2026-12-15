// Unequal summits and narrow saddles, interpolated without straight segments
// or broad Gaussian plateaus. Coordinates are angular, so framing is stable.
const crest = [
 [-2,.012],[-1,.018],[-.85,.028],[-.75,.034],[-.68,.026],
 [-.59,.040],[-.51,.035],[-.44,.043],[-.36,.028],[-.30,.031],
 [-.24,.019],[-.13,.008],[0,.003],[.10,.011],[.18,.020],
 [.25,.033],[.32,.041],[.39,.037],[.47,.027],[.55,.031],
 [.63,.024],[.76,.034],[.88,.027],[1.05,.017],[2,.012],
];

export function mountainProfile(u, layer) {
 const shifts=[0,-.105,.085,-.20,.19,-.045];
 const sample=u+shifts[layer];
 let i=0;
 while(i<crest.length-2&&sample>crest[i+1][0])i++;
 const p0=crest[Math.max(0,i-1)],p1=crest[i],p2=crest[i+1],p3=crest[Math.min(crest.length-1,i+2)];
 const t=Math.max(0,Math.min(1,(sample-p1[0])/(p2[0]-p1[0]))),span=p2[0]-p1[0];
 const m1=(p2[1]-p0[1])/(p2[0]-p0[0])*span;
 const m2=(p3[1]-p1[1])/(p3[0]-p1[0])*span;
 const h=(2*t*t*t-3*t*t+1)*p1[1]+(t*t*t-2*t*t+t)*m1+(-2*t*t*t+3*t*t)*p2[1]+(t*t*t-t*t)*m2;
 const crags=(Math.sin(sample*137+layer*2.1)*.00065+Math.sin(sample*281+layer)*.0003);
 return Math.max(.001,(h*1.22+crags)*Math.pow(.78,layer));
}

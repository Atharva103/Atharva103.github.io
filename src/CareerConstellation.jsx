import { useEffect, useRef, useState } from 'react';

// A faint companion route uses the real milestone positions and existing scroll progress.
export default function CareerConstellation({ timelineRef }) {
 const [geometry,setGeometry]=useState({path:'',stars:[],width:1,height:1});
 const frame=useRef(0);
 useEffect(()=>{
  const timeline=timelineRef.current;if(!timeline)return;
  const measure=()=>{
   frame.current=0;
   const origin=timeline.getBoundingClientRect();
   const points=[...timeline.querySelectorAll('.timeline-marker')].map(marker=>{
    const rect=marker.getBoundingClientRect();
    return {x:rect.left+rect.width/2-origin.left,y:rect.top+rect.height/2-origin.top};
   });
   const stars=[],route=[];
   points.forEach((point,index)=>{
    if(index){const previous=points[index-1];const star={x:point.x+19+(index%2)*6,y:(previous.y+point.y)/2};stars.push(star);route.push(star);}
    route.push(point);
   });
   const path=route.map((point,index)=>`${index?'L':'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
   setGeometry(previous=>previous.path===path&&previous.width===origin.width&&previous.height===origin.height?previous:{path,stars,width:origin.width,height:origin.height});
  };
  const schedule=()=>{if(!frame.current)frame.current=requestAnimationFrame(measure);};
  const observer=new ResizeObserver(schedule);observer.observe(timeline);
  timeline.querySelectorAll('.timeline-item').forEach(item=>observer.observe(item));
  schedule();
  return()=>{cancelAnimationFrame(frame.current);frame.current=0;observer.disconnect();};
 },[timelineRef]);
 return <svg className="career-constellation" viewBox={`0 0 ${geometry.width} ${geometry.height}`} preserveAspectRatio="none" aria-hidden="true">
  <path className="career-route-base" d={geometry.path}/>
  <path className="career-route-progress" d={geometry.path} pathLength="1"/>
  {geometry.stars.map((star,index)=><circle className="career-route-star" key={index} cx={star.x} cy={star.y} r="1.5" style={{'--beacon-delay':`${index*-.8}s`}}/>)}
 </svg>;
}

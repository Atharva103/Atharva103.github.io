import { useEffect, useRef } from 'react';

export default function FilmChapter({ index, title, label, target }) {
  const ref=useRef(null);
  useEffect(()=>{
    const node=ref.current,motion=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,visible=false;
    const draw=()=>{frame=0;if(motion.matches)return;const r=node.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height)));
      const viewport=node.querySelector('.film-stage')?.getBoundingClientRect().height||document.documentElement.clientHeight;
      const enter=Math.max(0,Math.min(1,(viewport-r.top)/(viewport*.7))),exit=Math.max(0,Math.min(1,(p-.5)/.33));
      node.style.setProperty('--film-opacity',String(Math.min(1,enter*1.4)*(1-exit)));
      node.style.setProperty('--film-scale',String(.84+enter*.16+exit*.19));
      node.style.setProperty('--film-y',`${(1-enter)*35-exit*40}px`);
      node.style.setProperty('--film-progress',String(p));node.dataset.progress=p.toFixed(3);
    };
    const update=()=>{if(visible&&!frame)frame=requestAnimationFrame(draw);};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){window.addEventListener('scroll',update,{passive:true});draw();}else window.removeEventListener('scroll',update);});observer.observe(node);
    window.addEventListener('resize',update);motion.addEventListener('change',update);
    return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);motion.removeEventListener('change',update);};
  },[]);
  return <div className="film-chapter" ref={ref} aria-label={`${label} cinematic introduction`}>
    <div className="film-stage">
      <div className="film-composition"><span className="film-label">{String(index).padStart(2,'0')} / {label}</span><p className="film-title">{title}</p><span className="film-hairline" aria-hidden="true"/></div>
      <div className="film-footer"><span>Scroll to travel <i aria-hidden="true"><b/></i></span><a href={`#${target}`}>Skip this scene <span aria-hidden="true">↓</span></a></div>
    </div>
  </div>;
}

import { useEffect, useMemo, useRef, useState } from 'react';
import SkillIcon from './SkillIcon';
import { createMobileFrameGate, isMobileMotion } from './mobileMotion';
import { createNetwork, overview, mobileOverview, desktopPositions, mobilePositions } from './skill-network';
import './skill-constellation.css';

const normalise = value => value.toLowerCase().replace(/[^a-z0-9#+]/g, '');
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const colorFor = name => ['AI/ML','Python','LLMs','RAG','MCP'].includes(name) ? 'coral' : ['Cloud','AWS','System Design'].includes(name) ? 'blue' : 'soft';
const smallFormations = {
  1:[[.5,.45,.3]],
  2:[[.28,.31,.2],[.72,.69,-.2]],
  3:[[.24,.29,.2],[.75,.4,-.15],[.45,.73,.3]],
  4:[[.25,.28,.2],[.72,.22,-.2],[.76,.7,.25],[.24,.75,-.25]],
  5:[[.5,.17,.3],[.82,.4,-.15],[.7,.78,.15],[.26,.77,-.2],[.17,.4,.2]],
  6:[[.25,.2,.15],[.7,.16,-.2],[.85,.48,.2],[.73,.78,-.15],[.28,.8,.2],[.14,.48,-.1]],
  7:[[.5,.45,.3],[.24,.19,-.1],[.72,.17,.1],[.85,.47,-.2],[.72,.78,.1],[.25,.8,-.2],[.13,.49,.1]],
};

function NetworkMap({ nodes, links, active, selected, isOverview, mobile, compact, paused, onPreview, onSelect }) {
  const map = useRef(null), canvas = useRef(null), elements = useRef(new Map());
  const activeRef = useRef(active);
  activeRef.current = active;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const positions = useMemo(() => nodes.map((node,index) => {
    if (isOverview) {
      const order = mobile ? mobileOverview : overview;
      const found = order.indexOf(node.name);
      if (found >= 0) return (mobile ? mobilePositions : desktopPositions)[found];
    }
    if(smallFormations[nodes.length])return smallFormations[nodes.length][index];
    const columns = mobile ? Math.min(nodes.length,compact?2:3) : nodes.length <= 7 ? 3 : 4;
    const rows = Math.ceil(nodes.length / columns);
    const row = Math.floor(index / columns), col = index % columns;
    const slots = Math.min(columns, nodes.length - row * columns);
    return [(col + 1) / (slots + 1) + (row % 2 ? .025 : -.025) + Math.sin(index*2.7)*.015,
      .17 + row / Math.max(1, rows - 1) * .64 + Math.cos(index*1.9)*.015, Math.sin(index * 2.4) * .45];
  }),[nodes,isOverview,mobile,compact]);
  const height = mobile ? Math.max(440, Math.ceil(nodes.length / (compact?2:3)) * 95 + 80) : 510;
  const neighbours = useMemo(() => new Set(links.flatMap(([a,b]) => a === active ? [b] : b === active ? [a] : [])),[links,active]);
  useEffect(() => {
    const surface = canvas.current, region = map.current;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = matchMedia('(pointer: coarse)');
    const mobileMotion=isMobileMotion(),allowFrame=createMobileFrameGate(mobileMotion);
    const desktopMotion=matchMedia('(min-width:901px) and (pointer:fine)').matches;
    const allowDesktopFrame=createMobileFrameGate(desktopMotion);
    const mouse = { x:0,y:0,tx:0,ty:0,px:-1000,py:-1000 };
    let frame=0, last=0, time=0, visible=false, disposed=false, width=0, h=0, dirty=true, arrival=null;
    const edges = links.map(([a,b]) => [nodes.findIndex(n=>n.name===a),nodes.findIndex(n=>n.name===b)]).filter(([a,b])=>a>=0&&b>=0);
    const dust = Array.from({length:mobile ? 8:16},(_,i)=>({x:(Math.sin(i*37.3)*.5+.5),y:(Math.cos(i*19.8)*.5+.5),depth:.25+(i%5)*.15}));
    const measure = () => {
      width=region.clientWidth; h=region.clientHeight;
      const dpr=Math.min(devicePixelRatio||1,2);
      surface.width=Math.round(width*dpr); surface.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0); dirty=false;
    };
    const paint = now => {
      if(disposed)return;
      if(dirty)measure();
      const dt = last ? Math.min(now-last,60)/1000 : 0;
      last=now;
      if(!reduced.matches&&!pausedRef.current)time+=dt;
      const smoothing=1-Math.exp(-dt*3.5);
      mouse.x+=(mouse.tx-mouse.x)*smoothing; mouse.y+=(mouse.ty-mouse.y)*smoothing;
      ctx.clearRect(0,0,width,h);
      const projected=nodes.map((node,i)=>{
        const [u,v,depth]=positions[i];
        const z=depth*65;
        const rotationY=mouse.x*.10, rotationX=mouse.y*.065;
        const x=(u-.5)*width, y=(v-.5)*h;
        const depthZ=z-x*Math.sin(rotationY)+y*Math.sin(rotationX);
        const perspective=850/(850-depthZ);
        let px=width*.5+(x*Math.cos(rotationY)+z*Math.sin(rotationY))*perspective;
        let py=h*.5+(y*Math.cos(rotationX)-z*Math.sin(rotationX))*perspective;
        if(!reduced.matches) {
          px+=Math.sin(time*.27+i*1.7)*(mobile?1.7:3.3);
          py+=Math.cos(time*.23+i*1.3)*(mobile?2:4);
          const distance=Math.hypot(px-mouse.px,py-mouse.py);
          const gravity=Math.exp(-distance*distance/18000)*.025;
          px+=(mouse.px-px)*gravity; py+=(mouse.py-py)*gravity;
        }
        const element=elements.current.get(node.name);
        const half=(node.name==='AI/ML'?58:mobile?48:60)*perspective;
        px=clamp(px,half+6,width-half-6); py=clamp(py,48,h-80);
        if(element){
          if(mobileMotion||desktopMotion){
            element.style.left='0px';element.style.top='0px';
            element.style.transform=`translate3d(${px}px,${py}px,0) translate(-50%,-14px) scale(${perspective})`;
          }else{
            element.style.left=`${px}px`;element.style.top=`${py}px`;
            element.style.transform=`translate(-50%,-14px) scale(${perspective})`;
          }
          element.style.zIndex=String(Math.round(10+depthZ*.04));
        }
        return {x:px,y:py};
      });
      // Sparse particles respond to the pointer without following the scroll gesture.
      dust.forEach((p,i)=>{
        const x=((p.x*width+time*(1+p.depth))%width+width)%width;
        const y=((p.y*h-time*(1+p.depth))%h+h)%h;
        const distance=Math.hypot(x-mouse.px,y-mouse.py);
        ctx.fillStyle=`rgba(150,185,218,${distance<110?.48:.13+p.depth*.12})`;
        ctx.beginPath();ctx.arc(x,y,i%7===0?1:.6,0,Math.PI*2);ctx.fill();
      });
      edges.forEach(([a,b],i)=>{
        const start=projected[a], end=projected[b];
        const related=nodes[a].name===activeRef.current||nodes[b].name===activeRef.current;
        const curvature=(i%2===0?1:-1)*Math.min(26,Math.hypot(end.x-start.x,end.y-start.y)*.08);
        const cx=(start.x+end.x)*.5,cy=(start.y+end.y)*.5+curvature;
        const breathe=reduced.matches?1:.84+.16*Math.sin(time*.4+i);
        ctx.strokeStyle=related?`rgba(233,151,119,${.5*breathe})`:`rgba(125,156,189,${.14*breathe})`;
        ctx.lineWidth=related?1:.6;
        ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.quadraticCurveTo(cx,cy,end.x,end.y);ctx.stroke();
        if(!reduced.matches&&(related||i%4===0)) {
          const t=(time*(related?.16:.085)+i*.173)%1,inv=1-t;
          const x=inv*inv*start.x+2*inv*t*cx+t*t*end.x;
          const y=inv*inv*start.y+2*inv*t*cy+t*t*end.y;
          ctx.fillStyle=related?'rgba(255,187,147,.85)':'rgba(147,188,226,.5)';
          ctx.beginPath();ctx.arc(x,y,related?1.5:1,0,Math.PI*2);ctx.fill();
        }
      });
      surface.dataset.time=time.toFixed(3);
      surface.dataset.active=activeRef.current;
    };
    const tick=now=>{
      frame=0;
      if(disposed||!visible||document.hidden||reduced.matches||pausedRef.current)return;
      if(desktopMotion&&!allowDesktopFrame(now,60)){frame=requestAnimationFrame(tick);return;}
      if(mobileMotion?!allowFrame(now,60):coarse.matches&&last&&now-last<30){frame=requestAnimationFrame(tick);return;}
      paint(now);frame=requestAnimationFrame(tick);
    };
    const sync=()=>{
      if(disposed)return;
      if(reduced.matches)arrival?.cancel();
      cancelAnimationFrame(frame);frame=0;last=0;allowFrame.reset();allowDesktopFrame.reset();
      region.dataset.animate=String(visible&&!document.hidden&&!reduced.matches&&!pausedRef.current);
      if(!visible||document.hidden)return;
      dirty=true;paint(performance.now());
      if(!reduced.matches&&!pausedRef.current)frame=requestAnimationFrame(tick);
    };
    const move=event=>{
      if(event.pointerType!=='mouse'||reduced.matches||pausedRef.current)return;
      const rect=region.getBoundingClientRect();
      mouse.px=event.clientX-rect.left;mouse.py=event.clientY-rect.top;
      mouse.tx=(mouse.px/width-.5)*2;mouse.ty=(mouse.py/h-.5)*2;
    };
    const leave=()=>{mouse.tx=0;mouse.ty=0;mouse.px=-1000;mouse.py=-1000;};
    const redraw=()=>{if(visible&&(!desktopMotion||reduced.matches||pausedRef.current))paint(performance.now());};
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});
    const resize=new ResizeObserver(()=>{dirty=true;if(visible&&(reduced.matches||pausedRef.current))paint(performance.now());});
    observer.observe(region);resize.observe(region);
    region.addEventListener('pointermove',move,{passive:true});region.addEventListener('pointerleave',leave);
    region.addEventListener('skill-focus',redraw);region.addEventListener('skill-motion',sync);
    document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
    // A static first frame keeps labels usable before the observer fires.
    paint(performance.now());
    if(!reduced.matches&&region.animate)arrival=region.animate([{opacity:.25},{opacity:1}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});
    return()=>{disposed=true;arrival?.cancel();cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();region.removeEventListener('pointermove',move);region.removeEventListener('pointerleave',leave);region.removeEventListener('skill-focus',redraw);region.removeEventListener('skill-motion',sync);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);};
  },[nodes,links,positions,mobile]);
  // Repaint connections once in reduced motion when selection changes.
  useEffect(()=>{map.current.dispatchEvent(new Event('skill-focus'));},[active]);
  useEffect(()=>{map.current.dispatchEvent(new Event('skill-motion'));},[paused]);
  const navigate=event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    const current=event.target.closest('.constellation-node');if(!current)return;
    event.preventDefault();
    const origin=current.getBoundingClientRect();
    const horizontal=event.key==='ArrowLeft'||event.key==='ArrowRight';
    const direction=event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:1;
    const candidates=[...elements.current.values()].filter(node=>node!==current).map(node=>{
      const rect=node.getBoundingClientRect();
      const dx=rect.x+rect.width/2-origin.x-origin.width/2,dy=rect.y+rect.height/2-origin.y-origin.height/2;
      return {node,forward:(horizontal?dx:dy)*direction,cross:Math.abs(horizontal?dy:dx)};
    }).filter(item=>item.forward>8).sort((a,b)=>(a.forward+a.cross*1.8)-(b.forward+b.cross*1.8));
    candidates[0]?.node.focus({preventScroll:true});
  };
  return <div className="constellation-map" ref={map} style={{height}} role="group" aria-label="Interactive skill constellation" onKeyDown={navigate}>
    <canvas ref={canvas} className="skill-network-canvas" aria-hidden="true" />
    {nodes.map((node,index)=><button type="button" key={node.name} ref={element=>{if(element)elements.current.set(node.name,element);else elements.current.delete(node.name);}}
      className="constellation-node" data-tone={colorFor(node.name)} data-active={active===node.name||undefined} data-related={neighbours.has(node.name)||undefined} data-dim={active!==node.name&&!neighbours.has(node.name)||undefined}
      aria-label={`Explore ${node.name}`} aria-pressed={selected===node.name} aria-controls="skill-insight"
      style={{left:`${positions[index][0]*100}%`,top:`${positions[index][1]*100}%`,'--pulse-delay':`${index*-.47}s`}}
      onMouseEnter={()=>onPreview(node.name)} onMouseLeave={()=>onPreview(null)} onFocus={()=>onPreview(node.name)} onBlur={()=>onPreview(null)} onClick={()=>onSelect(node.name)}>
      <span className="skill-star" aria-hidden="true"><SkillIcon name={node.name} monochrome /></span><span className="constellation-node-label">{node.name}</span>
    </button>)}
  </div>;
}

export default function SkillConstellation({skills,projects,onPreview,onHighlight,onProjectSelect,onViewProjects}) {
  const network=useMemo(()=>createNetwork(skills),[skills]);
  const [category,setCategory]=useState('Technical'),[group,setGroup]=useState('All');
  const [selected,setSelected]=useState('AI/ML'),[preview,setPreview]=useState(null);
  const [mobile,setMobile]=useState(()=>matchMedia('(max-width: 650px)').matches);
  const [compact,setCompact]=useState(()=>matchMedia('(max-width: 380px)').matches);
  const paused=false;
  useEffect(()=>{const media=matchMedia('(max-width: 650px)'),small=matchMedia('(max-width: 380px)');const update=()=>{setMobile(media.matches);setCompact(small.matches);};media.addEventListener('change',update);small.addEventListener('change',update);return()=>{media.removeEventListener('change',update);small.removeEventListener('change',update);};},[]);
  const isOverview=category==='Technical'&&group==='All';
  const extraName=isOverview&&!(mobile?mobileOverview:overview).includes(selected)?selected:null;
  const shown=useMemo(()=>{
    let list;
    if(isOverview)list=(mobile?mobileOverview:overview).map(name=>network.nodes.find(n=>n.name===name)).filter(Boolean);
    else list=network.nodes.filter(node=>node.category===category&&(group==='All'||node.groups.includes(group)));
    const chosen=network.nodes.find(n=>n.name===extraName);
    if(chosen&&!list.includes(chosen)&&isOverview)list=[...list.slice(0,-1),chosen];
    return list;
  },[network,category,group,mobile,isOverview,extraName]);
  const shownLinks=useMemo(()=>{
    const names=new Set(shown.map(n=>n.name));
    const existing=network.links.filter(([a,b])=>names.has(a)&&names.has(b));
    for(const node of shown) if(!existing.some(([a,b])=>a===node.name||b===node.name)){
      const neighbour=shown.find(other=>other.name!==node.name&&other.group===node.group)||shown.find(other=>other.name!==node.name);
      if(neighbour)existing.push([node.name,neighbour.name]);
    }
    return existing;
  },[shown,network]);
  const active=network.nodes.find(node=>node.name===(preview||selected))||shown[0]||network.nodes[0];
  const firstSentence=(active.description.match(/.*?[.!?](?:\s|$)/)?.[0].trim()||active.description).split('\u2014')[0].trim();
  const shortDescription=/[.!?]$/.test(firstSentence)?firstSentence:`${firstSentence}.`;
  const related=active.related.map(name=>network.nodes.find(n=>n.name===name)).filter(Boolean);
  const relatedProjects=projects.filter(project=>project.tags.some(tag=>active.terms.some(term=>normalise(term)===normalise(tag))));
  const hasProjects=node=>node&&projects.some(project=>project.tags.some(tag=>node.terms.some(term=>normalise(term)===normalise(tag))));
  const previewSkill=name=>{setPreview(name);const node=network.nodes.find(n=>n.name===name);onPreview(hasProjects(node)?node.terms:null);};
  const selectSkill=(name,bringIntoView=false)=>{
    const node=network.nodes.find(n=>n.name===name);if(!node)return;
    setSelected(name);setPreview(null);onPreview(null);onHighlight(hasProjects(node)?node.terms:null);
    if(bringIntoView){setCategory(node.category);setGroup(node.category==='Technical'&& !overview.includes(name)?node.group:'All');}
  };
  const chooseCategory=value=>{
    setCategory(value);setGroup('All');setPreview(null);onPreview(null);
    const first=value==='Technical'?'AI/ML':network.nodes.find(n=>n.category===value)?.name;
    setSelected(first);onHighlight(null);
  };
  const chooseGroup=value=>{
    setGroup(value);setPreview(null);onPreview(null);
    setSelected(value==='All'?'AI/ML':network.nodes.find(n=>n.category==='Technical'&&n.group===value)?.name||'AI/ML');onHighlight(null);
  };
  return <div className="skill-universe">
    <div className="constellation-toolbar">
      <div className="constellation-categories" role="group" aria-label="Skill categories">{Object.keys(skills).map(name=><button type="button" key={name} aria-pressed={category===name} onClick={()=>chooseCategory(name)}>{name}</button>)}</div>
      {category==='Technical'&&<label className="constellation-group-picker"><span className="sr-only">Technical skill group</span><select aria-label="Technical skill group" value={group} onChange={event=>chooseGroup(event.target.value)}>{['All',...skills.Technical.map(g=>g.title)].map(name=><option key={name} value={name}>{name==='All'?'All disciplines':name}</option>)}</select></label>}
    </div>
    <div className="constellation-body">
      <div className="constellation-space">
        <div className="constellation-invitation"><p>{mobile?'Tap a skill to explore.':'Select a skill to see its connections.'}</p></div>
        {shown.length>0?<NetworkMap nodes={shown} links={shownLinks} active={active.name} selected={selected} isOverview={isOverview} mobile={mobile} compact={compact} paused={paused} onPreview={previewSkill} onSelect={selectSkill}/>:<div className="constellation-empty">Choose another discipline to explore its connections.</div>}
      </div>
      <aside className="skill-insight" id="skill-insight" aria-label="Skill details">
        <div className="skill-insight-title"><span className="skill-insight-icon"><SkillIcon name={active.name}/></span><h3>{active.name}</h3></div>
        <div className="skill-insight-copy" aria-live="polite" aria-atomic="true"><div key={active.name}><p>{shortDescription}</p></div></div>
        {related.length>0&&<div className="skill-relations"><h4>Connected skills</h4><div>{related.slice(0,3).map(node=><button type="button" key={node.name} onClick={()=>selectSkill(node.name,true)}>{node.name}</button>)}</div></div>}
        {relatedProjects.length>0&&<div className="skill-evidence"><h4>In practice</h4>{relatedProjects.slice(0,1).map(project=><button type="button" key={project.title} onClick={()=>onProjectSelect(project)}>{project.title}<span aria-hidden="true">&#8599;</span></button>)}<a href="#projects" onClick={()=>{onHighlight(active.terms);onViewProjects(active.terms);}}>Related projects <span aria-hidden="true">&#8595;</span></a></div>}
      </aside>
    </div>
  </div>;
}

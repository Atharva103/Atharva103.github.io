import { useEffect, useRef, useState } from 'react';
import LifeScene from './LifeScene';
import AnonymousThought from './AnonymousThought';
import useLifeMusic from './useLifeMusic';
import './life.css';

export default function LifePortfolio({pendingLaunch=false}){
 useLifeMusic(pendingLaunch);
 const main=useRef(null);
 const [thoughtOpen,setThoughtOpen]=useState(false);
 const [atEnd,setAtEnd]=useState(false),[resting,setResting]=useState(false),stay=useRef(null);

 useEffect(()=>{
  const sync=()=>{
   const height=document.querySelector('.life-scene')?.clientHeight||document.documentElement.clientHeight;
   const end=scrollY+height>=document.documentElement.scrollHeight-32;
   setAtEnd(end);
  };
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('resize',sync);
  sync();
  return()=>{
   window.removeEventListener('scroll',sync);
   window.removeEventListener('resize',sync);
  };
 },[]);

 const restore=()=>{
  setResting(false);
  requestAnimationFrame(()=>stay.current?.focus({preventScroll:true}));
 };

 useEffect(()=>{
  if(!resting)return;
  const leave=()=>setResting(false);
  const key=event=>{
   if(event.key==='Escape')restore();
   else if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))leave();
  };
  window.addEventListener('keydown',key);
  window.addEventListener('wheel',leave,{passive:true});
  window.addEventListener('touchmove',leave,{passive:true});
  return()=>{
   window.removeEventListener('keydown',key);
   window.removeEventListener('wheel',leave);
   window.removeEventListener('touchmove',leave);
  };
 },[resting]);

 useEffect(()=>{
  document.body.classList.add('life-mode');
  document.documentElement.classList.add('life-document');
  delete document.documentElement.dataset.lifeStill;
  const title=document.title;
  document.title='Atharva · Beyond the code';
  window.scrollTo({top:0,left:0,behavior:'instant'});
  return()=>{
   document.body.classList.remove('life-mode');
   document.documentElement.classList.remove('life-document');
   delete document.documentElement.dataset.lifeStill;
   document.title=title;
  };
 },[]);

 useEffect(()=>{
  if(!pendingLaunch)main.current?.focus({preventScroll:true});
 },[pendingLaunch]);

 useEffect(()=>{
  const header=main.current.closest('.life-world').querySelector('.life-header');
  const sync=()=>{
   const hidden=scrollY>48;
   header.dataset.scrolled=String(hidden);
   header.inert=hidden;
  };
  sync();
  window.addEventListener('scroll',sync,{passive:true});
  return()=>window.removeEventListener('scroll',sync);
 },[]);

 const jump=id=>{
  document.getElementById(id)?.scrollIntoView({
   behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
  });
 };

 const launch=()=>{ 
    try{sessionStorage.removeItem('atharva-universe-entered');}catch{/* Optional session preference. */}
    history.replaceState(null,'',`${location.pathname}${location.search}#home`);
    if(matchMedia('(max-width:700px)').matches){location.reload(); return;}
    window.dispatchEvent(new Event('hashchange'));
 };

 const tech=()=>{
  try{
   sessionStorage.setItem('atharva-universe-entered','1');
  }catch{/* The launch can still be skipped manually. */}
  window.scrollTo({top:0,behavior:'instant'});
  location.hash='#home';
 };

 return <div className="life-world" data-arriving={pendingLaunch||undefined} data-resting={resting||undefined} data-ending={atEnd||undefined}>
  <LifeScene />
  <div className="life-grain" aria-hidden="true"/>
  <div>
   <a className="life-skip" href="#life-about" onClick={event=>{event.preventDefault();jump('life-about');}}>Skip to my story</a>

   <header className="life-header">
    <nav aria-label="Personal navigation">
     <button onClick={()=>jump('life-about')}>ABOUT</button>
     <button onClick={()=>jump('life-moments')}>MOMENTS</button>
     <button onClick={()=>jump('life-contact')}>CONTACT</button>
    </nav>
    <button className="life-tech" aria-label="TECHNICAL PORTFOLIO" onClick={tech}>
     <span className="life-tech-label">TECHNICAL PORTFOLIO</span>
     <span className="life-tech-compact" aria-hidden="true">MY WORK</span>
     <span aria-hidden="true">↗</span>
    </button>
    <span className="life-header-note">A little beyond the code</span>
   </header>

   <main ref={main} tabIndex={-1} className="life-main" inert={resting||undefined}>
    <section className="life-hero" aria-label="Atharva at sunset">
     <div className="life-intro">
      <p className="life-hand life-greeting">Hello, I’m</p>
      <h1>Atharva</h1>
      <p className="life-hand life-tagline">A big dream.<br/>An endless curiosity.</p>
     </div>
     <button className="life-scroll" onClick={()=>jump('life-about')}>
      SCROLL TO WANDER <span aria-hidden="true">↓</span>
     </button>
    </section>

    <section id="life-about" className="life-chapter life-story">
     <div className="life-chapter-title">
      <h2>Here,<br/>for a while.</h2>
      <p className="life-hand">with <em>questions</em></p>
     </div>
     <div className="life-prose">
      <p>I’m Atharva. Much of what draws me in belongs to another time: a city buried beneath the earth, light that left a distant star long before anyone could name it.</p>
      <p>I think about the people inside those ancient cities. What they feared, what they believed would last. Empires rise and disappear; the wish to understand our place in the world feels strangely familiar.</p>
      <p>This is a little of my inner world: the questions I linger over, and the quiet wish to make something thoughtful with the time I have.</p>
     </div>
    </section>

    <section className="life-chapter life-curiosity">
     <div className="life-chapter-title">
      <h2>Across time.</h2>
      <p className="life-hand">still <em>wondering</em></p>
     </div>
     <div className="life-prose">
      <p>An ancient observatory and a machine learning to recognise the sky feel connected to me. Centuries apart, both begin with someone wondering whether we could see a little further.</p>
      <p>That is what fascinates me about technology: imagination becoming something we can use. Artificial intelligence makes the questions more intimate. What does understanding mean? What will we choose to do with what we create?</p>
      <p>Then I think about galaxies, time, infinity. I want to learn as much as I can, without losing the pleasure of encountering something I cannot yet explain.</p>
      <p className="life-hand life-aside">Some mysteries are worth staying awake for.</p>
      <p>
       <q>Look round at the courses of the stars, as if thou wert going along with them.</q>
       <br/>
       <small>— Marcus Aurelius, <cite>Meditations</cite></small>
      </p>
     </div>
    </section>

    <section id="life-moments" className="life-moments">
     <h2>Things I <em>return to.</em></h2>
     <p className="life-section-note">A few thoughts that tend to follow me beyond the page.</p>
     <article>
      <span>01 / A DISTANT BEGINNING</span>
      <div>
       <h3>Who looked up first?</h3>
       <p>I wonder about the first person who watched the stars and felt a question take shape. We have better instruments now. I suspect I would recognise the feeling.</p>
      </div>
      <strong>Wonder</strong>
     </article>
     <article>
      <span>02 / WHAT TIME LEAVES</span>
      <div>
       <h3>What survives us?</h3>
       <p>History remembers the names of rulers more easily than the lives around them. I’m drawn to those quieter traces: a letter, a tool, a story that outlived the world it came from.</p>
      </div>
      <strong>Memory</strong>
     </article>
     <article>
      <span>03 / THE UNWRITTEN PART</span>
      <div>
       <h3>What might we become?</h3>
       <p>Every invention changes what people can imagine next. I’m excited by the future, and curious about the care it will ask of us. Intelligence alone seems too small an ambition.</p>
      </div>
      <strong>Possibility</strong>
     </article>
    </section>

    <section className="life-open-sky">
     <p className="life-hand">
      The stars are old.<br/>
      The questions remain.<br/>
      <em>For now, I get to ask.</em>
     </p>
     <span>ATHARVA LOKHANDE</span>
    </section>

    <div className="life-closing">
     <div className="life-last-thought" inert={resting||undefined}>
      <p className="life-hand">So much came before us.<br/>So much is still unwritten.</p>
      <button ref={stay} type="button" onClick={()=>setResting(true)}>
       STAY A WHILE <span aria-hidden="true">✧</span>
      </button>
     </div>

     <section id="life-contact" className="life-contact">
      <h2>Leave a <em>thought.</em></h2>
      <p>
       Tell me about a forgotten story, a strange discovery, or a question you keep returning to.<br/>
       I’d like to know what makes you pause.
      </p>
      <div className="life-links">
       <a href="https://www.instagram.com/atharva__lokhande/" target="_blank" rel="noopener noreferrer">INSTAGRAM &#8599;</a>
       <button type="button" onClick={()=>setThoughtOpen(true)}>ANONYMOUS NOTE &#8599;</button>
      </div>
     </section>

     <footer className="life-footer">
      <div className="life-links life-footer-social">
       <a href="https://www.instagram.com/atharva__lokhande/" target="_blank" rel="noopener noreferrer">INSTAGRAM &#8599;</a>
       <button type="button" onClick={()=>setThoughtOpen(true)}>ANONYMOUS NOTE &#8599;</button>
      </div>
      <div>
       <button type="button" onClick={launch}>BACK TO SPACE <span aria-hidden="true">&#8599;</span></button>
      </div>
      <small>&copy; 2027 Atharva Lokhande</small>
     </footer>
    </div>
   </main>
  </div>

  {thoughtOpen&&<AnonymousThought onClose={()=>setThoughtOpen(false)}/>}
  {resting&&<button className="life-return-view" type="button" aria-label="Return to page" autoFocus onClick={restore}/>}
 </div>;
}

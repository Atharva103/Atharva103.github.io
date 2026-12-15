import { useRef } from 'react';
import LivingNebula from './LivingNebula';
import './nebula-backdrop.css';

export default function NebulaBackdrop({ className = '', journey }) {
 const imageRef=useRef(null);
 return <div className={`nebula-backdrop ${className}`} aria-hidden="true">
  <picture>
   <source media="(max-width: 640px)" srcSet="/images/space/nebula-mobile-1280.webp 1280w" sizes="100vw" />
   <img ref={imageRef} src="/images/space/nebula-2560.webp" srcSet="/images/space/nebula-2560.webp 2560w, /images/space/nebula-3840.webp 3840w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" width="3840" height="2560" alt="" decoding="async" fetchPriority="low" />
  </picture>
  <LivingNebula imageRef={imageRef} journey={journey}/>
 </div>;
}

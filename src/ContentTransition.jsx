import { useLayoutEffect, useRef } from 'react';

// Animate the measured content height, then return to normal responsive layout.
export default function ContentTransition({ changeKey, children, className = '' }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const previousHeight = useRef(null);
  const animations = useRef([]);

  useLayoutEffect(() => {
    const content = inner.current;
    const observer = new ResizeObserver(() => {
      previousHeight.current = content.getBoundingClientRect().height;
    });
    observer.observe(content);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      outer.current?.removeAttribute('data-transitioning');
    };
    const onPreference = () => { if (motion.matches) stop(); };
    motion.addEventListener('change', onPreference);
    return () => { observer.disconnect(); motion.removeEventListener('change', onPreference); stop(); };
  }, []);

  useLayoutEffect(() => {
    const wrapper = outer.current;
    const content = inner.current;
    const isRunning = animations.current.some((animation) => animation.playState === 'running');
    const from = isRunning ? wrapper.getBoundingClientRect().height : previousHeight.current;
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
    wrapper.removeAttribute('data-transitioning');
    const to = content.getBoundingClientRect().height;
    previousHeight.current = to;
    if (from === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !wrapper.animate) return;

    const isProjectFilter = wrapper.classList.contains('project-filter-transition');
    const duration = isProjectFilter ? (window.matchMedia('(max-width: 600px)').matches ? 210 : 300) : 260;
    const timing = { duration, easing: 'cubic-bezier(.22, 1, .36, 1)' };
    const fadeFrames = isProjectFilter
      ? [{ opacity: .7, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }]
      : [{ opacity: .45 }, { opacity: 1 }];
    const fade = content.animate(fadeFrames, timing);
    animations.current.push(fade);
    if (Math.abs(from - to) > 1) {
      wrapper.setAttribute('data-transitioning', '');
      const height = wrapper.animate([{ height: `${from}px` }, { height: `${to}px` }], timing);
      height.onfinish = () => wrapper.removeAttribute('data-transitioning');
      animations.current.push(height);
    }
  }, [changeKey]);

  return <div className={`content-transition ${className}`} ref={outer}><div ref={inner}>{children}</div></div>;
}

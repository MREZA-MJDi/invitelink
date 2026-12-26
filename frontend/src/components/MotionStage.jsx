import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function AtelierAmbientOrbs() {
  return <div className="nava-ambient" aria-hidden="true"><span className="nava-ambient-orb nava-ambient-orb-a"/><span className="nava-ambient-orb nava-ambient-orb-b"/><span className="nava-ambient-orb nava-ambient-orb-c"/></div>;
}

export function useAtelierMotion(scopeRef, deps = []) {
  useEffect(() => {
    const root = scopeRef?.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const cleanups = [];
    const ctx = gsap.context(() => {
      gsap.fromTo('.nava-topbar', { y: -14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .65, ease: 'power3.out', clearProps: 'all' });
      gsap.utils.toArray('.nava-template-market .group').forEach((card, index) => {
        gsap.fromTo(card, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .55, delay: Math.min(index % 4, 3) * .06, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 94%', once: true }, clearProps: 'transform,opacity,visibility' });
        const image = card.querySelector('img');
        if (image) {
          const enter = () => gsap.to(image, { scale: 1.055, duration: .5, ease: 'power2.out' });
          const leave = () => gsap.to(image, { scale: 1, duration: .6, ease: 'power2.out' });
          card.addEventListener('pointerenter', enter);
          card.addEventListener('pointerleave', leave);
          cleanups.push(() => { card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave); });
        }
      });
      gsap.utils.toArray('[data-nava-reveal]').forEach((node) => gsap.fromTo(node, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .65, ease: 'power3.out', scrollTrigger: { trigger: node, start: 'top 92%', once: true }, clearProps: 'transform,opacity,visibility' }));
      gsap.to('.nava-ambient-orb-a', { x: 28, y: -18, duration: 8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('.nava-ambient-orb-b', { x: -24, y: 24, duration: 10, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('.nava-ambient-orb-c', { scale: 1.12, duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }, root);
    return () => { cleanups.forEach((fn) => fn()); ctx.revert(); };
  }, deps);
}

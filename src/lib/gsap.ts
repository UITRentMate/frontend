import { type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export const MOTION_NORMAL_QUERY = '(prefers-reduced-motion: no-preference)';
export const EASE_OUT = 'power3.out';
export const EASE_SNAP = 'power2.out';

/**
 * Schedules a single ScrollTrigger.refresh() on the next animation frame
 * after async content or layout toggles change document height.
 */
export function scheduleScrollTriggerRefresh(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const frameId = window.requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
  return () => {
    window.cancelAnimationFrame(frameId);
  };
}

interface ScrollRevealOptions {
  selector?: string;
  y?: number;
  duration?: number;
  stagger?: number;
  start?: string;
}

/**
 * Shared one-shot scroll reveal scoped to `scopeRef`, honoring prefers-reduced-motion.
 */
export function useScrollReveal(
  scopeRef: RefObject<HTMLElement | null>,
  { selector, y = 18, duration = 0.5, stagger = 0.08, start = 'top 86%' }: ScrollRevealOptions = {},
): void {
  useGSAP(
    () => {
      const scope = scopeRef.current;
      if (!scope) return;
      const targets = selector ? gsap.utils.toArray<HTMLElement>(selector, scope) : scope;
      if (Array.isArray(targets) && targets.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        gsap.fromTo(
          targets,
          { autoAlpha: 0, y },
          {
            autoAlpha: 1,
            y: 0,
            duration,
            stagger: Array.isArray(targets) ? stagger : 0,
            ease: EASE_OUT,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: scope,
              start,
              once: true,
            },
          },
        );
      });
    },
    { scope: scopeRef },
  );
}

export { gsap, ScrollTrigger, useGSAP };

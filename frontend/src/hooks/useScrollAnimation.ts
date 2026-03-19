import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useFadeInUp<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    gsap.set(el, { opacity: 0, y: 40 });
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
      },
    });
    return () => trigger.kill();
  }, []);

  return ref;
}

export function useStaggerChildren<T extends HTMLElement = HTMLDivElement>(
  childSelector: string,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    const children = el.querySelectorAll(childSelector);
    gsap.set(children, { opacity: 0, y: 30 });

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.to(children, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
        });
      },
    });
    return () => trigger.kill();
  }, [childSelector]);

  return ref;
}

export function useCountUp(
  endValue: number,
  opts?: { duration?: number; suffix?: string },
) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) {
      if (el) el.textContent = `${endValue}${opts?.suffix || ''}`;
      return;
    }

    el.textContent = `0${opts?.suffix || ''}`;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: endValue,
          duration: opts?.duration || 1.5,
          ease: 'power1.out',
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val)}${opts?.suffix || ''}`;
          },
        });
      },
    });
    return () => trigger.kill();
  }, [endValue, opts?.duration, opts?.suffix]);

  return ref;
}

import { useEffect, useRef } from 'react';

const DEFAULT_ROOT_MARGIN = '0px 0px -4% 0px';
const DEFAULT_THRESHOLD = 0.01;

/**
 * Adds `is-revealed` to every element with `[data-reveal]` inside the returned
 * container once it enters (or has passed above) the viewport. Honors
 * `prefers-reduced-motion`, handles dynamically inserted elements, and never
 * recreates the observer due to an unstable default options object.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  options?: IntersectionObserverInit
) {
  const ref = useRef<T | null>(null);
  const rootOption = options?.root ?? null;
  const rootMargin = options?.rootMargin ?? DEFAULT_ROOT_MARGIN;
  const thresholdOption = options?.threshold ?? DEFAULT_THRESHOLD;
  const thresholdKey = Array.isArray(thresholdOption)
    ? thresholdOption.join(',')
    : String(thresholdOption);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const getTargets = () =>
      Array.from(container.querySelectorAll<HTMLElement>('[data-reveal]'));

    const revealAll = () => {
      getTargets().forEach((el) => el.classList.add('is-revealed'));
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealAll();
      return;
    }

    const threshold: number | number[] = thresholdKey.includes(',')
      ? thresholdKey.split(',').map(Number)
      : Number(thresholdKey);

    const revealIfVisibleOrPassed = (el: HTMLElement) => {
      if (el.classList.contains('is-revealed')) return true;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      if (rect.top < window.innerHeight * 1.02) {
        el.classList.add('is-revealed');
        return true;
      }
      return false;
    };

    const observed = new Set<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.classList.add('is-revealed');
            observer.unobserve(el);
            observed.delete(el);
          }
        });
      },
      {
        root: rootOption,
        rootMargin,
        threshold,
      }
    );

    const syncTargets = () => {
      getTargets().forEach((el) => {
        if (revealIfVisibleOrPassed(el)) {
          if (observed.has(el)) {
            observer.unobserve(el);
            observed.delete(el);
          }
          return;
        }
        if (!observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      });
    };

    syncTargets();

    // Fallback check on scroll in case tall elements or jump-scrolls bypass IO
    let rafId = 0;
    const handleScroll = () => {
      if (observed.size === 0 || rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        observed.forEach((el) => {
          if (revealIfVisibleOrPassed(el)) {
            observer.unobserve(el);
            observed.delete(el);
          }
        });
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    // Observe newly mounted [data-reveal] nodes (e.g. category filter tabs)
    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => syncTargets())
        : null;

    mutationObserver?.observe(container, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [rootOption, rootMargin, thresholdKey]);

  return ref;
}

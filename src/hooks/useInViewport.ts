import { useEffect, useRef, useState } from 'react';

interface UseInViewportOptions {
  rootMargin?: string;
  initialVisible?: boolean;
}

/**
 * One-shot IntersectionObserver hook that flips to `true` once the observed
 * element approaches the viewport (or immediately when IntersectionObserver
 * is unsupported).
 */
export function useInViewport<T extends HTMLElement = HTMLElement>({
  rootMargin = '300px 0px',
  initialVisible = false,
}: UseInViewportOptions = {}): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [hasEntered, setHasEntered] = useState<boolean>(
    initialVisible || typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (hasEntered) return;

    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [hasEntered, rootMargin]);

  return [ref, hasEntered];
}

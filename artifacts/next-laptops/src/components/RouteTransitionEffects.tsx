import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { NextLogo } from '@/components/NextLogo';

const transitionDuration = 520;

export function RouteTransitionEffects() {
  const [location] = useLocation();
  const previousLocation = useRef(location);
  const isBackOrForwardNavigation = useRef(false);
  const [showTransition, setShowTransition] = useState(false);

  useEffect(() => {
    let clearPopStateFlag: number | undefined;
    const markPopState = () => {
      isBackOrForwardNavigation.current = true;
      window.clearTimeout(clearPopStateFlag);
      clearPopStateFlag = window.setTimeout(() => {
        isBackOrForwardNavigation.current = false;
      }, 0);
    };

    window.addEventListener('popstate', markPopState);
    return () => {
      window.removeEventListener('popstate', markPopState);
      window.clearTimeout(clearPopStateFlag);
    };
  }, []);

  useLayoutEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;

    const preserveBrowserScroll = isBackOrForwardNavigation.current;
    isBackOrForwardNavigation.current = false;
    if (!preserveBrowserScroll) {
      window.scrollTo(0, 0);
      document.querySelectorAll<HTMLElement>('[data-route-scroll-root]').forEach((element) => {
        element.scrollTop = 0;
        element.scrollLeft = 0;
      });
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShowTransition(false);
      return;
    }

    setShowTransition(true);
    const timeout = window.setTimeout(() => setShowTransition(false), transitionDuration);
    return () => window.clearTimeout(timeout);
  }, [location]);

  if (!showTransition) return null;

  return (
    <div className="next-route-transition" aria-hidden="true">
      <NextLogo alt="" className="next-route-transition__logo h-32 w-48 sm:h-40 sm:w-60" />
    </div>
  );
}

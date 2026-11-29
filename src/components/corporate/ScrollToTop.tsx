import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from 'lenis/react';

/**
 * ScrollToTop Component
 * Ensures every navigation transition (via Navbar, Footer, Cards, Breadcrumbs,
 * or browser history) immediately resets the scroll position to the top of the page,
 * seamlessly synchronizing native browser scroll and Lenis smooth virtual scroll target.
 */
export const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  const lenis = useLenis();

  useLayoutEffect(() => {
    if (!hash) {
      const resetScroll = () => {
        if (lenis) {
          lenis.scrollTo(0, { immediate: true, force: true });
        }
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      };

      // 1. Immediate synchronous reset before paint
      resetScroll();

      // 2. Next animation frame (after DOM updates)
      const rAF = requestAnimationFrame(() => {
        resetScroll();
      });

      // 3. Macrotask fallback (after layout calculation)
      const timer = setTimeout(() => {
        resetScroll();
      }, 0);

      const delayedTimer = setTimeout(() => {
        resetScroll();
      }, 50);

      return () => {
        cancelAnimationFrame(rAF);
        clearTimeout(timer);
        clearTimeout(delayedTimer);
      };
    } else {
      if (lenis) {
        lenis.scrollTo(hash, { offset: -80 });
      } else {
        const id = hash.replace('#', '');
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  }, [pathname, search, hash, lenis]);

  return null;
};

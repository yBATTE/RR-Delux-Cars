import { useEffect } from 'react';

function useScrollReveal(pathname) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (!isIntersecting) return;
        target.classList.add('is-revealed');
        observer.unobserve(target);
      });
    }, {threshold: 0.15});
    document.querySelectorAll('[data-reveal]').forEach(element => {
      if (!element.classList.contains('is-revealed')) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [pathname]);
}

export { useScrollReveal };

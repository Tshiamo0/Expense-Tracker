import { useCallback, useEffect, useState } from 'react';

/**
 * Minimal hash router ("#/transactions"). Hash routing works on any static
 * host without server rewrites and keeps the current page across refreshes.
 */
function readRoute(validRoutes, fallback) {
  const route = window.location.hash.replace(/^#\/?/, '').split(/[?/]/)[0];
  return validRoutes.includes(route) ? route : fallback;
}

export function useHashRoute(validRoutes, fallback) {
  const [route, setRoute] = useState(() => readRoute(validRoutes, fallback));

  useEffect(() => {
    const onChange = () => {
      setRoute(readRoute(validRoutes, fallback));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, [validRoutes, fallback]);

  const navigate = useCallback((to) => {
    window.location.hash = `/${to}`;
  }, []);

  return { route, navigate };
}

import { useEffect, useState } from 'react';

// Tiny hash router: #/ (home) · #/dashboard · #/problems?topic=Stack · #/problems/two-sum · #/visualize/bst
const safeDecode = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

function parse(hash) {
  const raw = hash.replace(/^#/, '') || '/';
  const [path, search = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(search));
  if (parts[0] === 'problems' && parts[1]) return { name: 'problem', slug: safeDecode(parts[1]), query };
  if (parts[0] === 'problems') return { name: 'problems', query };
  if (parts[0] === 'visualize') return { name: 'visualize', id: parts[1] ?? 'sorting', query };
  if (parts[0] === 'dashboard') return { name: 'dashboard', query };
  return { name: 'home', query };
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(window.location.hash));
      document.querySelector('main')?.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export const navigate = (to) => {
  window.location.hash = to;
};

export const problemHref = (problem) => `#/problems/${problem.slug}`;

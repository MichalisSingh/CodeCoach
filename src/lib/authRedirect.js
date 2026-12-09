// Small, dependency-free helpers for the GitHub sign-in round trip. They live apart from
// the Supabase client so the app can decide whether to load that client at all: people
// who never sign in never download it.

// Where the Supabase client keeps this browser's session.
export const AUTH_STORAGE_KEY = 'codecoach:auth';

// The page (hash route) the user was on when they clicked "Sign in", so they come back to it.
export const RETURN_HASH_KEY = 'codecoach:return-hash';

// Query params an OAuth redirect can leave behind. PKCE puts them in the query string,
// so they never collide with the hash router.
const AUTH_PARAMS = ['code', 'sb_flow_id', 'error', 'error_code', 'error_description'];

export const isAuthRedirect = () => {
  const params = new URLSearchParams(window.location.search);
  return AUTH_PARAMS.some((p) => params.has(p));
};

// Signed in before in this browser, or just back from GitHub: worth connecting on load.
export function shouldConnectOnLoad() {
  if (isAuthRedirect()) return true;
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function rememberReturnHash() {
  try {
    sessionStorage.setItem(RETURN_HASH_KEY, window.location.hash);
  } catch {
    /* storage unavailable: the user lands on the home page instead */
  }
}

// Call before React first reads the hash, so a returning user lands straight back on the
// page they left. The ?code= stays in place for the Supabase client to exchange.
export function restoreReturnHash() {
  try {
    const saved = sessionStorage.getItem(RETURN_HASH_KEY);
    if (!saved || !isAuthRedirect()) return;
    sessionStorage.removeItem(RETURN_HASH_KEY);
    if (!window.location.hash && saved.startsWith('#')) {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, '', pathname + search + saved);
    }
  } catch {
    /* storage unavailable */
  }
}

// Once the client has handled the redirect, drop the leftover auth params but keep the hash.
export function cleanAuthParams() {
  if (!isAuthRedirect()) return;
  const url = new URL(window.location.href);
  AUTH_PARAMS.forEach((p) => url.searchParams.delete(p));
  window.history.replaceState(window.history.state, '', url.toString());
}

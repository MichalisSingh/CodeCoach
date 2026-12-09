import { createClient } from '@supabase/supabase-js';
import { AUTH_STORAGE_KEY } from './authRedirect';

// Both values are public by design: they ship in the browser bundle, and Row Level
// Security on the `progress` table keeps each user's data private.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://gcqlkjerussrpryrbvov.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_gZ3bofExsGrgMKkcFp2VMA_-_KoplHK';

// PKCE returns ?code= in the query string instead of tokens in the # fragment,
// so it doesn't fight the hash router.
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, storageKey: AUTH_STORAGE_KEY },
});

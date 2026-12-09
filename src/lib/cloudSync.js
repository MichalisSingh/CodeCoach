// Cloud backup for progress. localStorage stays the instant, offline copy; this module
// keeps one row per user in the Supabase `progress` table in step with it.
// Loaded on demand (see useCloudSync), so it and supabase-js stay out of the main bundle.
import { supabase } from './supabase';
import { cleanAuthParams, rememberReturnHash } from './authRedirect';
import { deepEqual, mergeStates } from './mergeStates';
import { normalizeState } from './storage';

const TABLE = 'progress';

// Read this user's saved progress. Returns null when they have never synced.
export async function fetchCloudState(userId) {
  const { data, error } = await supabase.from(TABLE).select('data').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data?.data ? normalizeState(data.data) : null;
}

async function writeCloudState(userId, state) {
  const { error } = await supabase
    .from(TABLE)
    .upsert({ user_id: userId, data: state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) throw error;
}

// Read-merge-write, so one device never wipes out newer progress from another.
// On first sign-in (no row yet) the local progress is uploaded as it is.
// Returns the merged state, which is now what the cloud holds.
export async function syncWithCloud(userId, local) {
  const cloud = await fetchCloudState(userId);
  const merged = cloud ? mergeStates(local, cloud) : local;
  if (!cloud || !deepEqual(merged, cloud)) await writeCloudState(userId, merged);
  return merged;
}

export async function signInWithGitHub() {
  rememberReturnHash();
  const redirectTo = window.location.origin + window.location.pathname;
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo } });
  if (error) throw error;
}

// Only signs out this browser (not the user's other devices). The local copy stays.
export async function signOutOfCloud() {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

const PUSH_DELAY_MS = 2000;
const FOCUS_THROTTLE_MS = 1000;

const SIGNED_OUT_INFO = { user: null, status: 'signed-out', lastSyncedAt: null, authError: null };

/*
 * The sync engine, kept free of React so the rules live in one place.
 *   notifyChange(s)   <- call with the local progress whenever it changes
 *   applyMerged(m)    -> merge `m` into local progress (must not bump updatedAt)
 *   onUpdate(info)    -> { user, status: 'signed-out'|'syncing'|'synced'|'error', lastSyncedAt, authError }
 * Nothing here throws: failures are logged, shown as the 'error' status, and retried
 * on the next change, focus or visibility change.
 */
export function createCloudSync({ applyMerged, onUpdate }) {
  let local = null; // latest local progress
  let info = SIGNED_OUT_INFO;
  let user = null;
  let cloudCopy = null; // what the cloud held after our last successful sync
  let busy = false;
  let again = false;
  let timer = null;
  let lastSyncStart = 0;

  const update = (patch) => {
    info = { ...info, ...patch };
    onUpdate(info);
  };
  const cancelTimer = () => {
    clearTimeout(timer);
    timer = null;
  };
  const hasUnsynced = () => timer !== null || !deepEqual(local, cloudCopy);

  async function sync() {
    const me = user;
    if (!me) return;
    if (busy) {
      again = true;
      return;
    }
    busy = true;
    cancelTimer();
    lastSyncStart = Date.now();
    update({ status: 'syncing' });
    try {
      const merged = await syncWithCloud(me.id, local);
      if (user?.id !== me.id) return; // signed out (or switched) while we were waiting
      cloudCopy = merged;
      applyMerged(merged);
      update({ status: 'synced', lastSyncedAt: Date.now() });
    } catch (err) {
      console.error('CodeCoach: cloud sync failed, will try again', err);
      if (user?.id === me.id) update({ status: 'error' });
    } finally {
      busy = false;
      if (again && user) {
        again = false;
        sync();
      }
    }
  }

  function setUser(next) {
    const prevId = user?.id;
    user = next;
    if (!next) {
      cancelTimer();
      cloudCopy = null;
      again = false;
      if (info.user) update({ ...SIGNED_OUT_INFO, authError: info.authError });
      return;
    }
    update({ user: next, authError: null });
    // A new session: pull the cloud copy and merge (first sign-in uploads local progress).
    if (next.id !== prevId) {
      cloudCopy = null;
      sync();
    }
  }

  // Local progress changed: push it after a short pause.
  function notifyChange(state) {
    local = state;
    if (!user) return;
    cancelTimer();
    timer = setTimeout(() => {
      timer = null;
      if (!deepEqual(local, cloudCopy)) sync();
    }, PUSH_DELAY_MS);
  }

  // Back on the tab: pick up progress made on other devices. (focus and
  // visibilitychange often fire together, so ignore the second one.)
  function pull() {
    if (!user || busy || Date.now() - lastSyncStart < FOCUS_THROTTLE_MS) return;
    sync();
  }

  // Leaving the tab: don't wait for the debounce.
  function flush() {
    if (user && hasUnsynced()) sync();
  }

  function start() {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Supabase calls made directly inside this callback can deadlock, so defer.
      setTimeout(() => setUser(session?.user ?? null), 0);
    });

    // initialize() resolves once a ?code= from GitHub has been exchanged (or failed).
    const backFromGitHub = /[?&](code|error)=/.test(window.location.search);
    supabase.auth
      .initialize()
      .then(({ error }) => {
        if (!error) return;
        console.warn('CodeCoach: sign-in did not complete', error);
        if (backFromGitHub) update({ authError: "Sign-in didn't finish. Please try again." });
      })
      .catch((err) => console.error('CodeCoach: could not start cloud sync', err))
      .finally(cleanAuthParams);

    const onVisibility = () => (document.visibilityState === 'visible' ? pull() : flush());
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', pull);
    return () => {
      subscription.unsubscribe();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', pull);
      cancelTimer();
    };
  }

  async function signIn() {
    update({ authError: null });
    try {
      await signInWithGitHub(); // navigates away to GitHub
    } catch (err) {
      console.error('CodeCoach: could not start sign-in', err);
      update({ authError: "Couldn't reach the sign-in service. Check your connection and try again." });
    }
  }

  async function signOut() {
    // Last chance to back up anything not yet pushed; sign out regardless.
    if (user && !busy && hasUnsynced()) await sync();
    try {
      await signOutOfCloud();
    } catch (err) {
      console.error('CodeCoach: sign-out request failed', err);
    }
    setUser(null);
  }

  return { start, notifyChange, signIn, signOut };
}

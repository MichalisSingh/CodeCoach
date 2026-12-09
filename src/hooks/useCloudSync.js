import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { shouldConnectOnLoad } from '../lib/authRedirect';
import { deepEqual, mergeStates } from '../lib/mergeStates';

const SIGNED_OUT = { user: null, status: 'signed-out', lastSyncedAt: null, authError: null };

// Connects ProgressProvider's state to the cloud sync engine (src/lib/cloudSync.js).
// The engine and supabase-js are only downloaded for people who have signed in before,
// are coming back from GitHub, or click "Sign in", so everyone else gets the app as it was.
// `setStateRaw` must be the plain setter: merging cloud data must not bump updatedAt.
export function useCloudSync(state, setStateRaw) {
  const [info, setInfo] = useState(SIGNED_OUT);
  const [engine, setEngine] = useState(null);
  const loading = useRef(null);

  const load = useCallback(() => {
    loading.current ??= import('../lib/cloudSync')
      .then(({ createCloudSync }) => {
        const created = createCloudSync({
          // Merge into whatever is current (the user may have typed meanwhile), and only
          // touch React state when something actually changed, so syncing can't loop.
          applyMerged: (merged) =>
            setStateRaw((cur) => {
              const next = mergeStates(cur, merged);
              return deepEqual(next, cur) ? cur : next;
            }),
          onUpdate: setInfo,
        });
        setEngine(created);
        return created;
      })
      .catch((err) => {
        loading.current = null; // let a later click try again
        throw err;
      });
    return loading.current;
  }, [setStateRaw]);

  useEffect(() => {
    if (shouldConnectOnLoad()) load().catch((err) => console.error('CodeCoach: could not load cloud sync', err));
  }, [load]);

  useEffect(() => engine?.start(), [engine]);

  useEffect(() => {
    engine?.notifyChange(state);
  }, [state, engine]);

  const signIn = useCallback(async () => {
    try {
      const loaded = await load();
      await loaded.signIn();
    } catch (err) {
      console.error('CodeCoach: could not start sign-in', err);
      setInfo((i) => ({ ...i, authError: "Couldn't reach the sign-in service. Check your connection and try again." }));
    }
  }, [load]);

  const signOut = useCallback(async () => {
    await engine?.signOut();
  }, [engine]);

  return useMemo(() => ({ ...info, signIn, signOut }), [info, signIn, signOut]);
}

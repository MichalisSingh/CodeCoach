import { createContext, useContext } from 'react';

// { user, status: 'signed-out' | 'syncing' | 'synced' | 'error', lastSyncedAt, authError, signIn, signOut }
export const CloudContext = createContext(null);

export function useCloud() {
  const ctx = useContext(CloudContext);
  if (!ctx) throw new Error('useCloud must be used inside <ProgressProvider>');
  return ctx;
}

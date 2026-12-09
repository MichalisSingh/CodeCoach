import { useEffect, useMemo, useRef, useState } from 'react';
import { ProgressContext } from './progress';
import { CloudContext } from './cloud';
import { useCloudSync } from '../hooks/useCloudSync';
import { clearState, emptyState, loadState, saveState } from '../lib/storage';
import { addDays, dateKey } from '../lib/dates';
import { REVIEW_INTERVALS } from '../lib/stats';

const MAX_SUBMISSIONS = 20;
const MAX_EVENTS = 200;
const pushEvent = (s, event) => [event, ...(s.events ?? [])].slice(0, MAX_EVENTS);

export function ProgressProvider({ children }) {
  const [state, setStateRaw] = useState(loadState);
  const latest = useRef(state);
  const cloud = useCloudSync(state, setStateRaw);
  const signedIn = useRef(false);
  useEffect(() => {
    signedIn.current = Boolean(cloud.user);
  }, [cloud.user]);

  // Persist (debounced) and flush on page hide so nothing typed is lost.
  useEffect(() => {
    latest.current = state;
    const t = setTimeout(() => saveState(state), 300);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    const flush = () => saveState(latest.current);
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  const actions = useMemo(() => {
    // Every change made through an action stamps updatedAt, which the cloud merge uses to
    // pick the newer copy. No-op updates (returning the same object) are left alone.
    const setState = (update) =>
      setStateRaw((s) => {
        const next = update(s);
        return next === s ? s : { ...next, updatedAt: Date.now() };
      });

    const patchProblem = (id, fn) =>
      setState((s) => {
        const prev = s.problems[id] ?? {};
        return { ...s, problems: { ...s.problems, [id]: { ...prev, ...fn(prev, s) } } };
      });

    return {
      // editedAt marks when the code or notes last changed, so the cloud merge keeps the
      // most recent edit even if the other device made newer, unrelated progress.
      setCode: (id, code) => patchProblem(id, () => ({ code, editedAt: Date.now() })),
      setNotes: (id, notes) => patchProblem(id, () => ({ notes, editedAt: Date.now() })),
      revealHint: (id, max = Infinity) =>
        setState((s) => {
          const prev = s.problems[id] ?? {};
          if ((prev.hintsRevealed ?? 0) >= max) return s;
          const n = (prev.hintsRevealed ?? 0) + 1;
          return {
            ...s,
            events: pushEvent(s, { type: 'hint', problemId: id, ts: Date.now(), hints: n }),
            problems: { ...s.problems, [id]: { ...prev, hintsRevealed: n, hintTimes: [...(prev.hintTimes ?? []), Date.now()] } },
          };
        }),
      mascotNotNow: (id) => patchProblem(id, (p) => ({ notNow: (p.notNow ?? 0) + 1, mascotMuted: p.mascotMuted || (p.notNow ?? 0) + 1 >= 2 })),
      setMascotMuted: (id, muted) => patchProblem(id, () => ({ mascotMuted: muted, notNow: 0 })),
      openVisualizer: (vizId) =>
        setState((s) => (s.visualizersOpened?.includes(vizId) ? s : { ...s, visualizersOpened: [...(s.visualizersOpened ?? []), vizId] })),
      markBadgesSeen: (ids) =>
        setState((s) => {
          const seen = new Set(s.badgesSeen ?? []);
          if (ids.every((b) => seen.has(b))) return s;
          ids.forEach((b) => seen.add(b));
          return { ...s, badgesSeen: [...seen] };
        }),
      setLastSeenStats: (snapshot) => setState((s) => ({ ...s, lastSeenStats: snapshot })),
      viewSolution: (id) => patchProblem(id, () => ({ solutionViewed: true })),
      addTime: (id, seconds) => patchProblem(id, (p) => ({ timeSpent: (p.timeSpent ?? 0) + seconds })),
      openProblem: (id) => setState((s) => (s.lastProblemId === id ? s : { ...s, lastProblemId: id })),
      resetProblemCode: (id) => patchProblem(id, () => ({ code: undefined, editedAt: Date.now() })),

      recordSubmission: (id, result, code) =>
        setState((s) => {
          const today = dateKey();
          const prev = s.problems[id] ?? {};
          const accepted = result.status === 'Accepted';
          const submission = {
            ts: Date.now(),
            status: result.status,
            passed: result.passed,
            total: result.total,
            runtimeMs: result.runtimeMs,
            code,
          };

          // Spaced repetition: first solve schedules a review; solving a due review
          // pushes the next one further out.
          let review = prev.review;
          let events = s.events ?? [];
          let reviewCount = prev.reviewCount ?? 0;
          const firstSolve = accepted && !prev.solvedAt;
          const firstTry = firstSolve && !(prev.submissions ?? []).length;
          if (accepted) {
            if (!review) review = { step: 0, due: addDays(today, REVIEW_INTERVALS[0]) };
            else if (review.due <= today) {
              const step = Math.min(review.step + 1, REVIEW_INTERVALS.length - 1);
              review = { step, due: addDays(today, REVIEW_INTERVALS[step]) };
              events = pushEvent(s, { type: 'review', problemId: id, ts: Date.now() });
              reviewCount += 1;
            }
            if (firstSolve) {
              events = pushEvent({ events }, { type: 'solve', problemId: id, ts: Date.now(), hints: prev.hintsRevealed ?? 0, firstTry });
            }
          }

          return {
            ...s,
            activity: { ...s.activity, [today]: (s.activity[today] ?? 0) + 1 },
            events,
            problems: {
              ...s.problems,
              [id]: {
                ...prev,
                status: accepted || prev.status === 'solved' ? 'solved' : 'attempted',
                solvedAt: prev.solvedAt ?? (accepted ? Date.now() : undefined),
                solvedWithHints: firstSolve ? (prev.hintsRevealed ?? 0) : prev.solvedWithHints,
                firstTry: firstSolve ? firstTry : prev.firstTry,
                reviewCount,
                submissions: [submission, ...(prev.submissions ?? [])].slice(0, MAX_SUBMISSIONS),
                review,
              },
            },
          };
        }),

      updateSettings: (patch) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })),

      // Signed in, resetAt makes the reset win over older copies in the cloud and on other
      // devices (the cloud copy is erased too). Signed out, only this browser is reset, so a
      // later sign-in still brings back what's in the cloud.
      resetAll: () => {
        clearState();
        setState((s) => ({ ...emptyState(), settings: s.settings, resetAt: signedIn.current ? Date.now() : 0 }));
      },
    };
  }, []);

  const value = useMemo(() => ({ state, ...actions }), [state, actions]);
  return (
    <ProgressContext.Provider value={value}>
      <CloudContext.Provider value={cloud}>{children}</CloudContext.Provider>
    </ProgressContext.Provider>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '../../context/progress';
import { pickLine } from '../../data/mascotLines';
import { explainResult } from '../../lib/errorExplainer';
import { decideTrigger, hintGate, idleMood } from '../../lib/mascotBrain';
import { TOPIC_VISUALIZER } from '../../visualizer/catalog';

const TICK_MS = 5000;
// Handlers only run in events/timers, never during render.
const clock = () => Date.now();

/**
 * Coach state machine for one problem. The workspace feeds it events (keystrokes, run
 * results, hint requests) and it returns what the mascot should look like and say.
 *
 * `ui` lets the coach drive the workspace: { openTab, openConsole, highlightCase, navigate }.
 *
 * Every handler — including the onClick of actions stored inside a bubble that may sit
 * on screen (or behind the quiet-mode badge) for minutes — reads current values through
 * `live`, so nothing acts on stale state.
 */
export function useCoach({ problem, codeIsStarter, ui }) {
  const progress = useProgress();
  const ps = progress.state.problems[problem.id] ?? {};
  const mode = progress.state.settings.mascotMode ?? 'chatty';
  const hintsRevealed = Math.min(ps.hintsRevealed ?? 0, problem.hints.length);
  const muted = Boolean(ps.mascotMuted);

  const [bubble, setBubble] = useState(null); // { text, actions, mood, proactive, line, menu }
  const [pending, setPending] = useState(null); // quiet-mode suggestion waiting behind a badge
  const [outcome, setOutcome] = useState(null); // 'accepted' | 'passing' | 'failing' | null
  const [running, setRunning] = useState(false);
  // Snapshot refreshed every tick so the idle/sleepy mood can be derived during render.
  const [clockSnap, setClockSnap] = useState(() => ({ now: clock(), lastKeyAt: clock() }));

  const t = useRef({
    openedAt: clock(),
    lastKeyAt: clock(),
    lastBubbleAt: 0,
    fired: new Set(),
    failStreak: 0,
    sameCase: { index: -1, streak: 0 },
    lastHintAt: ps.hintTimes?.at(-1) ?? 0,
    runsSinceHint: 0,
    lastExplanation: null,
    seed: problem.id,
  });

  // Latest values for handlers that outlive a render.
  const live = useRef({});
  useEffect(() => {
    live.current = { mode, muted, hintsRevealed, codeIsStarter, outcome, bubble, pending, progress, ui, roam: progress.state.settings.companionRoam ?? true };
  });

  const api = useMemo(() => {
    const L = () => live.current;
    const line = (key, vars) => pickLine(key, vars, t.current.seed++);
    const vizId = TOPIC_VISUALIZER[problem.topic];
    const total = problem.hints.length;

    const show = (b) => {
      const { mode: m, muted: isMuted } = L();
      if (m === 'off') return;
      // Unrequested bubbles respect a per-problem mute.
      if (b.unsolicited && isMuted) return;
      if (b.proactive && m === 'quiet') {
        t.current.lastBubbleAt = clock(); // the cooldown applies to queued suggestions too
        setPending(b);
        return;
      }
      t.current.lastBubbleAt = clock();
      setBubble(b);
    };
    const dismiss = () => setBubble(null);
    const notNow = () => {
      setBubble(null);
      L().progress.mascotNotNow(problem.id);
    };

    const requestHint = ({ force = false } = {}) => {
      const { hintsRevealed: revealed, mode: m, progress: p, ui: u } = L();
      setPending(null); // any queued nudge is now moot
      if (revealed >= total) {
        show({ text: line('allHintsUsed'), mood: 'idle', actions: [{ label: 'Open solution', onClick: () => (L().ui.openTab('solution'), dismiss()) }] });
        return;
      }
      const gate = hintGate({ hintsRevealed: revealed, lastHintAt: t.current.lastHintAt, runsSinceHint: t.current.runsSinceHint, now: clock() });
      // With the mascot off there's nobody to show the gate message, so don't gate.
      if (gate === 'tryFirst' && !force && m !== 'off') {
        show({ text: line('tryHintFirst', { n: revealed }), mood: 'idle', actions: [{ label: 'Reveal anyway', onClick: () => requestHint({ force: true }) }] });
        return;
      }
      p.revealHint(problem.id, total);
      t.current.lastHintAt = clock();
      t.current.runsSinceHint = 0;
      u.openTab('hints');
      show({ text: line('hintRevealed', { n: revealed + 1 }), mood: 'wave', actions: [] });
    };

    const nudge = () => ({ label: 'Show hint', onClick: () => requestHint() });

    const fire = (trigger, explanation) => {
      t.current.fired.add(trigger.id);
      const u = () => L().ui;
      const bubbles = {
        error: () => ({
          text: explanation.text,
          line: explanation.line,
          mood: 'concerned',
          actions: explanation.line ? [] : [{ label: 'See details', onClick: () => (u().openConsole('result'), dismiss()) }],
        }),
        firstStuck: () => ({ text: line('firstStuck'), mood: 'wave', proactive: true, actions: [nudge()] }),
        sameCase: () => ({
          text: line('sameCase', { case: trigger.caseIndex + 1 }),
          mood: 'thinking',
          proactive: true,
          actions: [{ label: 'Compare outputs', onClick: () => (u().highlightCase(trigger.caseIndex), dismiss()) }],
        }),
        wheelSpin: () => ({
          text: line('wheelSpin'),
          mood: 'idle',
          proactive: true,
          actions: [
            { label: 'Open solution', onClick: () => (u().openTab('solution'), dismiss()) },
            ...(vizId ? [{ label: 'Visualizer', onClick: () => u().navigate(`#/visualize/${vizId}`) }] : []),
          ],
        }),
        blankStart: () => ({ text: line('blankStart'), mood: 'wave', proactive: true, actions: [nudge()] }),
        longPause: () => ({ text: line('longPause'), mood: 'idle', proactive: true, actions: [nudge()] }),
      };
      const make = bubbles[trigger.kind];
      if (make) show({ ...make(), unsolicited: true });
    };

    const context = (extra = {}) => {
      const s = L();
      return {
        now: clock(),
        openedAt: t.current.openedAt,
        lastKeyAt: t.current.lastKeyAt,
        lastBubbleAt: t.current.lastBubbleAt,
        codeIsStarter: s.codeIsStarter,
        failStreak: t.current.failStreak,
        sameCaseStreak: t.current.sameCase.streak,
        sameCaseIndex: t.current.sameCase.index,
        hintsRevealed: s.hintsRevealed,
        hintsTotal: total,
        fired: t.current.fired,
        muted: s.muted || s.mode === 'off',
        hidden: typeof document !== 'undefined' && document.hidden,
        solved: s.outcome === 'accepted',
        ...extra,
      };
    };

    const tick = () => {
      setClockSnap({ now: clock(), lastKeyAt: t.current.lastKeyAt });
      const { bubble: b, pending: p } = L();
      if (b || p) return; // one thing at a time
      const trigger = decideTrigger(context());
      if (trigger && trigger.kind !== 'error') fire(trigger);
    };

    const onKeystroke = () => {
      t.current.lastKeyAt = clock();
    };

    const onRunStart = () => {
      setRunning(true);
      setBubble((b) => (b && (b.proactive || b.menu) ? null : b));
    };

    const onRunResult = (res, { firstSolve, hintsUsed, firstTry }) => {
      setRunning(false);
      t.current.runsSinceHint += 1;
      if (res.status === 'Accepted') {
        t.current.failStreak = 0;
        t.current.sameCase = { index: -1, streak: 0 };
        t.current.lastExplanation = null;
        setPending(null);
        if (res.mode === 'submit') {
          setOutcome('accepted');
          const key = !firstSolve ? 'resolved' : firstTry && hintsUsed === 0 ? 'solvedFirstTry' : hintsUsed === 0 ? 'solvedNoHints' : 'solvedWithHints';
          show({
            text: line(key, { hints: hintsUsed, s: hintsUsed === 1 ? '' : 's' }),
            mood: 'celebrate',
            unsolicited: true,
            actions: [{ label: 'Coach review', onClick: () => (L().ui.openConsole('review'), dismiss()) }],
          });
        } else {
          setOutcome('passing'); // samples pass: stay quiet, just look pleased
        }
        return;
      }

      setOutcome('failing');
      t.current.failStreak += 1;
      const failIdx = res.cases?.findIndex((c) => !c.pass) ?? -1;
      const sc = t.current.sameCase;
      t.current.sameCase = failIdx >= 0 && failIdx === sc.index ? { index: failIdx, streak: sc.streak + 1 } : { index: failIdx, streak: failIdx >= 0 ? 1 : 0 };

      const explanation = explainResult(res);
      t.current.lastExplanation = explanation;
      const trigger = decideTrigger(context({ justRan: true, errorKind: explanation?.kind, solved: false }));
      if (trigger) fire(trigger, explanation);
    };

    const openMenu = () => {
      const { pending: p, bubble: b, hintsRevealed: revealed, muted: isMuted, roam } = L();
      if (p) {
        setPending(null);
        t.current.lastBubbleAt = clock();
        setBubble(p);
        return;
      }
      if (b?.menu) {
        setBubble(null);
        return;
      }
      const allUsed = revealed >= total;
      const actions = [
        { label: allUsed ? 'Open solution' : `Give me hint ${revealed + 1}`, onClick: () => (allUsed ? (L().ui.openTab('solution'), dismiss()) : requestHint()) },
        {
          label: 'Explain my error',
          onClick: () => {
            const e = t.current.lastExplanation;
            setBubble({ text: e ? e.text : line('noError'), line: e?.line, mood: e ? 'concerned' : 'idle', actions: [] });
          },
        },
        ...(vizId ? [{ label: 'Visualize it', onClick: () => L().ui.navigate(`#/visualize/${vizId}`) }] : []),
        { label: roam ? 'Stay put' : 'Wander around', onClick: () => (L().progress.updateSettings({ companionRoam: !roam }), dismiss()) },
        isMuted
          ? { label: 'Unmute', onClick: () => (L().progress.setMascotMuted(problem.id, false), dismiss()) }
          : {
              label: 'Mute here',
              onClick: () => {
                L().progress.setMascotMuted(problem.id, true);
                setPending(null);
                setBubble({ text: line('muted'), mood: 'sleepy', actions: [] });
              },
            },
      ];
      setBubble({ text: line('menu'), mood: 'wave', menu: true, actions });
    };

    return { dismiss, notNow, requestHint, tick, onKeystroke, onRunStart, onRunResult, openMenu };
  }, [problem]);

  // Periodic check for time-based triggers (and to refresh the idle/sleepy mood).
  useEffect(() => {
    const id = setInterval(api.tick, TICK_MS);
    return () => clearInterval(id);
  }, [api]);

  // Esc closes the bubble.
  useEffect(() => {
    if (!bubble) return;
    const onKey = (e) => e.key === 'Escape' && setBubble(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bubble]);

  const mood =
    bubble?.mood ?? idleMood({ now: clockSnap.now, lastKeyAt: clockSnap.lastKeyAt, running, lastOutcome: outcome === 'accepted' ? 'passing' : outcome });

  return {
    mode,
    mood,
    bubble,
    running,
    celebrating: outcome === 'accepted',
    pending: Boolean(pending),
    muted,
    lastKeyAt: () => t.current.lastKeyAt,
    ...api,
  };
}

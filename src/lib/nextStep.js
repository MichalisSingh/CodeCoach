import { PROBLEMS, TOPICS } from '../data/problems';
import { TOPIC_VISUALIZER } from '../visualizer/catalog';
import { addDays, dateKey, parseKey } from './dates';
import { getStatus, randomProblem } from './stats';

// Monday-based local week start ('YYYY-MM-DD').
export function weekStart(key = dateKey()) {
  const dow = (parseKey(key).getDay() + 6) % 7;
  return addDays(key, -dow);
}

// Problems solved for the first time or reviewed between two date keys [from, to).
export function practiceCount(events, fromKey, toKey) {
  return (events ?? []).filter((e) => {
    if (e.type !== 'solve' && e.type !== 'review') return false;
    const k = dateKey(new Date(e.ts));
    return k >= fromKey && k < toKey;
  }).length;
}

const ORDER = { Easy: 0, Medium: 1, Hard: 2 };

// The single most useful thing to do next, in priority order:
// due reviews → an attempted-but-unsolved problem → the easiest unsolved problem in the
// weakest topic → a random re-solve when everything is done.
export function upNext(state, stats) {
  if (stats.dueReviews.length) {
    const names = stats.dueReviews.slice(0, 2).map((r) => r.problem.title).join(', ');
    return {
      kind: 'review',
      title: `${stats.dueReviews.length} review${stats.dueReviews.length === 1 ? '' : 's'} due`,
      body: `${names}${stats.dueReviews.length > 2 ? ` and ${stats.dueReviews.length - 2} more` : ''}. Re-solve from memory to lock the pattern in.`,
      problem: stats.dueReviews[0].problem,
      cta: 'Start review',
    };
  }
  const attempted = PROBLEMS.filter((p) => getStatus(state, p.id) === 'attempted').sort(
    (a, b) => (state.problems[b.id].submissions?.[0]?.ts ?? 0) - (state.problems[a.id].submissions?.[0]?.ts ?? 0),
  );
  if (attempted.length) {
    return { kind: 'resume', title: 'Pick up where you left off', body: `You were working on ${attempted[0].title}. One more go?`, problem: attempted[0], cta: 'Resume' };
  }
  const topic = TOPICS.map((t) => ({ t, ...stats.byTopic[t] }))
    .filter((x) => x.solved < x.total)
    .sort((a, b) => a.solved / a.total - b.solved / b.total || TOPICS.indexOf(a.t) - TOPICS.indexOf(b.t))[0];
  if (topic) {
    const p = PROBLEMS.filter((x) => x.topic === topic.t && getStatus(state, x.id) !== 'solved').sort(
      (a, b) => ORDER[a.difficulty] - ORDER[b.difficulty] || a.id - b.id,
    )[0];
    return {
      kind: 'next',
      title: `Next up in ${topic.t}`,
      body: `${p.title} is a good next step: ${p.difficulty.toLowerCase()}, and it builds the ${topic.t.toLowerCase()} pattern.`,
      problem: p,
      cta: 'Start',
      viz: TOPIC_VISUALIZER[topic.t],
    };
  }
  return {
    kind: 'done',
    title: 'Every problem solved',
    body: 'Keep it fresh: re-solve a random problem from memory.',
    problem: randomProblem(state),
    cta: 'Random review',
  };
}

// Topics ordered for motivation: in-progress topics closest to completion first, then
// unstarted topics in roadmap order, then completed ones.
export function sortTopicsForProgress(byTopic) {
  const rank = (x) => (x.left === 0 ? 2 : x.solved > 0 ? 0 : 1);
  return TOPICS.map((t, i) => ({ t, i, ...byTopic[t], left: byTopic[t].total - byTopic[t].solved })).sort(
    (a, b) => rank(a) - rank(b) || (rank(a) === 0 ? a.left - b.left : 0) || a.i - b.i,
  );
}

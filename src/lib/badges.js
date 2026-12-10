import { Award, CalendarCheck, Feather, Flame, Medal, Moon, Mountain, Puzzle, Repeat, ScanEye, Target, Telescope, Trophy, Zap } from 'lucide-react';
import { PROBLEMS, TOPICS } from '../data/problems';
import { VISUALIZERS } from '../visualizer/catalog';

// Achievements derived purely from existing progress data. Each returns { have, need }
// so locked badges can show progress ("7/10").
export const BADGES = [
  { id: 'first-solve', icon: Target, name: 'First solve', desc: 'Solve your first problem', progress: (c) => [c.solved, 1] },
  { id: 'clean-solve', icon: Feather, name: 'On my own', desc: 'Solve a problem without any hints', progress: (c) => [c.noHintSolves, 1] },
  { id: 'first-try', icon: Zap, name: 'First try', desc: 'Get Accepted on your first submit', progress: (c) => [c.firstTrySolves, 1] },
  { id: 'solved-5', icon: Medal, name: 'Warming up', desc: 'Solve 5 problems', progress: (c) => [c.solved, 5] },
  { id: 'solved-10', icon: Award, name: 'Getting serious', desc: 'Solve 10 problems', progress: (c) => [c.solved, 10] },
  { id: 'solved-20', icon: ScanEye, name: 'Pattern spotter', desc: 'Solve 20 problems', progress: (c) => [c.solved, 20] },
  { id: 'solved-all', icon: Trophy, name: 'Completionist', desc: `Solve all ${PROBLEMS.length} problems`, progress: (c) => [c.solved, PROBLEMS.length] },
  { id: 'hard', icon: Mountain, name: 'Hard crusher', desc: 'Solve a Hard problem', progress: (c) => [c.hardSolved, 1] },
  { id: 'topic', icon: Puzzle, name: 'Topic master', desc: 'Finish every problem in one topic', progress: (c) => [c.topicsDone, 1] },
  { id: 'streak-3', icon: Flame, name: 'On a roll', desc: 'Practise 3 days in a row', progress: (c) => [c.longest, 3] },
  { id: 'streak-7', icon: CalendarCheck, name: 'Week strong', desc: 'Practise 7 days in a row', progress: (c) => [c.longest, 7] },
  { id: 'reviews-10', icon: Repeat, name: 'Review keeper', desc: 'Complete 10 spaced-repetition reviews', progress: (c) => [c.reviews, 10] },
  { id: 'visualizer', icon: Telescope, name: 'Explorer', desc: 'Open every visualizer', progress: (c) => [c.visualizers, VISUALIZERS.length] },
  { id: 'night-owl', icon: Moon, name: 'Night owl', desc: 'Solve a problem after 11 pm', progress: (c) => [c.nightSolves, 1] },
];

// Counts come from durable per-problem fields (never from the capped event log), so an
// earned badge can't disappear later.
export function badgeCounts(state, stats) {
  const solved = PROBLEMS.map((p) => state.problems[p.id]).filter((ps) => ps?.status === 'solved');
  return {
    solved: stats.solved,
    noHintSolves: solved.filter((ps) => (ps.solvedWithHints ?? 0) === 0).length,
    firstTrySolves: solved.filter((ps) => ps.firstTry).length,
    hardSolved: stats.byDifficulty.Hard.solved,
    topicsDone: TOPICS.filter((t) => stats.byTopic[t].total && stats.byTopic[t].solved === stats.byTopic[t].total).length,
    longest: stats.streaks.longest,
    reviews: solved.reduce((n, ps) => n + (ps.reviewCount ?? 0), 0),
    visualizers: (state.visualizersOpened ?? []).length,
    nightSolves: solved.filter((ps) => {
      const h = new Date(ps.solvedAt).getHours();
      return h >= 23 || h < 4;
    }).length,
  };
}

export function computeBadges(state, stats) {
  const counts = badgeCounts(state, stats);
  return BADGES.map((b) => {
    const [have, need] = b.progress(counts);
    return { ...b, have: Math.min(have, need), need, earned: have >= need };
  });
}

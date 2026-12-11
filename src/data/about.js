// Content for the "About the maker" section of the home page.
// ✏️ Michalis: the bio below is a starting point. Rewrite it in your own words.
// A personal "why I built this" is the most trusted part of an indie project's page.

export const MAKER = {
  name: 'Michalis Singh',
  role: 'Solo developer',
  initials: 'MS',
  bio: [
    "Hi, I'm Michalis. I built CodeCoach because I wanted a calmer way to prepare for coding interviews: real tests, honest feedback, and hints that nudge instead of spoiling the answer.",
    "It's a one-person project, built in the open. If something's broken or you have an idea, open an issue on GitHub. I read every one.",
  ],
  github: 'https://github.com/MichalisSingh',
  repo: 'https://github.com/MichalisSingh/CodeCoach',
};

// Newest first. Taken from the project's git history.
export const CHANGELOG = [
  { date: '2026-12', text: 'Redesigned home page and dashboard' },
  { date: '2026-12', text: '25 new interview problems' },
  { date: '2026-12', text: 'Optional cloud saving with GitHub sign-in' },
  { date: '2026-12', text: 'Friendlier settings menu' },
  { date: '2026-11', text: 'Home page, the Brackets coach, badges, weekly goals and a livelier dashboard' },
  { date: '2026-11', text: 'Real test runner, code editor, dashboard and algorithm visualizers' },
  { date: '2026-02', text: 'More coding problems' },
  { date: '2026-01', text: 'Reset-progress button' },
  { date: '2026-01', text: 'First release of CodeCoach' },
];

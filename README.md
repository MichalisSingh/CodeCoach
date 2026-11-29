# CodeCoach — Interview Prep

An interactive coding-interview practice platform built with React. Write JavaScript solutions in a real editor, run them against test cases in a sandbox, and track your progress with streaks and spaced-repetition reviews. Step-by-step algorithm visualizers show how sorting, searching and data structures work.

## Features

**Practice**
- 30 problems across 12 core interview patterns (Arrays & Hashing, Two Pointers, Sliding Window, Stack, Binary Search, Linked List, Trees, Graphs, Intervals, Greedy, Dynamic Programming, Bit Manipulation), Easy to Hard
- CodeMirror editor with syntax highlighting, autocomplete and adjustable font size
- **Real test runner**: code runs in a sandboxed Web Worker with a 4-second time limit. **Run** checks the sample cases; **Submit** adds hidden tests. Results show Accepted, Wrong Answer, Runtime Error, Compile Error or Time Limit Exceeded, with per-case input, output, expected value and `console.log` output
- Linked-list and binary-tree problems take LeetCode-style array input (`[3,9,20,null,null,15,7]`), converted to `ListNode` / `TreeNode` automatically
- Progressive hints, plus an editorial solution with complexity analysis that unlocks once you've solved the problem
- **Coach review**: static analysis that estimates time complexity, compares it with the optimal solution, and flags things like hidden O(n) calls in loops, `==` instead of `===`, and vague variable names
- Per-problem notes, saved code, submission history (with restore) and a session timer
- Keyboard shortcuts: <kbd>Ctrl</kbd>+<kbd>'</kbd> to run, <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to submit

**Brackets, your coach**
- A mascot built from the logo that keeps you company in every exercise. It wanders the workspace, hops onto panels, follows your cursor with its eyes, and celebrates when you pass
- Hold left click (or touch) to pick it up and throw it: ragdoll-style dragging with gravity, bounces, squash-and-stretch, and a dizzy face after a hard landing
- Research-based help rules: silent while you type (it walks back to its spot) and for your first 2 minutes, at most one unprompted nudge every 4 minutes, and always a "Not now"
- Offers your next hint after repeated failures, explains runtime and syntax errors in plain English with the line to check, and suggests the solution or a visualizer when you're stuck
- Chatty / Quiet / Off modes, per-problem mute, "Stay put", and full keyboard and screen-reader support. Respects reduced motion

**Progress**
- Home page for newcomers with a live demo that runs real tests, plus about-the-maker and FAQ sections
- Dashboard: a getting-started checklist for new users; for returning users, Up next recommendations, a weekly goal ring, numbers that count up since your last visit, a 7-day chart, a one-year heatmap and 14 badges
- Topic roadmap with progress per pattern, and a difficulty breakdown ring
- Spaced repetition: solved problems come back for review after 1, 3, 7, 14, 30 and 60 days
- Problem of the day, random unsolved problem, and recent submissions
- Problem list with search, topic/difficulty/status filters and sorting

**Visualize**
- **Sorting**: Bubble, Selection, Insertion, Merge, Quick and Heap sort, with play/pause, step back/forward, scrubbing, 6 speeds, highlighted pseudocode, comparison/swap counters, plain-language narration, and input presets (random, nearly sorted, reversed, few unique) or your own numbers
- **Binary search**: watch `lo` / `mid` / `hi` halve the range, compared with linear-scan cost
- **Stack & queue**: push, pop, enqueue, dequeue and peek interactively
- **Binary search tree**: animated insert and search paths; in-, pre-, post- and level-order traversals; a "worst case" demo showing how sorted inserts degrade a BST

**General**
- Dark and light themes, responsive down to phone width
- Everything is saved in `localStorage`; no account needed

## Tech stack

- React 19 + Vite 7
- Tailwind CSS 4
- CodeMirror 6 (`@uiw/react-codemirror`)
- Lucide icons, canvas-confetti

## Getting started

```bash
git clone https://github.com/MichalisSingh/CodeCoach.git
cd CodeCoach
npm install
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Check that every problem's reference solution passes its tests, every starter template fails, and every visualizer sort produces sorted output |

## Project structure

```
src/
  data/problems.js            Problem bank: descriptions, tests, hints, solutions
  lib/judge.js                Test judging (runs in the worker and in Node for tests)
  lib/runner.js               Spawns the sandboxed worker with a time limit
  lib/review.js               Static "coach review" heuristics
  lib/stats.js                Streaks, stats, spaced-repetition schedule
  context/                    Progress state + localStorage persistence
  components/                 Dashboard, problem list, navbar, shared UI
  components/workspace/       Editor, problem panel, console, split panes
  components/visualizer/      Algorithm & data-structure visualizers
  visualizer/                 Step recorders for the sorting algorithms
scripts/verify-problems.mjs   `npm test`
```

## Adding a problem

Add an entry to `src/data/problems.js` with `functionName`, `params` (with types), `returns`, `tests` (the first 3 are the public samples) and a `solution`. Then run `npm test`: it fails if the reference solution doesn't pass its tests.

## Roadmap

- [ ] More languages (Python via Pyodide)
- [ ] Graph (BFS/DFS) and dynamic-programming table visualizers
- [ ] Mock-interview mode with a countdown and no hints
- [ ] Optional LLM-powered code review
- [ ] Accounts and cloud sync

## Author

Michalis Singh — [GitHub](https://github.com/MichalisSingh/CodeCoach)

## License

MIT

<div align="center">

<img src="public/favicon.svg" width="88" alt="CodeCoach logo" />

# CodeCoach

**Practise coding interviews with a coach that has your back.**

55 JavaScript problems with instant tests, hints that nudge instead of spoil,<br />
step-by-step algorithm visualizers and spaced-repetition reviews. All in the browser, no sign-up.

**[Try it live →](https://michalissingh.github.io/CodeCoach/)**

React 19 · Vite 7 · Tailwind CSS 4 · CodeMirror 6 · Web Workers

[![Deploy](https://img.shields.io/github/actions/workflow/status/MichalisSingh/CodeCoach/deploy.yml?branch=main&label=deploy&style=flat-square)](https://github.com/MichalisSingh/CodeCoach/actions/workflows/deploy.yml)
![Version](https://img.shields.io/badge/version-2.0.0-8b5cf6?style=flat-square)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)

[Features](#-features) · [Screenshots](#-screenshots) · [Getting started](#-getting-started) · [How it works](#-how-it-works) · [Roadmap](#-roadmap)

<br />

<a href="https://michalissingh.github.io/CodeCoach/"><img src="docs/screenshots/home.png" alt="CodeCoach home page with a live code demo and the Brackets mascot" width="900" /></a>

</div>

<br />

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🧪 Real test runner
Your code runs in a sandboxed Web Worker with a 4-second limit. **Run** checks the samples; **Submit** adds hidden tests. You get Accepted, Wrong Answer, Runtime Error, Compile Error or Time Limit Exceeded, with per-case input, output, expected value and `console.log` output.

</td>
<td width="50%" valign="top">

### 🤖 Brackets, your coach
A mascot built from the logo that walks around the workspace, hops onto panels and follows your cursor with its eyes. **Pick it up and throw it.** When you're stuck it offers the next hint, explains errors in plain English and points to the line to check.

</td>
</tr>
<tr>
<td valign="top">

### 📊 Algorithm visualizers
Bubble, Selection, Insertion, Merge, Quick and Heap sort, plus binary search, stack & queue and a binary search tree. Play, pause, step, scrub, change speed and follow the highlighted pseudocode.

</td>
<td valign="top">

### 🔁 Progress that sticks
Streaks, a weekly goal, a one-year heatmap and 14 badges. Solved problems come back for **spaced-repetition review** after 1, 3, 7, 14, 30 and 60 days.

</td>
</tr>
<tr>
<td valign="top">

### 🧠 Coach review
Static analysis estimates your time complexity, compares it with the optimal solution and flags hidden O(n) calls inside loops, `==` instead of `===`, and vague variable names.

</td>
<td valign="top">

### 🧩 12 interview patterns
Arrays & Hashing, Two Pointers, Sliding Window, Stack, Binary Search, Linked List, Trees, Graphs, Intervals, Greedy, Dynamic Programming and Bit Manipulation, from Easy to Hard.

</td>
</tr>
</table>

## 📸 Screenshots

<table>
<tr>
<td width="50%"><img src="docs/screenshots/workspace.png" alt="Problem workspace with editor, test results and Brackets" /></td>
<td width="50%"><img src="docs/screenshots/dashboard.png" alt="Dashboard with up-next card, weekly goal, stats and activity heatmap" /></td>
</tr>
<tr>
<td align="center"><sub><b>Workspace</b>: editor, test results, hints, and Brackets in its spot</sub></td>
<td align="center"><sub><b>Dashboard</b>: what to do next, weekly goal, stats and a year of activity</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/visualizer.png" alt="Bubble sort visualizer comparing two bars" /></td>
<td><img src="docs/screenshots/bst.png" alt="Binary search tree visualizer in light theme" /></td>
</tr>
<tr>
<td align="center"><sub><b>Sorting visualizer</b>: every comparison and swap, narrated</sub></td>
<td align="center"><sub><b>BST visualizer</b>: insert, search and traversals (light theme)</sub></td>
</tr>
<tr>
<td colspan="2" align="center"><img src="docs/screenshots/problems.png" alt="Problem list with topic filters, difficulty and status filters, and solved progress" width="75%" /></td>
</tr>
<tr>
<td colspan="2" align="center"><sub><b>Problems</b>: 55 problems across 12 patterns, with search, filters and a random pick</sub></td>
</tr>
</table>

<details>
<summary><b>Full feature list</b></summary>

<br />

**Practice**
- CodeMirror editor with syntax highlighting, autocomplete and adjustable font size
- Linked-list and binary-tree problems take LeetCode-style array input (`[3,9,20,null,null,15,7]`), converted to `ListNode` / `TreeNode` automatically
- Progressive hints, plus an editorial solution with complexity analysis that unlocks once you've solved the problem
- Per-problem notes, saved code, submission history (with restore) and a session timer
- Keyboard shortcuts: <kbd>Ctrl</kbd>+<kbd>'</kbd> to run, <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to submit

**Brackets**
- Ragdoll-style dragging with gravity, bounces, squash-and-stretch, and a dizzy face after a hard landing
- Help rules based on research: silent while you type and for your first 2 minutes, at most one unprompted nudge every 4 minutes, and always a "Not now" button
- Chatty / Quiet / Off modes, per-problem mute, "Stay put", full keyboard and screen-reader support, and it respects reduced motion

**Progress**
- Home page for newcomers with a live demo that runs real tests
- Dashboard with a getting-started checklist for new users, and for returning users an Up next card, a weekly goal ring, numbers that count up since your last visit, a 7-day chart and a heatmap
- Topic roadmap, difficulty breakdown, problem of the day and a random-problem button
- Problem list with search, topic, difficulty and status filters, and sorting

**Visualize**
- Sorting: 6 speeds, comparison and swap counters, plain-language narration, and input presets (random, nearly sorted, reversed, few unique) or your own numbers
- Binary search: watch `lo` / `mid` / `hi` halve the range, compared with the cost of a linear scan
- Stack & queue: push, pop, enqueue, dequeue and peek interactively
- BST: animated insert and search paths, four traversals, and a "worst case" demo showing how sorted inserts degrade the tree

**General**
- Dark and light themes, responsive down to phone width
- Colour-blind-safe palette with text labels on every visual state
- Everything is saved in `localStorage`, so no account is needed
- Optional GitHub sign-in backs your progress up to the cloud and syncs it across devices

</details>

## 🚀 Getting started

Just want to try it? Use the **[live site](https://michalissingh.github.io/CodeCoach/)**. No install needed. To run it locally:

```bash
git clone https://github.com/MichalisSingh/CodeCoach.git
cd CodeCoach
npm install
npm run dev
```

Then open **http://localhost:5173**.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Check that every reference solution passes, every starter template fails, the visualizers sort correctly, and the coach and physics rules behave |

## ⚙️ How it works

```mermaid
flowchart LR
    E[Editor] -->|code| W[Web Worker sandbox]
    W -->|results| J[Judge]
    J --> C[Console panel]
    J --> B[Brackets coach]
    J --> P[(localStorage progress)]
    P --> D[Dashboard and reviews]
```

- **Sandboxed judging:** code runs in a Web Worker, so an infinite loop can't freeze the page. The main thread enforces the time limit and terminates the worker.
- **Visualizers** record each algorithm as a list of frames, which the player steps through.
- **Brackets** decides when to speak with a small set of rules: errors first, then repeated failures, then long pauses, all behind cooldowns.

<details>
<summary><b>Project structure</b></summary>

```
src/
  data/problems.js            Problem bank: descriptions, tests, hints, solutions
  data/mascotLines.js         What Brackets says
  lib/judge.js                Test judging (runs in the worker and in Node for tests)
  lib/runner.js               Spawns the sandboxed worker with a time limit
  lib/review.js               Static "coach review" heuristics
  lib/errorExplainer.js       Plain-English explanations of runtime and syntax errors
  lib/mascotBrain.js          When Brackets speaks up
  lib/companionPhysics.js     Gravity, bounces and throws for Brackets
  lib/stats.js                Streaks, stats, spaced-repetition schedule
  lib/mergeStates.js          Merges two copies of progress (this browser + cloud)
  lib/cloudSync.js            Optional Supabase backup and sync (loaded only when signed in)
  context/                    Progress state + localStorage persistence
  components/home/            Landing page and live demo
  components/workspace/       Editor, problem panel, console, split panes
  components/mascot/          Brackets: figure, speech bubble, companion
  components/visualizer/      Algorithm and data-structure visualizers
  visualizer/                 Step recorders for the sorting algorithms
scripts/verify-problems.mjs   `npm test`
scripts/verify-merge.mjs      `npm test` (merge rules)
supabase/progress.sql         Table and Row Level Security for cloud saving
```

</details>

### Adding a problem

Add an entry to `src/data/problems.js` with `functionName`, `params` (with types), `returns`, `tests` (the first 3 are the public samples) and a `solution`. Then run `npm test`. It fails if the reference solution doesn't pass its tests.

## 🗺️ Roadmap

**Next up:** Python via Pyodide, graph and DP visualizers, a mock-interview mode and optional LLM code review.

## 👤 Author

**Michalis Singh** · [GitHub](https://github.com/MichalisSingh)

## 📄 License

[MIT](LICENSE) © 2026 Michalis Singh

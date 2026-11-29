// Static "coach review" of a solution. These are heuristics — they read the code's
// structure (loop nesting, data structures, recursion, style) rather than executing it.
// Correctness is decided by the test runner; this focuses on efficiency and style.

const COMPLEXITY = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'];

const LOOP_METHODS = new Set(['forEach', 'map', 'filter', 'reduce', 'reduceRight', 'some', 'every', 'find', 'findIndex', 'flatMap']);
const LINEAR_METHODS = new Set(['includes', 'indexOf', 'lastIndexOf', 'splice', 'shift', 'unshift', 'slice', 'concat']);
const SHORT_NAME_OK = new Set(['i', 'j', 'k', 'n', 'm', 'l', 'r', 'x', 'y', 'a', 'b', 'c', 'd', 'p', 'q', 's', 't', '_']);

// Remove comments and string/template contents so keywords inside them don't count.
function stripCode(code) {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') i++;
    } else if (ch === '/' && next === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) {
        if (code[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
    } else if (ch === '"' || ch === "'" || ch === '`') {
      out += ch + ch;
      i++;
      while (i < code.length && code[i] !== ch) {
        if (code[i] === '\\') i++;
        i++;
      }
      i++;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

// Walk tokens tracking which `{}` blocks belong to loops, to find the max nesting depth
// and whether linear-time array operations happen inside loops.
//
// Only `for` loops and array-iteration callbacks add nesting depth. A `while` nested in
// another loop is usually an amortised pointer/stack move (sliding window, monotonic
// stack, two pointers), so on its own it counts as a single linear pass.
function analyzeLoops(src) {
  const tokens = src.match(/[A-Za-z_$][\w$]*|[{}()[\].;]|\S/g) ?? [];
  const blockStack = []; // 'for' | 'while' | null per open `{`
  const pending = []; // { depth, kind }: the next '{' at this paren depth opens a loop body
  let parenDepth = 0;
  let forDepth = 0;
  let anyLoopDepth = 0;
  let maxFor = 0;
  let sawWhile = false;
  let linearInLoop = false;
  let sortInLoop = false;
  let halving = false;

  const enter = (kind) => {
    if (kind === 'for') maxFor = Math.max(maxFor, forDepth + 1);
    else sawWhile = true;
  };

  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t];
    const prev = tokens[t - 1];
    if (tok === 'for' || tok === 'while') {
      const kind = tok === 'for' ? 'for' : 'while';
      pending.push({ depth: parenDepth, kind });
      enter(kind);
    } else if (prev === '.' && LOOP_METHODS.has(tok) && tokens[t + 1] === '(') {
      pending.push({ depth: parenDepth + 1, kind: 'for' });
      enter('for');
    } else if (prev === '.' && LINEAR_METHODS.has(tok) && anyLoopDepth > 0) {
      linearInLoop = true;
    } else if (prev === '.' && tok === 'sort' && anyLoopDepth > 0) {
      sortInLoop = true;
    } else if (tok === '(') {
      parenDepth++;
    } else if (tok === ')') {
      parenDepth--;
      // Drop stale entries, e.g. arrow callbacks with an expression body.
      while (pending.length && pending.at(-1).depth > parenDepth) pending.pop();
    } else if (tok === '{') {
      const top = pending.at(-1);
      const kind = top && top.depth === parenDepth ? top.kind : null;
      if (kind) {
        pending.pop();
        anyLoopDepth++;
        if (kind === 'for') forDepth++;
      }
      blockStack.push(kind);
    } else if (tok === '}') {
      const kind = blockStack.pop();
      if (kind) anyLoopDepth--;
      if (kind === 'for') forDepth--;
    } else if (tok === ';' && pending.length && pending.at(-1).depth === parenDepth) {
      pending.pop(); // body-less loop like `for (...) x++;`
    }
    if (tok === '>>' || (tok === '>' && tokens[t + 1] === '>') || /^(mid|middle)$/.test(tok)) halving = true;
  }
  const maxDepth = Math.max(maxFor, sawWhile ? 1 : 0);
  return { maxDepth, linearInLoop, sortInLoop, halving };
}

// The judge calls the main function from outside, so any call to it in the source is
// recursion. A helper is likely recursive if it's invoked more than once (one external
// call plus at least one self-call).
function findRecursion(src, mainName) {
  const names = new Set([mainName]);
  for (const m of src.matchAll(/function\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of src.matchAll(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/g)) {
    names.add(m[1]);
  }
  for (const name of names) {
    const esc = name.replace(/\$/g, '\\$');
    const calls = src.match(new RegExp(`(?<![\\w$.])${esc}\\s*\\(`, 'g'))?.length ?? 0;
    const decls = src.match(new RegExp(`function\\s+${esc}\\s*\\(`, 'g'))?.length ?? 0;
    const invocations = calls - decls;
    if (name === mainName ? invocations >= 1 : invocations >= 2) return name;
  }
  return null;
}

export function analyzeCode(code, problem) {
  const src = stripCode(code);
  const items = [];
  const add = (kind, title, detail) => items.push({ kind, title, detail });

  const body = src.replace(/\s+/g, '');
  const fnPattern = new RegExp(`function${problem.functionName}\\(([^)]*)\\)\\{\\}`);
  if (body.length < 30 || fnPattern.test(body)) {
    add('warn', 'Not started yet', 'Your function body looks empty. Read the hints if you are not sure where to begin.');
    return { items, estimate: null };
  }

  const { maxDepth, linearInLoop, sortInLoop, halving } = analyzeLoops(src);
  const recursive = findRecursion(src, problem.functionName);
  const usesMap = /new\s+Map\b|new\s+Set\b|=\s*\{\s*\}|Object\.create\(null\)/.test(src);
  const usesSort = /\.sort\s*\(/.test(src);

  // ----- Complexity estimate -----
  let rank;
  if (recursive && maxDepth === 0) rank = 2;
  else if (maxDepth === 0) rank = 0;
  else if (maxDepth === 1 && halving && !linearInLoop) rank = 1;
  else rank = maxDepth === 1 ? 2 : Math.min(5, maxDepth + 2);
  // A linear scan (or sort) inside the innermost loop behaves like one more level.
  if (linearInLoop) rank = Math.min(5, Math.max(rank, maxDepth === 1 ? 4 : maxDepth + 3));
  if (sortInLoop) rank = Math.max(rank, 3);
  if (usesSort && rank < 3) rank = 3;
  const estimate = COMPLEXITY[rank];

  const target = problem.solution?.timeRank;
  if (target != null) {
    if (rank > target) {
      add(
        'warn',
        `Estimated time ${estimate} — optimal is ${problem.solution.time}`,
        maxDepth >= 2
          ? 'Nested loops compare every pair of elements. A hash map or two pointers can often remove the inner loop.'
          : linearInLoop
            ? 'Calls like includes/indexOf/splice/shift scan the whole array, so inside a loop they add a hidden O(n). A Set or Map gives O(1) lookups.'
            : usesSort
              ? 'Sorting costs O(n log n). This problem can be solved without a full sort.'
              : 'There is a faster approach. Check the hints for the key idea.',
      );
    } else {
      add('good', `Estimated time ${estimate}`, `In line with the optimal complexity (${problem.solution.time}).`);
    }
  } else {
    add('info', `Estimated time ${estimate}`, `Reference solution: ${problem.solution.time}.`);
  }

  // ----- Approach notes -----
  if (usesMap) add('good', 'Hash-based lookup', 'Using a Map/Set/object gives O(1) average membership checks.');
  if (recursive) {
    add('info', `Recursion in ${recursive}()`, 'Recursion uses call-stack space proportional to its depth. Very deep inputs can overflow the stack — an iterative version avoids that.');
  }
  if (linearInLoop && target == null) {
    add('warn', 'Linear operation inside a loop', 'includes/indexOf/splice/shift inside a loop are O(n) each. Consider a Set or Map.');
  }

  // ----- Style -----
  if (/\bvar\s/.test(src)) add('info', 'Prefer let/const', '`var` is function-scoped and hoisted, which causes subtle bugs. Use `const` by default and `let` when reassigning.');
  if (/[^=!<>]==[^=]|!=[^=]/.test(src)) add('warn', 'Loose equality', 'Use `===` / `!==` instead of `==` / `!=` to avoid type-coercion surprises.');
  if (/console\.(log|debug)\s*\(/.test(src)) add('info', 'Debug output left in', 'Remove console.log statements before submitting in a real interview setting.');

  const declared = [...src.matchAll(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
  const vague = [...new Set(declared.filter((n) => (n.length === 1 && !SHORT_NAME_OK.has(n)) || /^(temp|tmp|foo|bar|data|thing|stuff|arr2)$/i.test(n)))];
  if (vague.length) add('info', 'Variable naming', `Names like ${vague.map((v) => `\`${v}\``).join(', ')} don't say what they hold. Descriptive names make your reasoning easier to follow.`);

  const lines = code.split('\n').filter((l) => l.trim()).length;
  const hasComments = /\/\/|\/\*/.test(code.replace(/\/\*\*[\s\S]*?\*\//g, ''));
  if (!hasComments && lines > 12) add('info', 'Explain your reasoning', 'A short comment on the key idea (e.g. "map value → index") is what interviewers want to hear out loud.');
  if (lines > 60) add('info', 'Long solution', `${lines} lines — the reference is much shorter. Look for duplicated logic you can simplify.`);

  return { items, estimate };
}

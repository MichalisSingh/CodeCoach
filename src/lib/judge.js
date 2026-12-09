// Pure test-judging logic. Runs inside a Web Worker in the browser (see
// runner.worker.js) and directly in Node for `npm test`.

export class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

export class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

const MAX_NODES = 20000;
const MAX_LOG_LINES = 50;

const toList = (arr) => {
  const dummy = new ListNode();
  let tail = dummy;
  for (const v of arr) {
    tail.next = new ListNode(v);
    tail = tail.next;
  }
  return dummy.next;
};

const fromList = (head) => {
  if (Array.isArray(head)) return head; // be lenient with array returns
  const out = [];
  let node = head;
  while (node) {
    out.push(node.val);
    node = node.next;
    if (out.length > MAX_NODES) throw new Error('Returned linked list appears to contain a cycle.');
  }
  return out;
};

const toTree = (arr) => {
  if (!arr.length || arr[0] == null) return null;
  const root = new TreeNode(arr[0]);
  const queue = [root];
  let i = 1;
  let head = 0;
  while (head < queue.length && i < arr.length) {
    const node = queue[head++];
    const l = arr[i++];
    if (l != null) queue.push((node.left = new TreeNode(l)));
    if (i < arr.length) {
      const r = arr[i++];
      if (r != null) queue.push((node.right = new TreeNode(r)));
    }
  }
  return root;
};

const fromTree = (root) => {
  if (Array.isArray(root)) return root;
  if (!root) return [];
  const out = [];
  const queue = [root];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    if (node) {
      out.push(node.val);
      queue.push(node.left ?? null, node.right ?? null);
    } else {
      out.push(null);
    }
    if (queue.length > MAX_NODES * 2) throw new Error('Returned tree is too large or contains a cycle.');
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
};

// `ListNodeCycle` inputs are written as { values, pos }: the tail links back to node
// `pos` (or to null when pos is -1), so problems can be handed a list with a cycle.
const toCycleList = ({ values, pos }) => {
  const head = toList(values);
  if (pos < 0) return head;
  let tail = head, target = null;
  for (let i = 0; tail; i++) {
    if (i === pos) target = tail;
    if (!tail.next) break;
    tail = tail.next;
  }
  if (tail) tail.next = target;
  return head;
};

const toInput = (value, type) =>
  type === 'ListNode' ? toList(value)
    : type === 'ListNodeCycle' ? toCycleList(value)
    : type === 'TreeNode' ? toTree(value)
    : value;

const fromOutput = (value, type) =>
  type === 'ListNode' ? fromList(value) : type === 'TreeNode' ? fromTree(value) : value;

export function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') return Number.isNaN(a) && Number.isNaN(b);
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => deepEqual(a[k], b[k]));
  }
  return false;
}

const order = (x, y) =>
  typeof x === 'number' && typeof y === 'number' ? x - y : String(JSON.stringify(x)).localeCompare(String(JSON.stringify(y)));

const NORMALIZERS = {
  exact: (v) => v,
  sorted: (v) => (Array.isArray(v) ? [...v].sort(order) : v),
  nestedUnordered: (v) =>
    Array.isArray(v) ? v.map((g) => (Array.isArray(g) ? [...g].sort(order) : g)).sort(order) : v,
};

export function isCorrect(output, expected, compare = 'exact') {
  const norm = NORMALIZERS[compare] ?? NORMALIZERS.exact;
  return deepEqual(norm(output), norm(expected));
}

export function formatValue(value) {
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'function') return `[Function ${value.name || 'anonymous'}]`;
  try {
    const json = JSON.stringify(value, (_, v) => (typeof v === 'bigint' ? `${v}n` : v));
    return json ?? String(value);
  } catch {
    return String(value);
  }
}

const formatLogArg = (a) => (typeof a === 'string' ? a : formatValue(a));

const errorText = (err) => (err && err.name ? `${err.name}: ${err.message}` : String(err));

// new Function() prepends a 2-line header ("function anonymous(console\n) {"), so a
// frame at <anonymous>:N is line N - 2 of the user's code.
const FN_HEADER_LINES = 2;
export function errorLine(err) {
  const m = typeof err?.stack === 'string' && err.stack.match(/<anonymous>:(\d+):\d+/);
  if (!m) return undefined;
  const line = Number(m[1]) - FN_HEADER_LINES;
  return line > 0 ? line : undefined;
}

/**
 * Compile `code`, call `functionName` against each test and report results.
 * Every value in the returned object is serialisable (strings, numbers, booleans).
 */
export function judge({ code, functionName, params, returns, compare, tests }) {
  const started = now();
  let logs = [];
  const sandboxConsole = {};
  for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
    sandboxConsole[level] = (...args) => {
      if (logs.length < MAX_LOG_LINES) logs.push(args.map(formatLogArg).join(' '));
      else if (logs.length === MAX_LOG_LINES) logs.push('… output truncated');
    };
  }

  let fn;
  try {
    // ListNode / TreeNode are exposed as globals (the worker is isolated) rather than
    // parameters, so users who paste their own `class ListNode {}` don't get a
    // "already declared" SyntaxError — their declaration simply shadows ours.
    globalThis.ListNode = ListNode;
    globalThis.TreeNode = TreeNode;
    const factory = new Function(
      'console',
      `${code}\n;return typeof ${functionName} === 'function' ? ${functionName} : undefined;`,
    );
    fn = factory(sandboxConsole);
  } catch (err) {
    const status = err instanceof SyntaxError ? 'Compile Error' : 'Runtime Error';
    return { status, error: errorText(err), line: errorLine(err), passed: 0, total: tests.length, cases: [], runtimeMs: 0, logs };
  }

  if (!fn) {
    return {
      status: 'Compile Error',
      error: `Function "${functionName}" was not found. Keep the function name from the starter code.`,
      passed: 0,
      total: tests.length,
      cases: [],
      runtimeMs: 0,
      logs,
    };
  }

  const setupLogs = logs;
  const cases = [];
  let passed = 0;
  let firstFailure = null;

  for (const test of tests) {
    logs = [];
    const caseStart = now();
    const entry = { pass: false, expected: formatValue(test.expected) };
    try {
      const args = test.args.map((a, i) => toInput(structuredClone(a), params[i]?.type));
      const raw = fn(...args);
      const output = fromOutput(raw, returns);
      entry.output = formatValue(output);
      entry.pass = isCorrect(output, test.expected, compare);
    } catch (err) {
      entry.error = errorText(err);
      entry.line = errorLine(err);
    }
    entry.ms = round(now() - caseStart);
    entry.logs = logs;
    if (entry.pass) passed++;
    else if (!firstFailure) firstFailure = entry;
    cases.push(entry);
  }

  let status = 'Accepted';
  if (firstFailure) status = firstFailure.error ? 'Runtime Error' : 'Wrong Answer';

  return {
    status,
    error: firstFailure?.error,
    line: firstFailure?.line,
    passed,
    total: tests.length,
    cases,
    runtimeMs: round(now() - started),
    logs: setupLogs,
  };
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const round = (ms) => Math.round(ms * 100) / 100;

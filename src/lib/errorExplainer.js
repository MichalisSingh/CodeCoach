// Hand-written explanations for common JavaScript mistakes, keyed by pattern.
// Research (Santos & Becker 2024) found curated explanations beat generic/LLM rewording
// for novices, so each one is short, concrete and ends with something to check.
//
// explainResult(result) -> { kind, text, line } | null

const RUNTIME_PATTERNS = [
  {
    kind: 'read-undefined',
    re: /Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))?/,
    text: (m) =>
      `You read .${m[2] ?? 'something'} from ${m[1]}. Often that's an index past the end of an array, or a node that's null at the edge of a list or tree.`,
  },
  {
    kind: 'set-undefined',
    re: /Cannot set propert(?:y|ies) of (undefined|null)/,
    text: (m) => `You assigned onto ${m[1]}. Is the object or array created before you write to it?`,
  },
  {
    kind: 'not-function',
    re: /([\w$.[\]]+) is not a function/,
    text: (m) =>
      `${m[1]} isn't a function. Check the spelling, and that the method exists on that type (Map and Set use .has()/.get(), arrays use .includes()).`,
  },
  {
    kind: 'not-defined',
    re: /([\w$]+) is not defined/,
    text: (m) => `${m[1]} was never declared. A typo, or a variable declared inside a block and used outside it?`,
  },
  {
    kind: 'const-assign',
    re: /Assignment to constant variable/,
    text: () => 'You reassigned a const. Use let for values that change, like counters and pointers.',
  },
  {
    kind: 'stack-overflow',
    re: /Maximum call stack size exceeded/,
    text: () => "Infinite recursion. Your base case never triggers, or the recursive call doesn't shrink the input.",
  },
  {
    kind: 'not-iterable',
    re: /is not iterable/,
    text: () => 'You looped with for...of over something that isn\'t iterable. For objects, use Object.keys() or Object.entries().',
  },
  {
    kind: 'invalid-length',
    re: /Invalid array length/,
    text: () => 'An array was created with a negative or huge length. Check the size calculation.',
  },
  {
    kind: 'cycle',
    re: /appears to contain a cycle|contains a cycle/,
    text: () => "Your returned list loops back on itself. When re-linking nodes, make sure the old tail's next ends up null.",
  },
];

const SYNTAX_PATTERNS = [
  {
    kind: 'syntax-eof',
    re: /Unexpected end of input/,
    text: () => 'Syntax error: a { or ( was opened but never closed. Count your brackets near the end.',
  },
  {
    kind: 'syntax-token',
    re: /Unexpected token '?([^'\s]*)'?/,
    text: (m) => `Syntax error near "${m[1] || '?'}". Usually a missing bracket, parenthesis or comma just before it.`,
  },
  {
    kind: 'syntax-redeclare',
    re: /Identifier '([^']+)' has already been declared/,
    text: (m) => `${m[1]} is declared twice in the same scope. Rename one, or reuse the first variable.`,
  },
  {
    kind: 'missing-fn',
    re: /was not found\. Keep the function name/,
    text: () => "I can't find the function the tests call. Keep the name from the starter code.",
  },
];

const typeName = (s) => {
  if (s === 'undefined' || s === 'null') return s;
  if (s.startsWith('"')) return 'string';
  if (s.startsWith('[')) return 'array';
  if (s.startsWith('{')) return 'object';
  if (s === 'true' || s === 'false') return 'boolean';
  if (!Number.isNaN(Number(s))) return 'number';
  return 'value';
};

const arrLen = (s) => {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.length : null;
  } catch {
    return null;
  }
};

function explainWrongAnswer(c) {
  if (!c || c.output == null) return null;
  if (c.output === 'undefined') {
    return { kind: 'returned-undefined', text: 'Your function returned undefined. Is there a return on every path, including the end of the function?' };
  }
  const got = typeName(c.output);
  const want = typeName(c.expected);
  if (got !== want && got !== 'value' && want !== 'value') {
    return { kind: 'wrong-type', text: `You returned a ${got} but the test expects a ${want}.` };
  }
  const gl = arrLen(c.output);
  const wl = arrLen(c.expected);
  if (gl != null && wl != null && Math.abs(gl - wl) === 1) {
    return { kind: 'off-by-one', text: `Your array has ${gl} items, expected ${wl}. Classic off-by-one: check your loop bounds (< vs <=).` };
  }
  return null;
}

export function explainResult(result) {
  if (!result) return null;
  if (result.status === 'Time Limit Exceeded') {
    return {
      kind: 'timeout',
      text: "Your code didn't finish in time. Look for a while loop whose variables never change, or a nested loop that's too slow.",
    };
  }
  const err = result.error ?? '';
  const patterns = result.status === 'Compile Error' ? SYNTAX_PATTERNS : [...RUNTIME_PATTERNS, ...SYNTAX_PATTERNS];
  if (err) {
    for (const p of patterns) {
      const m = err.match(p.re);
      if (m) return { kind: p.kind, text: p.text(m), line: result.line };
    }
    if (result.status === 'Runtime Error' || result.status === 'Compile Error') {
      return { kind: 'other-error', text: `${err.split(':')[0]} thrown. Read the message in the Result tab.`, line: result.line };
    }
  }
  if (result.status === 'Wrong Answer') {
    return explainWrongAnswer(result.cases?.find((c) => !c.pass));
  }
  return null;
}

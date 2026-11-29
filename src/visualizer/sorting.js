// Sorting algorithms that record every step as a "frame" so the visualizer can play,
// pause and scrub backwards. Items carry a stable `id` so bars can animate as they move.
//
// frame = {
//   items:    [{ id, value }] in current order
//   states:   { index: 'compare' | 'swap' | 'pivot' | 'sorted' }
//   pointers: { index: 'i' | 'j' | 'min' | ... }   (text labels — never rely on colour alone)
//   range:    [lo, hi] | null                         (active sub-array)
//   line:     index into the algorithm's pseudocode
//   message:  narration for this step
//   comparisons, writes
// }

function makeRecorder(values) {
  const items = values.map((value, id) => ({ id, value }));
  const frames = [];
  const sorted = new Set();
  const r = {
    items,
    sorted,
    comparisons: 0,
    writes: 0,
    snap(line, message, { states = {}, pointers = {}, range = null } = {}) {
      const s = {};
      for (const i of sorted) s[i] = 'sorted';
      Object.assign(s, states);
      frames.push({ items: items.slice(), states: s, pointers, range, line, message, comparisons: r.comparisons, writes: r.writes });
    },
    v: (i) => items[i].value,
    swap(i, j) {
      [items[i], items[j]] = [items[j], items[i]];
      r.writes++;
    },
    finish() {
      for (let i = 0; i < items.length; i++) sorted.add(i);
      r.snap(-1, `Done! The array is sorted using ${r.comparisons} comparisons and ${r.writes} writes.`);
      return frames;
    },
  };
  r.snap(-1, 'Press play or step forward to start.');
  return r;
}

function bubbleSort(values) {
  const r = makeRecorder(values);
  const n = values.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      r.comparisons++;
      r.snap(2, `Compare ${r.v(j)} and ${r.v(j + 1)}.`, { states: { [j]: 'compare', [j + 1]: 'compare' }, pointers: { [j]: 'j', [j + 1]: 'j+1' } });
      if (r.v(j) > r.v(j + 1)) {
        r.swap(j, j + 1);
        swapped = true;
        r.snap(3, `${r.v(j + 1)} > ${r.v(j)}, so swap them — the larger value bubbles right.`, { states: { [j]: 'swap', [j + 1]: 'swap' }, pointers: { [j]: 'j', [j + 1]: 'j+1' } });
      }
    }
    r.sorted.add(n - i - 1);
    r.snap(4, `${r.v(n - i - 1)} has bubbled to its final position.`);
    if (!swapped) {
      r.snap(5, 'No swaps in this pass — the array is already sorted, so we can stop early.');
      break;
    }
  }
  return r.finish();
}

function selectionSort(values) {
  const r = makeRecorder(values);
  const n = values.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    r.snap(1, `Find the smallest value in positions ${i}…${n - 1}. Start with ${r.v(i)}.`, { states: { [i]: 'pivot' }, pointers: { [i]: 'i,min' } });
    for (let j = i + 1; j < n; j++) {
      r.comparisons++;
      r.snap(3, `Is ${r.v(j)} smaller than the current minimum ${r.v(min)}?`, {
        states: { [min]: 'pivot', [j]: 'compare' },
        pointers: { [i]: i === min ? 'i,min' : 'i', [min]: min === i ? 'i,min' : 'min', [j]: 'j' },
      });
      if (r.v(j) < r.v(min)) {
        min = j;
        r.snap(4, `Yes — ${r.v(min)} is the new minimum.`, { states: { [min]: 'pivot' }, pointers: { [i]: 'i', [min]: 'min' } });
      }
    }
    if (min !== i) {
      r.swap(i, min);
      r.snap(5, `Swap the minimum ${r.v(i)} into position ${i}.`, { states: { [i]: 'swap', [min]: 'swap' }, pointers: { [i]: 'i', [min]: 'min' } });
    }
    r.sorted.add(i);
    r.snap(5, `Position ${i} is final.`);
  }
  return r.finish();
}

function insertionSort(values) {
  const r = makeRecorder(values);
  const n = values.length;
  for (let i = 1; i < n; i++) {
    let j = i;
    r.snap(1, `Take ${r.v(i)} and insert it into the sorted part on the left.`, { states: { [i]: 'pivot' }, pointers: { [i]: 'key' }, range: [0, i] });
    while (j > 0) {
      r.comparisons++;
      r.snap(2, `Is ${r.v(j - 1)} > ${r.v(j)}?`, { states: { [j - 1]: 'compare', [j]: 'pivot' }, pointers: { [j]: 'key', [j - 1]: 'j' }, range: [0, i] });
      if (r.v(j - 1) <= r.v(j)) break;
      r.swap(j - 1, j);
      j--;
      r.snap(3, `Yes — shift ${r.v(j + 1)} one place right.`, { states: { [j]: 'pivot', [j + 1]: 'swap' }, pointers: { [j]: 'key' }, range: [0, i] });
    }
    r.snap(5, `${r.v(j)} is in place. The first ${i + 1} values are sorted relative to each other.`, { range: [0, i] });
  }
  return r.finish();
}

function mergeSort(values) {
  const r = makeRecorder(values);
  const items = r.items;

  const sort = (lo, hi) => {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    r.snap(2, `Split [${lo}…${hi}] into [${lo}…${mid}] and [${mid + 1}…${hi}].`, { range: [lo, hi], pointers: { [lo]: 'lo', [mid]: 'mid', [hi]: 'hi' } });
    sort(lo, mid);
    sort(mid + 1, hi);

    const left = items.slice(lo, mid + 1);
    const right = items.slice(mid + 1, hi + 1);
    const merged = [];
    let i = 0;
    let j = 0;
    // The segment is always: merged-so-far, then remaining left, then remaining right.
    const layout = () => items.splice(lo, hi - lo + 1, ...merged, ...left.slice(i), ...right.slice(j));
    while (i < left.length && j < right.length) {
      const li = lo + merged.length;
      const ri = lo + merged.length + (left.length - i);
      r.comparisons++;
      r.snap(4, `Merge: compare ${left[i].value} (left) with ${right[j].value} (right).`, {
        states: { [li]: 'compare', [ri]: 'compare' },
        pointers: { [li]: 'L', [ri]: 'R' },
        range: [lo, hi],
      });
      merged.push(left[i].value <= right[j].value ? left[i++] : right[j++]);
      layout();
      r.writes++;
      const k = lo + merged.length - 1;
      r.snap(5, `Take the smaller value, ${items[k].value}.`, { states: { [k]: 'swap' }, pointers: { [k]: 'k' }, range: [lo, hi] });
    }
    if (i < left.length || j < right.length) {
      merged.push(...left.slice(i), ...right.slice(j));
      r.writes += left.length - i + right.length - j;
      i = left.length;
      j = right.length;
      layout();
      r.snap(6, 'Copy the remaining values — they are already in order.', { range: [lo, hi] });
    }
  };

  sort(0, items.length - 1);
  return r.finish();
}

function quickSort(values) {
  const r = makeRecorder(values);

  const sort = (lo, hi) => {
    if (lo > hi) return;
    if (lo === hi) {
      r.sorted.add(lo);
      r.snap(1, `A single element (${r.v(lo)}) is already sorted.`, { range: [lo, hi] });
      return;
    }
    const pivot = r.v(hi);
    let i = lo;
    r.snap(2, `Partition [${lo}…${hi}] around the pivot ${pivot} (last element).`, { states: { [hi]: 'pivot' }, pointers: { [hi]: 'pivot', [lo]: 'i' }, range: [lo, hi] });
    for (let j = lo; j < hi; j++) {
      r.comparisons++;
      r.snap(4, `Is ${r.v(j)} < pivot ${pivot}?`, {
        states: { [hi]: 'pivot', [j]: 'compare' },
        pointers: { [hi]: 'pivot', [i]: i === j ? 'i,j' : 'i', [j]: i === j ? 'i,j' : 'j' },
        range: [lo, hi],
      });
      if (r.v(j) < pivot) {
        if (i !== j) {
          r.swap(i, j);
          r.snap(5, `Yes — move ${r.v(i)} into the "smaller" side at position ${i}.`, {
            states: { [hi]: 'pivot', [i]: 'swap', [j]: 'swap' },
            pointers: { [hi]: 'pivot', [i]: 'i', [j]: 'j' },
            range: [lo, hi],
          });
        }
        i++;
      }
    }
    if (i !== hi) r.swap(i, hi);
    r.sorted.add(i);
    r.snap(6, `Place the pivot ${r.v(i)} at position ${i}: everything left is smaller, everything right is larger.`, {
      states: { [i]: 'swap' },
      pointers: { [i]: 'pivot' },
      range: [lo, hi],
    });
    sort(lo, i - 1);
    sort(i + 1, hi);
  };

  sort(0, r.items.length - 1);
  return r.finish();
}

function heapSort(values) {
  const r = makeRecorder(values);
  const n = values.length;

  const siftDown = (start, size) => {
    let i = start;
    for (;;) {
      const l = 2 * i + 1;
      const rt = l + 1;
      let largest = i;
      if (l < size) {
        r.comparisons++;
        if (r.v(l) > r.v(largest)) largest = l;
      }
      if (rt < size) {
        r.comparisons++;
        if (r.v(rt) > r.v(largest)) largest = rt;
      }
      const states = { [i]: 'pivot' };
      const pointers = { [i]: 'parent' };
      if (l < size) {
        states[l] = 'compare';
        pointers[l] = 'left';
      }
      if (rt < size) {
        states[rt] = 'compare';
        pointers[rt] = 'right';
      }
      r.snap(4, `Sift down: compare ${r.v(i)} with its children${l < size ? ` (${[l, rt].filter((c) => c < size).map(r.v).join(', ')})` : ''}.`, { states, pointers, range: [0, size - 1] });
      if (largest === i) return;
      r.swap(i, largest);
      r.snap(5, `${r.v(i)} is larger than its parent — swap so the max stays on top.`, { states: { [i]: 'swap', [largest]: 'swap' }, range: [0, size - 1] });
      i = largest;
    }
  };

  r.snap(0, 'Phase 1: rearrange the array into a max-heap (every parent ≥ its children).');
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n);
  r.snap(0, `Max-heap built. The largest value, ${r.v(0)}, is at the root (index 0).`, { states: { 0: 'pivot' }, pointers: { 0: 'root' } });
  for (let end = n - 1; end > 0; end--) {
    r.swap(0, end);
    r.sorted.add(end);
    r.snap(2, `Phase 2: move the max (${r.v(end)}) to the end, then repair the heap.`, { states: { 0: 'swap', [end]: 'swap' } });
    siftDown(0, end);
  }
  r.sorted.add(0);
  return r.finish();
}

export const SORTING_ALGORITHMS = [
  {
    id: 'bubble',
    name: 'Bubble Sort',
    run: bubbleSort,
    stable: true,
    complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
    summary: 'Repeatedly swap adjacent out-of-order pairs. After each pass the largest remaining value has "bubbled" to the end.',
    pseudocode: [
      'for i from 0 to n − 2:',
      '  for j from 0 to n − i − 2:',
      '    if a[j] > a[j + 1]:',
      '      swap(a[j], a[j + 1])',
      '  a[n − i − 1] is in place',
      '  if no swaps this pass: stop',
    ],
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    run: selectionSort,
    stable: false,
    complexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
    summary: 'Find the smallest remaining value and swap it to the front. Always does ~n²/2 comparisons, but at most n swaps.',
    pseudocode: [
      'for i from 0 to n − 2:',
      '  min = i',
      '  for j from i + 1 to n − 1:',
      '    if a[j] < a[min]:',
      '      min = j',
      '  swap(a[i], a[min])',
    ],
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    run: insertionSort,
    stable: true,
    complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
    summary: 'Grow a sorted prefix by inserting each new value into place, like sorting playing cards in your hand. Very fast on nearly-sorted data.',
    pseudocode: [
      'for i from 1 to n − 1:',
      '  key = a[i]; j = i − 1',
      '  while j ≥ 0 and a[j] > key:',
      '    a[j + 1] = a[j]',
      '    j = j − 1',
      '  a[j + 1] = key',
    ],
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    run: mergeSort,
    stable: true,
    complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
    summary: 'Divide and conquer: split in half, sort each half recursively, then merge the two sorted halves. Guaranteed O(n log n).',
    pseudocode: [
      'mergeSort(lo, hi):',
      '  if lo ≥ hi: return',
      '  mid = (lo + hi) / 2; split',
      '  mergeSort(lo, mid); mergeSort(mid + 1, hi)',
      '  merge: compare left[i], right[j]',
      '    write the smaller into a[k++]',
      '  copy any leftovers',
    ],
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    run: quickSort,
    stable: false,
    complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' },
    summary: 'Pick a pivot, partition smaller values to its left and larger to its right, then recurse. Fast in practice; worst case on already-sorted input with this pivot choice.',
    pseudocode: [
      'quickSort(lo, hi):',
      '  if lo ≥ hi: return',
      '  pivot = a[hi]; i = lo',
      '  for j from lo to hi − 1:',
      '    if a[j] < pivot:',
      '      swap(a[i], a[j]); i++',
      '  swap(a[i], a[hi])  // pivot final',
      '  quickSort(lo, i − 1); quickSort(i + 1, hi)',
    ],
  },
  {
    id: 'heap',
    name: 'Heap Sort',
    run: heapSort,
    stable: false,
    complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' },
    summary: 'Build a max-heap in the array, then repeatedly swap the root (the max) to the end and sift the new root down.',
    pseudocode: [
      'build max-heap: siftDown(i) for i = n/2 − 1 … 0',
      'for end from n − 1 down to 1:',
      '  swap(a[0], a[end])  // max to the end',
      '  siftDown(0, end)',
      'siftDown(i): largest of i, 2i+1, 2i+2',
      '  if a child is larger: swap, continue there',
    ],
  },
];

// ---- Input generators ----
const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

export const PRESETS = [
  { id: 'random', label: 'Random', make: (n) => Array.from({ length: n }, () => rand(5, 99)) },
  {
    id: 'nearly',
    label: 'Nearly sorted',
    make: (n) => {
      const a = Array.from({ length: n }, (_, i) => Math.round(5 + (i * 94) / Math.max(1, n - 1)));
      for (let k = 0; k < Math.max(1, n >> 3); k++) {
        const i = rand(0, n - 2);
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
      }
      return a;
    },
  },
  { id: 'reversed', label: 'Reversed', make: (n) => Array.from({ length: n }, (_, i) => Math.round(99 - (i * 94) / Math.max(1, n - 1))) },
  { id: 'few', label: 'Few unique', make: (n) => Array.from({ length: n }, () => [20, 45, 70, 95][rand(0, 3)]) },
];

export function parseCustomInput(text, maxLen = 40) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length < 2) return { error: 'Enter at least 2 numbers separated by commas.' };
  if (parts.length > maxLen) return { error: `Use at most ${maxLen} numbers.` };
  const nums = parts.map(Number);
  if (nums.some((x) => !Number.isFinite(x) || x < 0 || x > 999)) return { error: 'Use whole numbers between 0 and 999.' };
  return { values: nums.map(Math.round) };
}

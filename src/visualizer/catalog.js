export const VISUALIZERS = [
  { id: 'sorting', name: 'Sorting', tagline: 'Bubble, insertion, merge, quick, heap…' },
  { id: 'binary-search', name: 'Binary Search', tagline: 'Halve the search space each step' },
  { id: 'stack-queue', name: 'Stack & Queue', tagline: 'LIFO vs FIFO, hands-on' },
  { id: 'bst', name: 'Binary Search Tree', tagline: 'Insert, search, traverse' },
];

// Which visualizer helps with each problem topic.
export const TOPIC_VISUALIZER = {
  'Binary Search': 'binary-search',
  Stack: 'stack-queue',
  Trees: 'bst',
  Intervals: 'sorting',
  'Two Pointers': 'sorting',
};

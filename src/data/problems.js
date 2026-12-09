// Problem bank.
//
// Each problem is executable: `functionName`, `params` and `returns` describe the
// signature the user implements, and `tests` are run in a sandboxed Web Worker.
// The first SAMPLE_COUNT tests are the "Run" samples; "Submit" runs all of them.
//
// Param/return types `ListNode` and `TreeNode` are converted automatically from the
// LeetCode-style array notation used in tests (e.g. [1,2,3] or [3,9,20,null,null,15,7]).
// Input-only type `ListNodeCycle` is written as { values: [3,2,0,-4], pos: 1 }: the tail links
// back to node `pos` (-1 = no cycle). The user sees it as a plain `ListNode`.
//
// `compare` controls how output is checked:
//   exact           deep equality (default)
//   sorted          order of a flat array doesn't matter
//   nestedUnordered order of groups and of items inside each group doesn't matter
//
// Every reference solution is verified against its tests by `npm test`.

export const SAMPLE_COUNT = 3;

export const TOPICS = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Stack',
  'Binary Search',
  'Linked List',
  'Trees',
  'Graphs',
  'Intervals',
  'Greedy',
  'Dynamic Programming',
  'Bit Manipulation',
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const RAW_PROBLEMS = [
  // ======================= ARRAYS & HASHING =======================
  {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['Array', 'Hash Table'],
    description:
      'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input has **exactly one solution**, and you may not use the same element twice. You can return the answer in any order.',
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] == 9, so we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists'],
    hints: [
      'Think about what data structure allows you to check if a number exists in constant time.',
      "As you iterate through the array, you can store each number you've seen along with its index.",
      "For each number, calculate its complement (target - current number), then check whether you've already seen that complement.",
    ],
    functionName: 'twoSum',
    params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
    returns: 'number[]',
    compare: 'sorted',
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[1, 5, 3, 7], 12], expected: [1, 3] },
      { args: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
    ],
    solution: {
      approach:
        'Walk the array once while keeping a hash map from value to index. For each number, the partner we need is `target - num`. If that partner is already in the map we have our pair; otherwise record the current number and keep going.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function twoSum(nums, target) {
  const seen = new Map(); // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    },
  },
  {
    id: 6,
    title: 'Contains Duplicate',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['Array', 'Hash Table', 'Set'],
    description:
      'Given an integer array `nums`, return `true` if any value appears **at least twice** in the array, and return `false` if every element is distinct.',
    examples: [
      { input: 'nums = [1,2,3,1]', output: 'true' },
      { input: 'nums = [1,2,3,4]', output: 'false' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    hints: [
      'Think about a data structure that stores unique elements and checks membership in O(1) time.',
      'A Set is perfect for this. As you iterate through the array, add each number to the Set.',
      "Before adding, check whether the number is already in the Set. If it is, you've found a duplicate.",
    ],
    functionName: 'containsDuplicate',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'boolean',
    tests: [
      { args: [[1, 2, 3, 1]], expected: true },
      { args: [[1, 2, 3, 4]], expected: false },
      { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
      { args: [[7]], expected: false },
      { args: [[-1, 5, -1]], expected: true },
    ],
    solution: {
      approach:
        'Keep a Set of values seen so far. The first time we meet a value that is already in the Set, return `true`. If we finish the loop, every value was distinct.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function containsDuplicate(nums) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}`,
    },
  },
  {
    id: 10,
    title: 'Valid Anagram',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['String', 'Hash Table', 'Counting'],
    description:
      'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.\n\nAn **anagram** is a word formed by rearranging the letters of another word, using all the original letters exactly once.',
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true' },
      { input: 's = "rat", t = "car"', output: 'false' },
    ],
    constraints: ['1 <= s.length, t.length <= 5 * 10^4', 's and t consist of lowercase English letters.'],
    hints: [
      'If the lengths of the two strings differ, they cannot be anagrams.',
      "You could sort both strings and compare them. This works but isn't the most efficient.",
      'Better: count the frequency of each character in `s`, then decrement for each character in `t`. Every count must end at zero.',
    ],
    functionName: 'isAnagram',
    params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
    returns: 'boolean',
    tests: [
      { args: ['anagram', 'nagaram'], expected: true },
      { args: ['rat', 'car'], expected: false },
      { args: ['a', 'ab'], expected: false },
      { args: ['aacc', 'ccac'], expected: false },
      { args: ['listen', 'silent'], expected: true },
    ],
    solution: {
      approach:
        'Anagrams have identical character counts. Count each character of `s` up and each character of `t` down; if any count is non-zero at the end (or the lengths differ) the strings are not anagrams.',
      time: 'O(n)',
      space: 'O(1) — at most 26 letters',
      timeRank: 2,
      code: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = new Map();
  for (let i = 0; i < s.length; i++) {
    count.set(s[i], (count.get(s[i]) ?? 0) + 1);
    count.set(t[i], (count.get(t[i]) ?? 0) - 1);
  }
  for (const c of count.values()) if (c !== 0) return false;
  return true;
}`,
    },
  },
  {
    id: 12,
    title: 'Group Anagrams',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    tags: ['String', 'Hash Table', 'Sorting'],
    description:
      'Given an array of strings `strs`, group the **anagrams** together. You can return the answer in any order.',
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { input: 'strs = [""]', output: '[[""]]' },
      { input: 'strs = ["a"]', output: '[["a"]]' },
    ],
    constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100', 'strs[i] consists of lowercase English letters.'],
    hints: [
      "Anagrams have the same characters when sorted. For example, 'eat' and 'tea' both become 'aet'.",
      'Use a hash map where the key is a canonical form of the word and the value is the list of words sharing it.',
      'Iterate once, compute each word\'s key, and push the word into its group. Return the map\'s values.',
    ],
    functionName: 'groupAnagrams',
    params: [{ name: 'strs', type: 'string[]' }],
    returns: 'string[][]',
    compare: 'nestedUnordered',
    tests: [
      { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] },
      { args: [['']], expected: [['']] },
      { args: [['a']], expected: [['a']] },
      { args: [['ab', 'ba', 'abc']], expected: [['ab', 'ba'], ['abc']] },
      { args: [['', '', 'b']], expected: [['', ''], ['b']] },
    ],
    solution: {
      approach:
        'Map every word to a canonical key — its letters sorted — and bucket words by that key. All words in a bucket are anagrams of each other.',
      time: 'O(n · k log k) for n words of length k',
      space: 'O(n · k)',
      code: `function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const key = [...word].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}`,
    },
  },
  {
    id: 14,
    title: 'Top K Frequent Elements',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    tags: ['Array', 'Hash Table', 'Bucket Sort', 'Heap'],
    description:
      'Given an integer array `nums` and an integer `k`, return the `k` most frequent elements. You may return the answer in **any order**.\n\nIt is guaranteed that the answer is unique.',
    examples: [
      { input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1,2]' },
      { input: 'nums = [1], k = 1', output: '[1]' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'k is in the range [1, number of unique elements]', 'The answer is unique.'],
    hints: [
      'Start by counting how many times each number appears.',
      'Sorting the counts works in O(n log n). Can you avoid a full sort?',
      'Bucket sort: create buckets indexed by frequency (0..n). Walk the buckets from highest frequency down, collecting numbers until you have k.',
    ],
    functionName: 'topKFrequent',
    params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
    returns: 'number[]',
    compare: 'sorted',
    tests: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { args: [[1], 1], expected: [1] },
      { args: [[4, 4, 4, 5, 5, 6, 6, 6, 6], 2], expected: [4, 6] },
      { args: [[1, 2], 2], expected: [1, 2] },
      { args: [[-1, -1, 3, 3, 3, 2], 1], expected: [3] },
    ],
    solution: {
      approach:
        'Count frequencies with a map, then place each number into a bucket indexed by its frequency. Scanning buckets from the highest frequency down yields the top k without sorting.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function topKFrequent(nums, k) {
  const count = new Map();
  for (const n of nums) count.set(n, (count.get(n) ?? 0) + 1);

  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, freq] of count) buckets[freq].push(num);

  const result = [];
  for (let f = buckets.length - 1; f > 0 && result.length < k; f--) {
    result.push(...buckets[f]);
  }
  return result.slice(0, k);
}`,
    },
  },
  {
    id: 8,
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    tags: ['Array', 'Prefix Sum'],
    description:
      'Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`.\n\nYou must write an algorithm that runs in **O(n)** time and **without using the division operation**.',
    examples: [
      { input: 'nums = [1,2,3,4]', output: '[24,12,8,6]' },
      { input: 'nums = [-1,1,0,-3,3]', output: '[0,0,9,0,0]' },
    ],
    constraints: ['2 <= nums.length <= 10^5', '-30 <= nums[i] <= 30', 'The product of any prefix or suffix fits in a 32-bit integer.'],
    hints: [
      'Think about the products to the left and to the right of each index separately.',
      'First pass: for every index, compute the product of all elements to its left.',
      'Second pass (right to left): multiply in a running product of the elements to the right. You only need O(1) extra space besides the output.',
    ],
    functionName: 'productExceptSelf',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number[]',
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { args: [[2, 3]], expected: [3, 2] },
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[5, 1, 2]], expected: [2, 10, 5] },
    ],
    solution: {
      approach:
        'answer[i] = (product of everything left of i) × (product of everything right of i). Fill `answer` with prefix products in one pass, then sweep from the right keeping a running suffix product.',
      time: 'O(n)',
      space: 'O(1) extra (output excluded)',
      timeRank: 2,
      code: `function productExceptSelf(nums) {
  const n = nums.length;
  const answer = new Array(n).fill(1);
  for (let i = 1; i < n; i++) answer[i] = answer[i - 1] * nums[i - 1];
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    answer[i] *= suffix;
    suffix *= nums[i];
  }
  return answer;
}`,
    },
  },
  {
    id: 31,
    title: 'FizzBuzz',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['Math', 'String', 'Simulation', 'Intern Classic'],
    description:
      'Given a whole number `n`, return an array of strings describing the numbers from `1` up to `n`, in order.\n\nFor a number divisible by both 3 and 5, write `"FizzBuzz"`. For one divisible only by 3, write `"Fizz"`. For one divisible only by 5, write `"Buzz"`. Every other number is written as itself in string form, so 7 becomes `"7"`.',
    examples: [
      { input: 'n = 3', output: '["1","2","Fizz"]' },
      { input: 'n = 5', output: '["1","2","Fizz","4","Buzz"]' },
      {
        input: 'n = 15',
        output: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]',
        explanation: '15 is divisible by both 3 and 5, so it becomes "FizzBuzz".',
      },
    ],
    constraints: ['1 <= n <= 10^4'],
    hints: [
      'Loop from 1 to n and decide what to add for each number. The `%` operator tells you whether one number divides another evenly.',
      'The order of your checks matters. 15 is divisible by 3 as well, so if you test for 3 first you never reach the "FizzBuzz" case.',
      'Test the "both" case first (divisible by 15), then 3, then 5, and fall back to `String(i)`.',
    ],
    functionName: 'fizzBuzz',
    params: [{ name: 'n', type: 'number' }],
    returns: 'string[]',
    tests: [
      { args: [3], expected: ['1', '2', 'Fizz'] },
      { args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      { args: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
      { args: [1], expected: ['1'] },
      { args: [2], expected: ['1', '2'] },
      { args: [6], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz'] },
      { args: [10], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz'] },
    ],
    solution: {
      approach:
        'Build the answer in one pass from 1 to n. Check the combined case first (divisible by 15, which means divisible by both 3 and 5), then 3, then 5. Anything else becomes its string form. Each number takes constant work.',
      time: 'O(n)',
      space: 'O(1) besides the output',
      timeRank: 2,
      code: `function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push('FizzBuzz'); // divisible by 3 and 5
    else if (i % 3 === 0) out.push('Fizz');
    else if (i % 5 === 0) out.push('Buzz');
    else out.push(String(i));
  }
  return out;
}`,
    },
  },
  {
    id: 32,
    title: 'Roman to Integer',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['String', 'Hash Table', 'Math', 'Intern Classic'],
    description:
      'Roman numerals are written with seven letters: `I` = 1, `V` = 5, `X` = 10, `L` = 50, `C` = 100, `D` = 500 and `M` = 1000. Normally the letters go from largest to smallest and you add them up, so `XII` is 12 and `LXV` is 65.\n\nThere is one twist: when a smaller letter sits **directly before** a larger one, it is subtracted instead of added. Only six pairs work this way: `IV` (4), `IX` (9), `XL` (40), `XC` (90), `CD` (400) and `CM` (900).\n\nGiven a valid numeral `s`, return the number it stands for.',
    examples: [
      { input: 's = "III"', output: '3' },
      { input: 's = "LVIII"', output: '58', explanation: 'L = 50, V = 5 and III = 3.' },
      { input: 's = "MCMXCIV"', output: '1994', explanation: 'M = 1000, CM = 900, XC = 90 and IV = 4.' },
    ],
    constraints: ['1 <= s.length <= 15', 's contains only the letters I, V, X, L, C, D and M', 's is a valid Roman numeral between 1 and 3999'],
    hints: [
      'Start with a lookup table from each letter to its value.',
      'Most letters are simply added. To decide whether a letter should be subtracted instead, which neighbouring letter do you need to look at?',
      'Walk from left to right. If the current letter is worth less than the one after it, subtract it; otherwise add it.',
    ],
    functionName: 'romanToInt',
    params: [{ name: 's', type: 'string' }],
    returns: 'number',
    tests: [
      { args: ['III'], expected: 3 },
      { args: ['LVIII'], expected: 58 },
      { args: ['MCMXCIV'], expected: 1994 },
      { args: ['I'], expected: 1 },
      { args: ['IV'], expected: 4 },
      { args: ['IX'], expected: 9 },
      { args: ['XL'], expected: 40 },
      { args: ['XC'], expected: 90 },
      { args: ['CD'], expected: 400 },
      { args: ['CM'], expected: 900 },
      { args: ['XLIX'], expected: 49 },
      { args: ['CDXLIV'], expected: 444 },
      { args: ['MMMCMXCIX'], expected: 3999 },
    ],
    solution: {
      approach:
        'Look up each letter\'s value and compare it with the letter to its right. A letter worth less than its right neighbour is one of the subtractive pairs (like the `I` in `IV`), so subtract it; otherwise add it. The last letter is always added.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function romanToInt(s) {
  const value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const current = value[s[i]];
    const next = value[s[i + 1]] ?? 0;
    // a smaller letter before a larger one is subtracted (IV, CM, ...)
    total += current < next ? -current : current;
  }
  return total;
}`,
    },
  },
  {
    id: 33,
    title: 'First Unique Character',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['String', 'Hash Table', 'Counting', 'Intern Classic'],
    description:
      'Given a string `s`, find the first character that appears **exactly once** in the whole string and return its index. If every character repeats, return `-1`.',
    examples: [
      { input: 's = "swiss"', output: '1', explanation: '"s" appears three times, but "w" appears only once and comes first.' },
      { input: 's = "level"', output: '2' },
      { input: 's = "aabb"', output: '-1' },
    ],
    constraints: ['1 <= s.length <= 10^5', 's consists of lowercase English letters'],
    hints: [
      'For each character you need to know how often it appears in the **whole** string, not just in the part you have seen so far.',
      'Make one pass that counts every character, using a Map or a plain object.',
      'Then make a second pass in the original order and stop at the first character whose count is 1.',
    ],
    functionName: 'firstUniqChar',
    params: [{ name: 's', type: 'string' }],
    returns: 'number',
    tests: [
      { args: ['swiss'], expected: 1 },
      { args: ['level'], expected: 2 },
      { args: ['aabb'], expected: -1 },
      { args: ['z'], expected: 0 },
      { args: ['abc'], expected: 0 },
      { args: ['aabbc'], expected: 4 },
      { args: ['abcabd'], expected: 2 },
      { args: ['xxyyzz'], expected: -1 },
    ],
    solution: {
      approach:
        'Two passes. The first counts how many times each character appears. The second walks the string in order and returns the first index whose character has a count of 1. If none does, return -1.',
      time: 'O(n)',
      space: 'O(1) (at most 26 letters)',
      timeRank: 2,
      code: `function firstUniqChar(s) {
  const count = new Map();
  for (const ch of s) count.set(ch, (count.get(ch) ?? 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (count.get(s[i]) === 1) return i;
  }
  return -1;
}`,
    },
  },
  {
    id: 34,
    title: 'Majority Element',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['Array', 'Hash Table', 'Counting', 'Intern Classic'],
    description:
      'Given an array `nums` of length `n`, return the value that appears **more than `n / 2` times**.\n\nYou can assume such a value always exists.',
    examples: [
      { input: 'nums = [3,2,3]', output: '3' },
      { input: 'nums = [2,2,1,1,1,2,2]', output: '2', explanation: '2 appears 4 times out of 7, which is more than half.' },
    ],
    constraints: ['1 <= nums.length <= 5 * 10^4', '-10^9 <= nums[i] <= 10^9', 'A majority value always exists'],
    hints: [
      'Counting how often each value appears is enough. Which data structure is good at counting?',
      'You can stop early: as soon as one value\'s count goes past `n / 2`, that value is the answer.',
      'Bonus: there is an O(1)-space trick. Imagine every majority value cancelling out one different value. The majority fills more than half the array, so what is left standing at the end?',
    ],
    functionName: 'majorityElement',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[3, 2, 3]], expected: 3 },
      { args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
      { args: [[1]], expected: 1 },
      { args: [[5, 5, 5, 5]], expected: 5 },
      { args: [[-1, -1, 2]], expected: -1 },
      { args: [[4, 7, 4, 7, 4]], expected: 4 },
      { args: [[1, 2, 2]], expected: 2 },
      { args: [[6, 6, 1, 6, 2]], expected: 6 },
    ],
    solution: {
      approach:
        'Count each value in a Map while walking the array, and return the first value whose count goes above `n / 2`. That is one O(n) pass.\n\n**Follow-up (O(1) space):** the Boyer-Moore voting algorithm keeps just a `candidate` and a `count`. When `count` is 0, the current value becomes the candidate. Then add 1 if the value equals the candidate and subtract 1 if it does not. Each other value can cancel at most one copy of the majority, and the majority has more copies than everything else combined, so it is the candidate left at the end.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function majorityElement(nums) {
  const count = new Map();
  const half = nums.length / 2;
  for (const n of nums) {
    const seen = (count.get(n) ?? 0) + 1;
    if (seen > half) return n;
    count.set(n, seen);
  }
  return -1; // unreachable when a majority exists
}`,
    },
  },
  {
    id: 35,
    title: 'Ransom Note',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['String', 'Hash Table', 'Counting', 'Intern Classic'],
    description:
      'You want to write a note by cutting letters out of a magazine. Given two strings `note` and `magazine`, return `true` if `note` can be spelled using letters from `magazine`, and `false` otherwise.\n\nEach letter in `magazine` can be used **only once**.',
    examples: [
      { input: 'note = "cat", magazine = "tacos"', output: 'true' },
      { input: 'note = "book", magazine = "bko"', output: 'false', explanation: 'The note needs two "o"s but the magazine has only one.' },
      { input: 'note = "aa", magazine = "aab"', output: 'true' },
    ],
    constraints: ['1 <= note.length, magazine.length <= 10^5', 'note and magazine consist of lowercase English letters'],
    hints: [
      'The order of the letters does not matter, only how many of each letter you have.',
      'Count the letters available in `magazine` first.',
      'Then go through `note` and use up one letter at a time. If you need a letter that has run out, the note cannot be made.',
    ],
    functionName: 'canConstruct',
    params: [{ name: 'note', type: 'string' }, { name: 'magazine', type: 'string' }],
    returns: 'boolean',
    tests: [
      { args: ['cat', 'tacos'], expected: true },
      { args: ['book', 'bko'], expected: false },
      { args: ['aa', 'aab'], expected: true },
      { args: ['a', 'b'], expected: false },
      { args: ['abc', 'cba'], expected: true },
      { args: ['zz', 'z'], expected: false },
      { args: ['aaa', 'aaa'], expected: true },
      { args: ['abcd', 'abc'], expected: false },
      { args: ['x', 'aaaaax'], expected: true },
    ],
    solution: {
      approach:
        'Count every letter in the magazine. Then spend letters for the note one by one, decreasing the matching count. If a letter is needed when its count is already 0, return `false`. If the whole note gets spelled, return `true`.',
      time: 'O(n + m)',
      space: 'O(1) (at most 26 letters)',
      timeRank: 2,
      code: `function canConstruct(note, magazine) {
  const available = new Map();
  for (const ch of magazine) available.set(ch, (available.get(ch) ?? 0) + 1);
  for (const ch of note) {
    const left = available.get(ch) ?? 0;
    if (left === 0) return false;
    available.set(ch, left - 1);
  }
  return true;
}`,
    },
  },
  {
    id: 36,
    title: 'Longest Common Prefix',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    tags: ['String', 'Intern Classic'],
    description:
      'Given an array of strings `strs`, return the longest string that **every** one of them starts with. If they have no common start, return an empty string `""`.',
    examples: [
      { input: 'strs = ["interview","internet","interval"]', output: '"inter"' },
      { input: 'strs = ["dog","cat","cow"]', output: '""', explanation: 'The first letters already differ.' },
      { input: 'strs = ["apple"]', output: '"apple"', explanation: 'With only one string, the whole string is the common prefix.' },
    ],
    constraints: ['1 <= strs.length <= 200', '0 <= strs[i].length <= 200', 'strs[i] consists of lowercase English letters'],
    hints: [
      'The answer can never be longer than the shortest string in the list.',
      'Use the first string as a reference and compare it with all the others, one position at a time.',
      'Stop at the first position where some string is too short or has a different character. Everything before that position is the answer.',
    ],
    functionName: 'longestCommonPrefix',
    params: [{ name: 'strs', type: 'string[]' }],
    returns: 'string',
    tests: [
      { args: [['interview', 'internet', 'interval']], expected: 'inter' },
      { args: [['dog', 'cat', 'cow']], expected: '' },
      { args: [['apple']], expected: 'apple' },
      { args: [['', 'abc']], expected: '' },
      { args: [['abc', '']], expected: '' },
      { args: [['abc', 'abc']], expected: 'abc' },
      { args: [['ab', 'a']], expected: 'a' },
      { args: [['prefix', 'pre', 'prepare']], expected: 'pre' },
      { args: [['car', 'card', 'care']], expected: 'car' },
      { args: [['a', 'b']], expected: '' },
    ],
    solution: {
      approach:
        'The direct way is to scan column by column: for each position of the first string, check that every other string is long enough and has the same character there, and stop at the first mismatch.\n\nA neat shortcut gives the same answer with less bookkeeping. Find the alphabetically **smallest** and **largest** strings in one pass. They are the two most different strings, so whatever start they share is shared by every string that sorts between them. Then compare just those two, character by character. Both versions read each character at most a constant number of times.',
      time: 'O(S), S = total characters',
      space: 'O(1)',
      timeRank: 2,
      code: `function longestCommonPrefix(strs) {
  // the alphabetically first and last strings differ the most,
  // so what they share at the start, every string shares
  let first = strs[0];
  let last = strs[0];
  for (const word of strs) {
    if (word < first) first = word;
    if (word > last) last = word;
  }
  let length = 0;
  while (length < first.length && first[length] === last[length]) length++;
  return first.slice(0, length);
}`,
    },
  },
  {
    id: 37,
    title: 'Longest Consecutive Sequence',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    tags: ['Array', 'Hash Table', 'Set', 'Intern Classic'],
    description:
      'Given an unsorted array of integers `nums`, return the length of the longest run of **consecutive whole numbers** (like 4, 5, 6, 7) that can be made from its values. The values do not need to be next to each other in the array, and duplicates only count once.\n\nTry to do it in O(n) time, which rules out sorting.',
    examples: [
      { input: 'nums = [8,20,7,30,6,9]', output: '4', explanation: 'The longest run is 6, 7, 8, 9.' },
      { input: 'nums = [1,2,0,1]', output: '3', explanation: 'The repeated 1 does not make the run longer: 0, 1, 2.' },
      { input: 'nums = []', output: '0' },
    ],
    constraints: ['0 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    hints: [
      'Sorting would work but costs O(n log n). Putting every value in a Set lets you ask "is x here?" in O(1).',
      'A run only needs to be counted once, starting from its smallest value. How can you tell that `x` is the smallest value of its run?',
      '`x` starts a run exactly when `x - 1` is not in the Set. From each start, keep counting upward while the next value is present.',
    ],
    functionName: 'longestConsecutive',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[8, 20, 7, 30, 6, 9]], expected: 4 },
      { args: [[1, 2, 0, 1]], expected: 3 },
      { args: [[]], expected: 0 },
      { args: [[5]], expected: 1 },
      { args: [[7, 7, 7]], expected: 1 },
      { args: [[-3, -1, -2, 10]], expected: 3 },
      { args: [[1, 3, 5, 7]], expected: 1 },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
      { args: [[10, 1, 11, 2, 12, 13]], expected: 4 },
    ],
    solution: {
      approach:
        'Put all values in a Set. A value `x` starts a run only if `x - 1` is missing; from each such start, count upward while `x + 1`, `x + 2`, ... exist. The inner counting looks nested, but every value is counted as part of exactly one run, so the total work is O(n).',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function longestConsecutive(nums) {
  const values = new Set(nums);
  let best = 0;
  for (const start of values) {
    if (values.has(start - 1)) continue; // not the start of a run
    let length = 1;
    while (values.has(start + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}`,
    },
  },
  {
    id: 38,
    title: 'Subarray Sum Equals K',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    tags: ['Array', 'Hash Table', 'Prefix Sum', 'Intern Classic'],
    description:
      'Given an integer array `nums` and an integer `k`, return how many **contiguous subarrays** add up to exactly `k`. A contiguous subarray is a non-empty run of neighbouring elements.\n\nThe values can be negative or zero, so a sliding window will not work here.',
    examples: [
      { input: 'nums = [1,2,3], k = 3', output: '2', explanation: 'The subarrays [1,2] and [3] both sum to 3.' },
      { input: 'nums = [1,-1,0], k = 0', output: '3', explanation: '[1,-1], [0] and [1,-1,0] all sum to 0.' },
      { input: 'nums = [3,4,7,-2,2], k = 7', output: '3', explanation: '[3,4], [7] and [7,-2,2] each add up to 7.' },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000', '-10^7 <= k <= 10^7'],
    hints: [
      'Trying every start and end pair works but is O(n²). Could a running total help?',
      'If `prefix[j]` is the sum of the first `j` values, the subarray from `i` to `j - 1` sums to `prefix[j] - prefix[i]`.',
      'At each step you want to know how many **earlier** running totals equal `currentSum - k`. Which structure answers that instantly? Remember the empty prefix, whose sum is 0.',
    ],
    functionName: 'subarraySum',
    params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
    returns: 'number',
    tests: [
      { args: [[1, 2, 3], 3], expected: 2 },
      { args: [[1, -1, 0], 0], expected: 3 },
      { args: [[3, 4, 7, -2, 2], 7], expected: 3 },
      { args: [[1], 0], expected: 0 },
      { args: [[5], 5], expected: 1 },
      { args: [[0, 0, 0], 0], expected: 6 },
      { args: [[1, 1, 1], 2], expected: 2 },
      { args: [[-1, -1, 1], 0], expected: 1 },
      { args: [[2, 2, 2, 2], 4], expected: 3 },
      { args: [[-2, 5, -3, 4], 4], expected: 2 },
    ],
    solution: {
      approach:
        'Keep a running sum and a Map from each running sum seen so far to how many times it occurred, starting with `{0: 1}` for the empty prefix. At each element, any earlier running sum equal to `sum - k` marks the start of a subarray ending here that adds up to `k`, so add its count to the answer, then record the current sum.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]); // running sum -> times seen
  let sum = 0;
  let count = 0;
  for (const n of nums) {
    sum += n;
    count += seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}`,
    },
  },

  // ======================= TWO POINTERS =======================
  {
    id: 15,
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    topic: 'Two Pointers',
    tags: ['String', 'Two Pointers'],
    description:
      'A phrase is a **palindrome** if, after converting all uppercase letters to lowercase and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string `s`, return `true` if it is a palindrome, or `false` otherwise.',
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true', explanation: '"amanaplanacanalpanama" is a palindrome.' },
      { input: 's = "race a car"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 2 * 10^5', 's consists only of printable ASCII characters.'],
    hints: [
      'You could build a cleaned-up string and compare it with its reverse, but that uses O(n) extra space.',
      'Place one pointer at the start and one at the end, and move them towards each other.',
      'Skip characters that are not letters or digits, and compare the rest case-insensitively.',
    ],
    functionName: 'isPalindrome',
    params: [{ name: 's', type: 'string' }],
    returns: 'boolean',
    tests: [
      { args: ['A man, a plan, a canal: Panama'], expected: true },
      { args: ['race a car'], expected: false },
      { args: [' '], expected: true },
      { args: ['0P'], expected: false },
      { args: ['ab_a'], expected: true },
    ],
    solution: {
      approach:
        'Two pointers start at both ends and walk inward, skipping non-alphanumeric characters. Any mismatch (ignoring case) means it is not a palindrome.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function isPalindrome(s) {
  const isAlnum = (c) => /[a-z0-9]/i.test(c);
  let l = 0, r = s.length - 1;
  while (l < r) {
    while (l < r && !isAlnum(s[l])) l++;
    while (l < r && !isAlnum(s[r])) r--;
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}`,
    },
  },
  {
    id: 16,
    title: 'Container With Most Water',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    tags: ['Array', 'Two Pointers', 'Greedy'],
    description:
      'You are given an integer array `height` of length `n`. There are `n` vertical lines; the two endpoints of the i-th line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that, together with the x-axis, form a container that holds the most water. Return the **maximum amount of water** a container can store.',
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'Lines at index 1 and 8 give min(8, 7) × 7 = 49.' },
      { input: 'height = [1,1]', output: '1' },
    ],
    constraints: ['n == height.length', '2 <= n <= 10^5', '0 <= height[i] <= 10^4'],
    hints: [
      'The brute force checks every pair in O(n²). Can you do it in one pass?',
      'Start with the widest container: one pointer at each end.',
      'The area is limited by the shorter line. Moving the taller line inward can never help, so always move the shorter one.',
    ],
    functionName: 'maxArea',
    params: [{ name: 'height', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
      { args: [[1, 1]], expected: 1 },
      { args: [[4, 3, 2, 1, 4]], expected: 16 },
      { args: [[1, 2, 1]], expected: 2 },
      { args: [[2, 3, 10, 5, 7, 8, 9]], expected: 36 },
    ],
    solution: {
      approach:
        'Start with pointers at both ends (maximum width). The water level is set by the shorter line, so the only way to possibly improve is to move the shorter pointer inward. Track the best area along the way.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    const area = Math.min(height[l], height[r]) * (r - l);
    best = Math.max(best, area);
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`,
    },
  },
  {
    id: 17,
    title: '3Sum',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    tags: ['Array', 'Two Pointers', 'Sorting'],
    description:
      'Given an integer array `nums`, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i`, `j` and `k` are distinct and `nums[i] + nums[j] + nums[k] == 0`.\n\nThe solution set must **not contain duplicate triplets**. Order of triplets and of numbers within a triplet does not matter.',
    examples: [
      { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' },
      { input: 'nums = [0,1,1]', output: '[]' },
      { input: 'nums = [0,0,0]', output: '[[0,0,0]]' },
    ],
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
    hints: [
      'Sorting the array first makes both the search and de-duplication much easier.',
      'Fix the first number, then the problem becomes Two Sum on the rest of a sorted array — use two pointers.',
      'Skip over equal values (for the fixed number and for both pointers) to avoid duplicate triplets.',
    ],
    functionName: 'threeSum',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number[][]',
    compare: 'nestedUnordered',
    tests: [
      { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
      { args: [[0, 1, 1]], expected: [] },
      { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
      { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
      { args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
    ],
    solution: {
      approach:
        'Sort, then for each index i treat `-nums[i]` as a target and run the two-pointer Two Sum on the remainder. Skip equal neighbours to avoid duplicates.',
      time: 'O(n²)',
      space: 'O(1) extra (ignoring sort)',
      timeRank: 4,
      code: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        res.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        while (l < r && nums[r] === nums[r - 1]) r--;
        l++;
        r--;
      }
    }
  }
  return res;
}`,
    },
  },
  {
    id: 27,
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    topic: 'Two Pointers',
    tags: ['Array', 'Two Pointers', 'Dynamic Programming'],
    description:
      'Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    constraints: ['n == height.length', '1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    hints: [
      'Water above index i = min(tallest bar to the left, tallest bar to the right) − height[i].',
      'You could precompute leftMax[] and rightMax[] arrays in O(n) space.',
      'Two pointers: keep leftMax and rightMax as you go. Whichever side has the smaller max is the bottleneck — resolve that side and move its pointer.',
    ],
    functionName: 'trap',
    params: [{ name: 'height', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[1]], expected: 0 },
      { args: [[3, 0, 3]], expected: 3 },
      { args: [[5, 4, 1, 2]], expected: 1 },
    ],
    solution: {
      approach:
        'The water over a bar depends on the smaller of the highest walls on each side. With two pointers, whichever side currently has the lower running max is guaranteed to be the limit, so we can settle that bar immediately and move inward.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function trap(height) {
  let l = 0, r = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}`,
    },
  },
  {
    id: 39,
    title: 'Move Zeroes',
    difficulty: 'Easy',
    topic: 'Two Pointers',
    tags: ['Array', 'Two Pointers', 'In-Place', 'Intern Classic'],
    description:
      'Given an integer array `nums`, move every `0` to the end while keeping all the other values in their original order.\n\nChange the array **in place** instead of building a new one. The tests check what your function returns, so finish with `return nums`.',
    examples: [
      { input: 'nums = [4,0,5,0,0,6]', output: '[4,5,6,0,0,0]' },
      { input: 'nums = [0]', output: '[0]' },
      { input: 'nums = [0,0,1]', output: '[1,0,0]' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-2^31 <= nums[i] <= 2^31 - 1'],
    hints: [
      'Deleting zeros with `splice` inside a loop shifts the rest of the array every time, which adds up to O(n²). Try to touch each element only a constant number of times.',
      'Keep a "write" index that marks where the next non-zero value should go.',
      'Move each non-zero value to the write index (a swap works nicely) and advance it. When you are done, what is left behind the write index?',
    ],
    functionName: 'moveZeroes',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number[]',
    tests: [
      { args: [[4, 0, 5, 0, 0, 6]], expected: [4, 5, 6, 0, 0, 0] },
      { args: [[0]], expected: [0] },
      { args: [[0, 0, 1]], expected: [1, 0, 0] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
      { args: [[0, 0, 0]], expected: [0, 0, 0] },
      { args: [[7]], expected: [7] },
      { args: [[-1, 0, -2]], expected: [-1, -2, 0] },
      { args: [[3, 0]], expected: [3, 0] },
      { args: [[0, 2, 0, 2]], expected: [2, 2, 0, 0] },
    ],
    solution: {
      approach:
        'Use two indices. `read` visits every element; `write` marks where the next non-zero value belongs. Whenever `read` finds a non-zero, swap it into position `write` and advance `write`. Non-zero values keep their order, and the zeros they were swapped with end up collected at the back.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function moveZeroes(nums) {
  let write = 0; // next slot for a non-zero value
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}`,
    },
  },
  {
    id: 40,
    title: 'Merge Sorted Arrays',
    difficulty: 'Easy',
    topic: 'Two Pointers',
    tags: ['Array', 'Two Pointers', 'Sorting', 'Intern Classic'],
    description:
      'You are given two arrays `a` and `b`, each already sorted in **ascending** order. Return one ascending array that contains every value from both.\n\nDon\'t call `.sort()`. The point is to take advantage of the fact that both inputs are already sorted.',
    examples: [
      { input: 'a = [1,4,7], b = [2,3,9]', output: '[1,2,3,4,7,9]' },
      { input: 'a = [], b = [5,6]', output: '[5,6]' },
      { input: 'a = [1,1], b = [1]', output: '[1,1,1]' },
    ],
    constraints: ['0 <= a.length, b.length <= 10^4', '-10^9 <= a[i], b[i] <= 10^9', 'a and b are sorted in non-decreasing order'],
    hints: [
      'The smallest value overall must be at the front of `a` or at the front of `b`.',
      'Keep one index into each array and repeatedly take the smaller of the two values they point at.',
      'When one array runs out, whatever is left in the other one is already sorted.',
    ],
    functionName: 'mergeSorted',
    params: [{ name: 'a', type: 'number[]' }, { name: 'b', type: 'number[]' }],
    returns: 'number[]',
    tests: [
      { args: [[1, 4, 7], [2, 3, 9]], expected: [1, 2, 3, 4, 7, 9] },
      { args: [[], [5, 6]], expected: [5, 6] },
      { args: [[1, 1], [1]], expected: [1, 1, 1] },
      { args: [[], []], expected: [] },
      { args: [[3], []], expected: [3] },
      { args: [[2], [1]], expected: [1, 2] },
      { args: [[-5, 0], [-3, 10]], expected: [-5, -3, 0, 10] },
      { args: [[1, 2, 3], [4, 5, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { args: [[4, 5, 6], [1, 2, 3]], expected: [1, 2, 3, 4, 5, 6] },
    ],
    solution: {
      approach:
        'Walk both arrays with one index each. At every step, append the smaller of `a[i]` and `b[j]` and advance that index. When one array is used up, append the rest of the other. Each value is copied exactly once.',
      time: 'O(n + m)',
      space: 'O(n + m) for the output',
      timeRank: 2,
      code: `function mergeSorted(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}`,
    },
  },
  {
    id: 41,
    title: 'Is Subsequence',
    difficulty: 'Easy',
    topic: 'Two Pointers',
    tags: ['String', 'Two Pointers', 'Greedy', 'Intern Classic'],
    description:
      'Given two strings `s` and `t`, return `true` if `s` is a **subsequence** of `t`.\n\nA subsequence is what remains after deleting zero or more characters from a string without changing the order of the rest. For example, `"cot"` is a subsequence of `"coconut"`, but `"toc"` is not.',
    examples: [
      { input: 's = "hlo", t = "hello"', output: 'true' },
      { input: 's = "oh", t = "hello"', output: 'false', explanation: 'Both letters are in t, but the "o" comes after the "h".' },
      { input: 's = "", t = "abc"', output: 'true', explanation: 'The empty string is a subsequence of every string.' },
    ],
    constraints: ['0 <= s.length <= 100', '0 <= t.length <= 10^4', 's and t consist of lowercase English letters'],
    hints: [
      'Being greedy is safe here: match each character of `s` as early in `t` as you can.',
      'Use one index for `s` and one for `t`. Which one moves on every step, and which only moves on a match?',
      'If the index into `s` reaches the end, every character was found in order.',
    ],
    functionName: 'isSubsequence',
    params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
    returns: 'boolean',
    tests: [
      { args: ['hlo', 'hello'], expected: true },
      { args: ['oh', 'hello'], expected: false },
      { args: ['', 'abc'], expected: true },
      { args: ['', ''], expected: true },
      { args: ['abc', ''], expected: false },
      { args: ['abc', 'abc'], expected: true },
      { args: ['aa', 'bab'], expected: false },
      { args: ['z', 'abcz'], expected: true },
      { args: ['cot', 'coconut'], expected: true },
      { args: ['toc', 'coconut'], expected: false },
    ],
    solution: {
      approach:
        'Walk through `t` once while keeping an index `i` into `s`. Whenever the current character of `t` matches `s[i]`, move `i` forward. Matching as early as possible never hurts, because it leaves the most of `t` for the remaining characters. `s` is a subsequence exactly when `i` reaches `s.length`.',
      time: 'O(n + m)',
      space: 'O(1)',
      timeRank: 2,
      code: `function isSubsequence(s, t) {
  let i = 0; // next character of s to find
  for (let j = 0; j < t.length && i < s.length; j++) {
    if (s[i] === t[j]) i++;
  }
  return i === s.length;
}`,
    },
  },
  {
    id: 42,
    title: 'Two Sum on a Sorted Array',
    difficulty: 'Medium',
    topic: 'Two Pointers',
    tags: ['Array', 'Two Pointers', 'Binary Search', 'Intern Classic'],
    description:
      'You are given an array `numbers` sorted in **ascending** order and a number `target`. Find the two different positions whose values add up to `target` and return their **0-based** indices as `[i, j]` with `i < j`.\n\nThere is always exactly one answer. Use only **O(1) extra space**, so a hash map is not allowed.',
    examples: [
      { input: 'numbers = [1,3,4,6,11], target = 10', output: '[2,3]', explanation: 'numbers[2] + numbers[3] = 4 + 6 = 10.' },
      { input: 'numbers = [-4,-1,2,7], target = 1', output: '[1,2]' },
      { input: 'numbers = [5,5], target = 10', output: '[0,1]' },
    ],
    constraints: ['2 <= numbers.length <= 3 * 10^4', '-1000 <= numbers[i] <= 1000', 'numbers is sorted in non-decreasing order', 'Exactly one answer exists'],
    hints: [
      'Look at the smallest and the largest values. If even those two add up to too much, can the largest value be part of any answer?',
      'Start one index at each end of the array.',
      'If the pair adds up to more than `target`, which index should move to make the sum smaller? And if it adds up to less?',
    ],
    functionName: 'twoSumSorted',
    params: [{ name: 'numbers', type: 'number[]' }, { name: 'target', type: 'number' }],
    returns: 'number[]',
    tests: [
      { args: [[1, 3, 4, 6, 11], 10], expected: [2, 3] },
      { args: [[-4, -1, 2, 7], 1], expected: [1, 2] },
      { args: [[5, 5], 10], expected: [0, 1] },
      { args: [[1, 2], 3], expected: [0, 1] },
      { args: [[-3, -2, 0, 5], -5], expected: [0, 1] },
      { args: [[0, 0, 3, 4], 0], expected: [0, 1] },
      { args: [[1, 2, 3, 9, 12], 21], expected: [3, 4] },
      { args: [[2, 3, 4], 6], expected: [0, 2] },
    ],
    solution: {
      approach:
        'Put `left` at the start and `right` at the end. If the pair sums to `target`, you are done. If the sum is too small, the only way to grow it is to move `left` right; if it is too big, move `right` left. Each move rules out a value that cannot be in the answer, so the pointers meet the answer in at most n steps.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function twoSumSorted(numbers, target) {
  let left = 0;
  let right = numbers.length - 1;
  while (left < right) {
    const sum = numbers[left] + numbers[right];
    if (sum === target) return [left, right];
    if (sum < target) left++; // need a bigger sum
    else right--; // need a smaller sum
  }
  return [];
}`,
    },
  },

  // ======================= SLIDING WINDOW =======================
  {
    id: 7,
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    topic: 'Sliding Window',
    tags: ['Array', 'Sliding Window'],
    description:
      'You are given an array `prices` where `prices[i]` is the price of a stock on day `i`.\n\nYou want to maximize your profit by choosing a single day to buy and a **different day in the future** to sell. Return the maximum profit you can achieve, or `0` if no profit is possible.',
    examples: [
      { input: 'prices = [7,1,5,3,6,4]', output: '5', explanation: 'Buy on day 2 (price 1) and sell on day 5 (price 6).' },
      { input: 'prices = [7,6,4,3,1]', output: '0', explanation: 'Prices only fall, so no transaction is profitable.' },
    ],
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    hints: [
      'Track the minimum price seen so far as you iterate.',
      'At each day, the best you could do by selling today is price − minSoFar.',
      'Keep the maximum of those values — a single pass is enough.',
    ],
    functionName: 'maxProfit',
    params: [{ name: 'prices', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
      { args: [[2, 4, 1]], expected: 2 },
      { args: [[1]], expected: 0 },
      { args: [[3, 2, 6, 5, 0, 3]], expected: 4 },
    ],
    solution: {
      approach:
        'Scan left to right holding the cheapest buy price so far. Selling today earns `price - minPrice`; keep the best such profit.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    minPrice = Math.min(minPrice, p);
    best = Math.max(best, p - minPrice);
  }
  return best;
}`,
    },
  },
  {
    id: 11,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    topic: 'Sliding Window',
    tags: ['String', 'Hash Table', 'Sliding Window'],
    description: 'Given a string `s`, find the length of the **longest substring** without repeating characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with length 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with length 1.' },
      { input: 's = "pwwkew"', output: '3', explanation: 'The answer is "wke". Note "pwke" is a subsequence, not a substring.' },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
    hints: [
      'Use a sliding window with two pointers (left and right).',
      'Keep a map from character to the last index where you saw it.',
      'When you meet a repeated character inside the window, jump the left pointer past its previous position. Track the maximum window size.',
    ],
    functionName: 'lengthOfLongestSubstring',
    params: [{ name: 's', type: 'string' }],
    returns: 'number',
    tests: [
      { args: ['abcabcbb'], expected: 3 },
      { args: ['bbbbb'], expected: 1 },
      { args: ['pwwkew'], expected: 3 },
      { args: [''], expected: 0 },
      { args: [' '], expected: 1 },
      { args: ['dvdf'], expected: 3 },
      { args: ['abba'], expected: 2 },
    ],
    solution: {
      approach:
        'Expand the window to the right one character at a time. If the character was last seen inside the current window, move the left edge just past that position. The window always contains unique characters.',
      time: 'O(n)',
      space: 'O(min(n, alphabet))',
      timeRank: 2,
      code: `function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (lastSeen.has(c) && lastSeen.get(c) >= left) left = lastSeen.get(c) + 1;
    lastSeen.set(c, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    },
  },
  {
    id: 28,
    title: 'Minimum Window Substring',
    difficulty: 'Hard',
    topic: 'Sliding Window',
    tags: ['String', 'Hash Table', 'Sliding Window'],
    description:
      'Given two strings `s` and `t`, return the **minimum window substring** of `s` such that every character in `t` (including duplicates) is included in the window. If there is no such substring, return the empty string `""`.\n\nThe answer is guaranteed to be unique.',
    examples: [
      { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"' },
      { input: 's = "a", t = "a"', output: '"a"' },
      { input: 's = "a", t = "aa"', output: '""', explanation: "Both a's from t must be in the window." },
    ],
    constraints: ['1 <= s.length, t.length <= 10^5', 's and t consist of uppercase and lowercase English letters.'],
    hints: [
      'Count what you need from `t`. Expand the right edge of a window until the window satisfies all counts.',
      'Once the window is valid, shrink it from the left as much as possible while it stays valid, recording the best window.',
      'Track a single `missing` counter (characters still needed) so you can check validity in O(1).',
    ],
    functionName: 'minWindow',
    params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
    returns: 'string',
    tests: [
      { args: ['ADOBECODEBANC', 'ABC'], expected: 'BANC' },
      { args: ['a', 'a'], expected: 'a' },
      { args: ['a', 'aa'], expected: '' },
      { args: ['ab', 'b'], expected: 'b' },
      { args: ['bba', 'ab'], expected: 'ba' },
    ],
    solution: {
      approach:
        'Classic expand/contract window. `need` holds how many of each character are still required and `missing` how many in total. Grow right until `missing` is 0, then shrink left while the window stays valid, updating the best answer.',
      time: 'O(|s| + |t|)',
      space: 'O(alphabet)',
      timeRank: 2,
      code: `function minWindow(s, t) {
  const need = new Map();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let missing = t.length, left = 0, bestStart = 0, bestLen = Infinity;

  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (need.has(c)) {
      if (need.get(c) > 0) missing--;
      need.set(c, need.get(c) - 1);
    }
    while (missing === 0) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const d = s[left++];
      if (need.has(d)) {
        need.set(d, need.get(d) + 1);
        if (need.get(d) > 0) missing++;
      }
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}`,
    },
  },
  {
    id: 43,
    title: 'Max Sum of K in a Row',
    difficulty: 'Easy',
    topic: 'Sliding Window',
    tags: ['Array', 'Sliding Window', 'Intern Classic'],
    description:
      'Given an integer array `nums` and a number `k`, return the **largest sum** you can get by adding up `k` consecutive elements.',
    examples: [
      { input: 'nums = [2,1,5,1,3,2], k = 3', output: '9', explanation: 'The window [5,1,3] adds up to 9.' },
      { input: 'nums = [4,-1,2], k = 1', output: '4' },
      { input: 'nums = [-3,-5,-2,-8], k = 2', output: '-7', explanation: 'Every window is negative; [-5,-2] is the least negative.' },
    ],
    constraints: ['1 <= k <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    hints: [
      'Adding up every window from scratch costs O(n · k). Two neighbouring windows share almost all of their elements.',
      'When the window slides one step to the right, exactly one value enters and one value leaves.',
      'Start your "best so far" from the first window\'s sum, not from 0, or inputs where every number is negative will go wrong.',
    ],
    functionName: 'maxSumOfK',
    params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
    returns: 'number',
    tests: [
      { args: [[2, 1, 5, 1, 3, 2], 3], expected: 9 },
      { args: [[4, -1, 2], 1], expected: 4 },
      { args: [[-3, -5, -2, -8], 2], expected: -7 },
      { args: [[5], 1], expected: 5 },
      { args: [[1, 2, 3], 3], expected: 6 },
      { args: [[0, 0, 0], 2], expected: 0 },
      { args: [[7, 7, 1, 1], 2], expected: 14 },
      { args: [[1, -2, 3, 10], 2], expected: 13 },
      { args: [[-1, -1, -1], 1], expected: -1 },
    ],
    solution: {
      approach:
        'Add up the first `k` values to get the first window. Then slide the window one step at a time: add the value that enters on the right and subtract the one that leaves on the left. Track the largest window sum, starting from the first window so all-negative inputs work.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function maxSumOfK(nums, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += nums[i];
  let best = windowSum;
  for (let i = k; i < nums.length; i++) {
    windowSum += nums[i] - nums[i - k]; // add the new value, drop the old one
    best = Math.max(best, windowSum);
  }
  return best;
}`,
    },
  },

  // ======================= STACK =======================
  {
    id: 2,
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topic: 'Stack',
    tags: ['String', 'Stack'],
    description:
      "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.\n\nA string is valid if open brackets are closed by the same type of bracket, and open brackets are closed in the correct order.",
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    constraints: ['1 <= s.length <= 10^4', "s consists of parentheses only '()[]{}'."],
    hints: [
      'Think about the Last-In-First-Out (LIFO) property. Which data structure works this way?',
      'When you see an opening bracket, remember it. A closing bracket must match the most recent unmatched opening bracket.',
      'Use a stack: push opening brackets; on a closing bracket, pop and check it matches. The stack must be empty at the end.',
    ],
    functionName: 'isValid',
    params: [{ name: 's', type: 'string' }],
    returns: 'boolean',
    tests: [
      { args: ['()'], expected: true },
      { args: ['()[]{}'], expected: true },
      { args: ['(]'], expected: false },
      { args: ['([])'], expected: true },
      { args: ['([)]'], expected: false },
      { args: ['{[]}'], expected: true },
      { args: ['('], expected: false },
      { args: [']'], expected: false },
    ],
    solution: {
      approach:
        'Push every opening bracket onto a stack. For a closing bracket, the top of the stack must be its matching opener. At the end the stack must be empty.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const c of s) {
    if (c in pairs) {
      if (stack.pop() !== pairs[c]) return false;
    } else {
      stack.push(c);
    }
  }
  return stack.length === 0;
}`,
    },
  },
  {
    id: 18,
    title: 'Daily Temperatures',
    difficulty: 'Medium',
    topic: 'Stack',
    tags: ['Array', 'Stack', 'Monotonic Stack'],
    description:
      'Given an array of integers `temperatures`, return an array `answer` such that `answer[i]` is the number of days you have to wait after day `i` to get a warmer temperature. If there is no future day for which this is possible, keep `answer[i] == 0`.',
    examples: [
      { input: 'temperatures = [73,74,75,71,69,72,76,73]', output: '[1,1,4,2,1,1,0,0]' },
      { input: 'temperatures = [30,40,50,60]', output: '[1,1,1,0]' },
    ],
    constraints: ['1 <= temperatures.length <= 10^5', '30 <= temperatures[i] <= 100'],
    hints: [
      'The brute force looks ahead from every day — O(n²). Which days are still "waiting" for a warmer one?',
      'Keep a stack of indices whose answer is not known yet. Their temperatures are decreasing from bottom to top.',
      'When today is warmer than the day on top of the stack, pop it and set its answer to the distance. Repeat, then push today.',
    ],
    functionName: 'dailyTemperatures',
    params: [{ name: 'temperatures', type: 'number[]' }],
    returns: 'number[]',
    tests: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
      { args: [[30, 60, 90]], expected: [1, 1, 0] },
      { args: [[50]], expected: [0] },
      { args: [[60, 50, 40]], expected: [0, 0, 0] },
    ],
    solution: {
      approach:
        'A monotonic decreasing stack of indices holds the days still waiting for something warmer. Each new day resolves every cooler day on top of the stack. Every index is pushed and popped at most once.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function dailyTemperatures(temperatures) {
  const answer = new Array(temperatures.length).fill(0);
  const stack = []; // indices with decreasing temperatures
  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length && temperatures[i] > temperatures[stack.at(-1)]) {
      const j = stack.pop();
      answer[j] = i - j;
    }
    stack.push(i);
  }
  return answer;
}`,
    },
  },
  {
    id: 44,
    title: 'Backspace String Compare',
    difficulty: 'Easy',
    topic: 'Stack',
    tags: ['String', 'Stack', 'Two Pointers', 'Intern Classic'],
    description:
      'Two strings `s` and `t` are typed into two empty text editors. Each `#` is a press of the backspace key, which deletes the character just before it. Return `true` if both editors end up showing the same text.\n\nPressing backspace when the editor is already empty does nothing.',
    examples: [
      { input: 's = "cat#r", t = "car"', output: 'true', explanation: 'The # deletes the "t", so both editors show "car".' },
      { input: 's = "a##b", t = "#b"', output: 'true', explanation: 'Backspaces on empty text are ignored; both editors show "b".' },
      { input: 's = "xy#", t = "xz"', output: 'false' },
    ],
    constraints: ['1 <= s.length, t.length <= 200', 's and t contain only lowercase letters and "#"'],
    hints: [
      'Simulate the editor. Which data structure lets you add a character and also undo the most recent one?',
      'Push letters onto a stack and pop when you see `#` (popping an empty stack should do nothing). Do this for both strings.',
      'Then compare what is left. Follow-up: can you do it with O(1) extra space by reading both strings from the end?',
    ],
    functionName: 'backspaceCompare',
    params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
    returns: 'boolean',
    tests: [
      { args: ['cat#r', 'car'], expected: true },
      { args: ['a##b', '#b'], expected: true },
      { args: ['xy#', 'xz'], expected: false },
      { args: ['###', '#'], expected: true },
      { args: ['a#', 'b#'], expected: true },
      { args: ['ab', 'ba'], expected: false },
      { args: ['abc#d', 'abzz##d'], expected: true },
      { args: ['a', 'a#'], expected: false },
      { args: ['aaa', 'aaa'], expected: true },
    ],
    solution: {
      approach:
        'Rebuild the final text of each editor with a stack: push letters, pop on `#` (an empty pop does nothing), then compare the two results.\n\n**Follow-up:** for O(1) space, walk both strings from the end, keeping a count of pending backspaces for each, and compare the characters that survive one at a time.',
      time: 'O(n + m)',
      space: 'O(n + m)',
      timeRank: 2,
      code: `function backspaceCompare(s, t) {
  const type = (text) => {
    const stack = [];
    for (const ch of text) {
      if (ch === '#') stack.pop(); // popping an empty stack does nothing
      else stack.push(ch);
    }
    return stack.join('');
  };
  return type(s) === type(t);
}`,
    },
  },
  {
    id: 45,
    title: 'Evaluate Reverse Polish Notation',
    difficulty: 'Medium',
    topic: 'Stack',
    tags: ['Array', 'Stack', 'Math', 'Intern Classic'],
    description:
      'In **Reverse Polish Notation** (also called postfix), every operator comes after its two operands. For example, `3 4 +` means 3 + 4, and `5 1 2 + *` means 5 × (1 + 2).\n\nGiven the tokens of a valid expression as an array of strings, return its value. The operators are `+`, `-`, `*` and `/`. Division between two integers **truncates toward zero** (use `Math.trunc`), so `7 / -2` is `-3`.',
    examples: [
      { input: 'tokens = ["3","4","+","2","*"]', output: '14', explanation: '(3 + 4) × 2 = 14.' },
      { input: 'tokens = ["5","1","2","+","*"]', output: '15' },
      { input: 'tokens = ["7","-2","/"]', output: '-3', explanation: '7 / -2 = -3.5, which truncates toward zero to -3.' },
    ],
    constraints: [
      '1 <= tokens.length <= 10^4',
      'Each token is an operator or an integer between -200 and 200',
      'The expression is valid and never divides by zero',
      'Every intermediate result fits in a 32-bit integer',
    ],
    hints: [
      'Read the tokens from left to right. Where can numbers wait until the operator that uses them shows up?',
      'Push numbers onto a stack. When you meet an operator, its two operands are the top two values of the stack.',
      'The first value you pop is the **right** operand. That matters for `-` and `/`. Push the result back on; the last value left is the answer.',
    ],
    functionName: 'evalRPN',
    params: [{ name: 'tokens', type: 'string[]' }],
    returns: 'number',
    tests: [
      { args: [['3', '4', '+', '2', '*']], expected: 14 },
      { args: [['5', '1', '2', '+', '*']], expected: 15 },
      { args: [['7', '-2', '/']], expected: -3 },
      { args: [['42']], expected: 42 },
      { args: [['-5']], expected: -5 },
      { args: [['10', '3', '-']], expected: 7 },
      { args: [['-7', '2', '/']], expected: -3 },
      { args: [['0', '3', '/']], expected: 0 },
      { args: [['2', '3', '4', '*', '+', '5', '-']], expected: 9 },
      { args: [['-3', '-4', '*', '6', '/']], expected: 2 },
    ],
    solution: {
      approach:
        'Scan the tokens with a stack. Numbers are pushed. An operator pops its right operand, then its left operand, applies the operation (using `Math.trunc` for division) and pushes the result. A valid expression leaves exactly one value on the stack.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function evalRPN(tokens) {
  const stack = [];
  for (const token of tokens) {
    if (token === '+' || token === '-' || token === '*' || token === '/') {
      const right = stack.pop(); // popped first
      const left = stack.pop();
      if (token === '+') stack.push(left + right);
      else if (token === '-') stack.push(left - right);
      else if (token === '*') stack.push(left * right);
      else stack.push(Math.trunc(left / right));
    } else {
      stack.push(Number(token));
    }
  }
  return stack.pop();
}`,
    },
  },

  // ======================= BINARY SEARCH =======================
  {
    id: 19,
    title: 'Binary Search',
    difficulty: 'Easy',
    topic: 'Binary Search',
    tags: ['Array', 'Binary Search'],
    description:
      'Given an array of integers `nums` sorted in ascending order, and an integer `target`, return the index of `target` in `nums`, or `-1` if it does not exist.\n\nYou must write an algorithm with **O(log n)** runtime complexity.',
    examples: [
      { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4' },
      { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'All the integers in nums are unique.', 'nums is sorted in ascending order.'],
    hints: [
      'Compare the target with the middle element. Which half can you discard?',
      'Maintain `lo` and `hi` bounds and loop while `lo <= hi`.',
      'Be careful updating bounds: use `mid + 1` and `mid - 1` so the range always shrinks.',
    ],
    functionName: 'search',
    params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
    returns: 'number',
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[1, 3], 3], expected: 1 },
      { args: [[2, 4, 6, 8], 1], expected: -1 },
    ],
    solution: {
      approach: 'Halve the search range each step by comparing the target with the middle element.',
      time: 'O(log n)',
      space: 'O(1)',
      timeRank: 1,
      code: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    },
  },
  {
    id: 9,
    title: 'Find Minimum in Rotated Sorted Array',
    difficulty: 'Medium',
    topic: 'Binary Search',
    tags: ['Array', 'Binary Search'],
    description:
      'An array of length `n` sorted in ascending order was rotated between 1 and `n` times. For example, `[0,1,2,4,5,6,7]` might become `[4,5,6,7,0,1,2]` after 4 rotations.\n\nGiven the rotated sorted array `nums` of **unique** elements, return its minimum element. You must write an algorithm that runs in **O(log n)** time.',
    examples: [
      { input: 'nums = [3,4,5,1,2]', output: '1', explanation: 'The original array was [1,2,3,4,5] rotated 3 times.' },
      { input: 'nums = [4,5,6,7,0,1,2]', output: '0', explanation: 'The original array was [0,1,2,4,5,6,7] rotated 4 times.' },
    ],
    constraints: ['n == nums.length', '1 <= n <= 5000', '-5000 <= nums[i] <= 5000', 'All the integers of nums are unique.'],
    hints: [
      'The array was sorted, so a modified binary search can find the minimum in O(log n).',
      'Compare the middle element with the rightmost element. If it is greater, the minimum is strictly to the right of mid.',
      'Otherwise the minimum is at mid or to its left (`hi = mid`). Stop when `lo === hi`.',
    ],
    functionName: 'findMin',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[3, 4, 5, 1, 2]], expected: 1 },
      { args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0 },
      { args: [[11, 13, 15, 17]], expected: 11 },
      { args: [[2, 1]], expected: 1 },
      { args: [[1]], expected: 1 },
    ],
    solution: {
      approach:
        'If `nums[mid] > nums[hi]`, the rotation point (the minimum) lies right of mid. Otherwise it is at mid or left of it. Shrink until one element remains.',
      time: 'O(log n)',
      space: 'O(1)',
      timeRank: 1,
      code: `function findMin(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}`,
    },
  },
  {
    id: 46,
    title: 'Search Insert Position',
    difficulty: 'Easy',
    topic: 'Binary Search',
    tags: ['Array', 'Binary Search', 'Intern Classic'],
    description:
      'Given a sorted array of **distinct** integers `nums` and a number `target`, return the index of `target` if it is in the array. If it is not, return the index where it would need to be inserted to keep the array sorted.\n\nAim for O(log n) time.',
    examples: [
      { input: 'nums = [2,4,6,8], target = 6', output: '2' },
      { input: 'nums = [2,4,6,8], target = 5', output: '2', explanation: '5 belongs between 4 and 6, at index 2.' },
      { input: 'nums = [2,4,6,8], target = 9', output: '4', explanation: '9 is bigger than everything, so it goes at the very end.' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^4 <= nums[i], target <= 10^4', 'nums contains distinct values sorted in ascending order'],
    hints: [
      'A linear scan works but takes O(n). The array is sorted, so think about binary search.',
      'Whether or not `target` is present, you are really looking for the first index whose value is **at least** `target`.',
      'Let the search range include `nums.length`, since inserting at the very end is possible. When the range shrinks to a single spot, that spot is the answer.',
    ],
    functionName: 'searchInsert',
    params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
    returns: 'number',
    tests: [
      { args: [[2, 4, 6, 8], 6], expected: 2 },
      { args: [[2, 4, 6, 8], 5], expected: 2 },
      { args: [[2, 4, 6, 8], 9], expected: 4 },
      { args: [[2, 4, 6, 8], 1], expected: 0 },
      { args: [[2, 4, 6, 8], 2], expected: 0 },
      { args: [[2, 4, 6, 8], 8], expected: 3 },
      { args: [[7], 7], expected: 0 },
      { args: [[7], 3], expected: 0 },
      { args: [[7], 10], expected: 1 },
      { args: [[-5, -2, 0, 3], -1], expected: 2 },
    ],
    solution: {
      approach:
        'Binary search for the first index whose value is `>= target`. Keep the answer inside `[lo, hi]`, starting with `hi = nums.length` so "insert at the end" is possible. If `nums[mid]` is smaller than `target`, the answer is to the right of `mid`; otherwise `mid` itself could be the answer. When `lo === hi` the range holds a single index: the answer.',
      time: 'O(log n)',
      space: 'O(1)',
      timeRank: 1,
      code: `function searchInsert(nums, target) {
  let lo = 0;
  let hi = nums.length; // the answer is always in [lo, hi]
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    },
  },

  // ======================= LINKED LIST =======================
  {
    id: 3,
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    topic: 'Linked List',
    tags: ['Linked List', 'Recursion'],
    description: 'Given the `head` of a singly linked list, reverse the list, and return the reversed list.',
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]' },
      { input: 'head = [1,2]', output: '[2,1]' },
    ],
    constraints: ['The number of nodes in the list is in the range [0, 5000].', '-5000 <= Node.val <= 5000'],
    hints: [
      "Reverse the direction of the pointers: each node's `next` should point to its previous node.",
      'Keep three pointers: the previous node, the current node, and the next node.',
      'Iterate through the list re-pointing `curr.next = prev`. Remember an empty list is valid input.',
    ],
    functionName: 'reverseList',
    params: [{ name: 'head', type: 'ListNode' }],
    returns: 'ListNode',
    tests: [
      { args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
      { args: [[1, 2]], expected: [2, 1] },
      { args: [[]], expected: [] },
      { args: [[7]], expected: [7] },
    ],
    solution: {
      approach:
        'Walk the list once. For each node, save `next`, point the node back at `prev`, then advance both pointers. `prev` ends up as the new head.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function reverseList(head) {
  let prev = null, curr = head;
  while (curr) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
    },
  },
  {
    id: 5,
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    topic: 'Linked List',
    tags: ['Linked List', 'Recursion'],
    description:
      'You are given the heads of two sorted linked lists `list1` and `list2`. Merge the two lists into one **sorted** list by splicing together the nodes of the first two lists, and return its head.',
    examples: [
      { input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' },
      { input: 'list1 = [], list2 = []', output: '[]' },
    ],
    constraints: ['The number of nodes in both lists is in the range [0, 50].', '-100 <= Node.val <= 100', 'Both lists are sorted in non-decreasing order.'],
    hints: [
      'Use a dummy head node to simplify building the merged list.',
      'Compare the current nodes of both lists and attach the smaller one to your result.',
      'Advance the list you took from. When one list runs out, attach the remainder of the other.',
    ],
    functionName: 'mergeTwoLists',
    params: [{ name: 'list1', type: 'ListNode' }, { name: 'list2', type: 'ListNode' }],
    returns: 'ListNode',
    tests: [
      { args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
      { args: [[], []], expected: [] },
      { args: [[], [0]], expected: [0] },
      { args: [[5], [1, 2, 3]], expected: [1, 2, 3, 5] },
    ],
    solution: {
      approach:
        'A dummy node avoids special-casing the head. Repeatedly attach the smaller of the two current nodes, then append whatever remains.',
      time: 'O(n + m)',
      space: 'O(1)',
      timeRank: 2,
      code: `function mergeTwoLists(list1, list2) {
  const dummy = new ListNode();
  let tail = dummy;
  while (list1 && list2) {
    if (list1.val <= list2.val) {
      tail.next = list1;
      list1 = list1.next;
    } else {
      tail.next = list2;
      list2 = list2.next;
    }
    tail = tail.next;
  }
  tail.next = list1 ?? list2;
  return dummy.next;
}`,
    },
  },
  {
    id: 47,
    title: 'Middle of a Linked List',
    difficulty: 'Easy',
    topic: 'Linked List',
    tags: ['Linked List', 'Two Pointers', 'Intern Classic'],
    description:
      'Given the `head` of a singly linked list, return its **middle node**. When the list has an even number of nodes there are two middle nodes; return the **second** one.\n\nThe expected output shows the list from the returned node to the end.',
    examples: [
      { input: 'head = [10,20,30]', output: '[20,30]' },
      { input: 'head = [4,8,15,16]', output: '[15,16]', explanation: 'The two middle nodes are 8 and 15; return the second one.' },
      { input: 'head = [7]', output: '[7]' },
    ],
    constraints: ['The number of nodes in the list is in the range [1, 100].', '-100 <= Node.val <= 100'],
    hints: [
      'One way: count the nodes in a first pass, then walk half that many steps. Can you find the middle in a single pass?',
      'Use two pointers that both start at the head but move at different speeds.',
      'If one pointer moves twice as fast as the other, where is the slow one when the fast one runs off the end?',
    ],
    functionName: 'middleNode',
    params: [{ name: 'head', type: 'ListNode' }],
    returns: 'ListNode',
    tests: [
      { args: [[10, 20, 30]], expected: [20, 30] },
      { args: [[4, 8, 15, 16]], expected: [15, 16] },
      { args: [[7]], expected: [7] },
      { args: [[1, 2]], expected: [2] },
      { args: [[1, 2, 3, 4, 5, 6]], expected: [4, 5, 6] },
      { args: [[-1, -2, -3, -4, -5]], expected: [-3, -4, -5] },
      { args: [[5, 5, 5, 5]], expected: [5, 5] },
    ],
    solution: {
      approach:
        'Move `slow` one node at a time and `fast` two nodes at a time. When `fast` can no longer take a full double step, `slow` has covered half the distance and sits on the middle node (the second middle for an even length).',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function middleNode(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}`,
    },
  },
  {
    id: 48,
    title: 'Remove Nth Node From End',
    difficulty: 'Medium',
    topic: 'Linked List',
    tags: ['Linked List', 'Two Pointers', 'Intern Classic'],
    description:
      'Given the `head` of a linked list and a number `n`, remove the `n`-th node **counting from the end** and return the head of the updated list. `n = 1` means the last node.\n\nTry to do it in a single pass over the list.',
    examples: [
      { input: 'head = [10,20,30,40], n = 1', output: '[10,20,30]' },
      { input: 'head = [10,20,30,40], n = 4', output: '[20,30,40]', explanation: 'The 4th node from the end is the head itself.' },
      { input: 'head = [1], n = 1', output: '[]' },
    ],
    constraints: ['The number of nodes in the list is in the range [1, 30].', '-100 <= Node.val <= 100', '1 <= n <= number of nodes'],
    hints: [
      'Removing a node means changing the `next` pointer of the node **before** it. What happens when the node to remove is the head, which has nothing before it?',
      'A dummy node placed in front of the head gives every real node a predecessor.',
      'Put a gap of `n` nodes between two pointers, then move them forward together. When the leading pointer reaches the end, where is the trailing one?',
    ],
    functionName: 'removeNthFromEnd',
    params: [{ name: 'head', type: 'ListNode' }, { name: 'n', type: 'number' }],
    returns: 'ListNode',
    tests: [
      { args: [[10, 20, 30, 40], 1], expected: [10, 20, 30] },
      { args: [[10, 20, 30, 40], 4], expected: [20, 30, 40] },
      { args: [[1], 1], expected: [] },
      { args: [[1, 2], 1], expected: [1] },
      { args: [[1, 2], 2], expected: [2] },
      { args: [[1, 2, 3, 4, 5], 3], expected: [1, 2, 4, 5] },
      { args: [[9, 8, 7], 2], expected: [9, 7] },
      { args: [[-1, -1, -1], 2], expected: [-1, -1] },
    ],
    solution: {
      approach:
        'Put a dummy node in front of the head so even the head has a predecessor. Move a `lead` pointer `n` steps ahead of a `trail` pointer, then advance both until `lead` is on the last node. `trail` is now just before the node to delete, so skip over it with `trail.next = trail.next.next`. Return `dummy.next`, which is the new head if the old one was removed.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let lead = dummy;
  let trail = dummy;
  for (let step = 0; step < n; step++) lead = lead.next;
  // keep the gap of n nodes until lead is on the last node
  while (lead.next) {
    lead = lead.next;
    trail = trail.next;
  }
  trail.next = trail.next.next; // skip the node being removed
  return dummy.next;
}`,
    },
  },
  {
    id: 55,
    title: 'Linked List Cycle',
    difficulty: 'Easy',
    topic: 'Linked List',
    tags: ['Linked List', 'Two Pointers', 'Hash Table'],
    description:
      'Given the `head` of a linked list, return `true` if the list contains a **cycle**: some node whose `next` pointer leads back to an earlier node, so following `next` would go on forever. Otherwise return `false`.\n\nIn the examples, a list is written as its values plus a number `pos`: the index of the node that the last node points back to, or `-1` if the last node points to `null`. `pos` is only how the tests describe the input. It is **not** passed to your function, which receives just `head`.\n\nCan you solve it with O(1) extra memory?',
    examples: [
      { input: 'head = [4,7,1,9], pos = 1', output: 'true', explanation: 'The last node (9) links back to the node at index 1 (7).' },
      { input: 'head = [5,6], pos = 0', output: 'true', explanation: 'The last node links back to the head.' },
      { input: 'head = [8,3,5], pos = -1', output: 'false', explanation: 'The last node points to null, so the list ends.' },
    ],
    constraints: ['The number of nodes in the list is in the range [0, 10^4].', '-10^5 <= Node.val <= 10^5', 'pos is -1 or a valid index in the list'],
    hints: [
      'A first version: walk the list and remember every node you visit in a Set. Meeting a node a second time means there is a cycle. That costs O(n) memory, though.',
      'Picture two runners on a track, one faster than the other. If the track is a loop, what eventually happens?',
      'Move one pointer one step at a time and another two steps at a time. Think about what each possible outcome tells you: the fast one reaching `null`, or the two meeting.',
    ],
    functionName: 'hasCycle',
    params: [{ name: 'head', type: 'ListNodeCycle' }],
    returns: 'boolean',
    tests: [
      { args: [{ values: [4, 7, 1, 9], pos: 1 }], expected: true },
      { args: [{ values: [5, 6], pos: 0 }], expected: true },
      { args: [{ values: [8, 3, 5], pos: -1 }], expected: false },
      { args: [{ values: [], pos: -1 }], expected: false },
      { args: [{ values: [1], pos: -1 }], expected: false },
      { args: [{ values: [1], pos: 0 }], expected: true },
      { args: [{ values: [2, 4, 6, 8], pos: 3 }], expected: true },
      { args: [{ values: [1, 2, 3, 4, 5], pos: 0 }], expected: true },
      { args: [{ values: [1, 1, 1, 1], pos: -1 }], expected: false },
    ],
    solution: {
      approach:
        "Floyd's cycle detection (tortoise and hare). Move `slow` one node per step and `fast` two nodes per step. Without a cycle, `fast` reaches the end of the list. With a cycle, both pointers end up going round the loop, and since `fast` gains one node on `slow` every step, it must land on `slow` eventually. Only two pointers are stored, so the extra space is O(1).",
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true; // fast caught up inside a loop
  }
  return false;
}`,
    },
  },

  // ======================= TREES =======================
  {
    id: 13,
    title: 'Maximum Depth of Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    tags: ['Tree', 'DFS', 'BFS'],
    description:
      "Given the `root` of a binary tree, return its maximum depth.\n\nA binary tree's **maximum depth** is the number of nodes along the longest path from the root node down to the farthest leaf node.",
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '3', explanation: 'The longest path is 3 → 20 → 15 (or 3 → 20 → 7).' },
      { input: 'root = [1,null,2]', output: '2' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 10^4].', '-100 <= Node.val <= 100'],
    hints: [
      "This is a classic recursion problem. What's the depth of an empty tree?",
      'The depth of a tree is 1 + the larger of the depths of its left and right subtrees.',
      'Alternatively, do a level-by-level BFS and count how many levels there are.',
    ],
    functionName: 'maxDepth',
    params: [{ name: 'root', type: 'TreeNode' }],
    returns: 'number',
    tests: [
      { args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
      { args: [[1, null, 2]], expected: 2 },
      { args: [[]], expected: 0 },
      { args: [[1, 2, 3, 4, null, null, null, 5]], expected: 4 },
    ],
    solution: {
      approach: 'Recursively: an empty tree has depth 0; otherwise the depth is 1 plus the deeper of the two subtrees.',
      time: 'O(n)',
      space: 'O(h) recursion stack',
      timeRank: 2,
      code: `function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
    },
  },
  {
    id: 20,
    title: 'Invert Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    tags: ['Tree', 'DFS', 'Recursion'],
    description: 'Given the `root` of a binary tree, invert the tree (mirror it left-to-right), and return its root.',
    examples: [
      { input: 'root = [4,2,7,1,3,6,9]', output: '[4,7,2,9,6,3,1]' },
      { input: 'root = [2,1,3]', output: '[2,3,1]' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 100].', '-100 <= Node.val <= 100'],
    hints: [
      'Inverting a tree means swapping the left and right child of every node.',
      'Recursion fits naturally: invert both subtrees, then swap them.',
      "Don't forget the base case — an empty tree inverts to itself.",
    ],
    functionName: 'invertTree',
    params: [{ name: 'root', type: 'TreeNode' }],
    returns: 'TreeNode',
    tests: [
      { args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1] },
      { args: [[2, 1, 3]], expected: [2, 3, 1] },
      { args: [[]], expected: [] },
      { args: [[1, 2]], expected: [1, null, 2] },
    ],
    solution: {
      approach: 'Swap the children of the current node, then recurse into both. Every node is visited once.',
      time: 'O(n)',
      space: 'O(h)',
      timeRank: 2,
      code: `function invertTree(root) {
  if (!root) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}`,
    },
  },
  {
    id: 21,
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    topic: 'Trees',
    tags: ['Tree', 'BFS', 'Queue'],
    description:
      "Given the `root` of a binary tree, return the **level order traversal** of its nodes' values (i.e., from left to right, level by level).",
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]' },
      { input: 'root = [1]', output: '[[1]]' },
      { input: 'root = []', output: '[]' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 2000].', '-1000 <= Node.val <= 1000'],
    hints: [
      'Breadth-first search visits nodes level by level. Which data structure does BFS use?',
      'Use a queue. At the start of each level, the queue holds exactly the nodes of that level.',
      'Record the queue length before processing a level, pop that many nodes, and push their children.',
    ],
    functionName: 'levelOrder',
    params: [{ name: 'root', type: 'TreeNode' }],
    returns: 'number[][]',
    tests: [
      { args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]] },
      { args: [[1]], expected: [[1]] },
      { args: [[]], expected: [] },
      { args: [[1, 2, 3, 4, null, null, 5]], expected: [[1], [2, 3], [4, 5]] },
    ],
    solution: {
      approach:
        'BFS with a queue, processing one level per iteration: snapshot the current queue as the level, collect its values, and build the next level from their children.',
      time: 'O(n)',
      space: 'O(n)',
      timeRank: 2,
      code: `function levelOrder(root) {
  if (!root) return [];
  const result = [];
  let level = [root];
  while (level.length) {
    result.push(level.map((node) => node.val));
    const next = [];
    for (const node of level) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    level = next;
  }
  return result;
}`,
    },
  },
  {
    id: 49,
    title: 'Same Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    tags: ['Tree', 'DFS', 'Recursion', 'Intern Classic'],
    description:
      'Given the roots of two binary trees `p` and `q`, return `true` if they are the same tree: the same **shape**, with the same **value** in every matching position.',
    examples: [
      { input: 'p = [4,2,7], q = [4,2,7]', output: 'true' },
      { input: 'p = [5,3], q = [5,null,3]', output: 'false', explanation: 'The values match, but 3 is a left child in p and a right child in q.' },
      { input: 'p = [1,2,1], q = [1,1,2]', output: 'false' },
    ],
    constraints: ['The number of nodes in each tree is in the range [0, 100].', '-10^4 <= Node.val <= 10^4'],
    hints: [
      'Two trees are equal when their roots match, their left subtrees are equal and their right subtrees are equal. That description is already recursive.',
      'Sort out the base cases first: what if both nodes are null? What if only one of them is?',
      'When both nodes exist, compare their values, then compare the left children with each other and the right children with each other.',
    ],
    functionName: 'isSameTree',
    params: [{ name: 'p', type: 'TreeNode' }, { name: 'q', type: 'TreeNode' }],
    returns: 'boolean',
    tests: [
      { args: [[4, 2, 7], [4, 2, 7]], expected: true },
      { args: [[5, 3], [5, null, 3]], expected: false },
      { args: [[1, 2, 1], [1, 1, 2]], expected: false },
      { args: [[], []], expected: true },
      { args: [[1], []], expected: false },
      { args: [[], [1]], expected: false },
      { args: [[1, 2, 3, 4], [1, 2, 3, 5]], expected: false },
      { args: [[-1, -2], [-1, -2]], expected: true },
      { args: [[2, 2, 2], [2, 2, 2]], expected: true },
    ],
    solution: {
      approach:
        'Recurse on both trees together. Two null nodes are equal; one null and one real node are not. Otherwise the values must match and the left pair and right pair of subtrees must both be the same tree.',
      time: 'O(n)',
      space: 'O(h) recursion stack',
      timeRank: 2,
      code: `function isSameTree(p, q) {
  if (!p && !q) return true;
  if (!p || !q || p.val !== q.val) return false;
  return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`,
    },
  },
  {
    id: 50,
    title: 'Symmetric Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    tags: ['Tree', 'DFS', 'BFS', 'Intern Classic'],
    description:
      'Given the `root` of a binary tree, return `true` if the tree is a **mirror image of itself** around its centre line, and `false` otherwise. An empty tree counts as symmetric.',
    examples: [
      { input: 'root = [7,3,3,1,5,5,1]', output: 'true' },
      { input: 'root = [7,3,3,null,5,null,5]', output: 'false', explanation: 'Both 5s are right children, so the two sides do not mirror each other.' },
      { input: 'root = [1]', output: 'true' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 1000].', '-100 <= Node.val <= 100'],
    hints: [
      'The tree is symmetric when its left subtree is a mirror image of its right subtree. That means comparing **two** nodes at a time, not one.',
      'Write a helper `mirror(a, b)` that decides whether two subtrees are mirror images of each other.',
      'For `a` and `b` to mirror each other, their values must match, and the outer pair of children and the inner pair of children must mirror each other too.',
    ],
    functionName: 'isSymmetric',
    params: [{ name: 'root', type: 'TreeNode' }],
    returns: 'boolean',
    tests: [
      { args: [[7, 3, 3, 1, 5, 5, 1]], expected: true },
      { args: [[7, 3, 3, null, 5, null, 5]], expected: false },
      { args: [[1]], expected: true },
      { args: [[]], expected: true },
      { args: [[1, 2]], expected: false },
      { args: [[1, 2, 3]], expected: false },
      { args: [[1, -2, -2]], expected: true },
      { args: [[2, 4, 4, null, 6, 6, null]], expected: true },
      { args: [[1, 2, 2, 2, null, 2]], expected: false },
    ],
    solution: {
      approach:
        'Compare the left and right subtrees with a helper `mirror(a, b)`. Two nulls mirror each other; a null and a node do not. Otherwise the values must match, `a.left` must mirror `b.right` (the outer pair) and `a.right` must mirror `b.left` (the inner pair).',
      time: 'O(n)',
      space: 'O(h) recursion stack',
      timeRank: 2,
      code: `function isSymmetric(root) {
  const mirror = (a, b) => {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return !root || mirror(root.left, root.right);
}`,
    },
  },
  {
    id: 51,
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    topic: 'Trees',
    tags: ['Tree', 'DFS', 'Binary Search Tree', 'Intern Classic'],
    description:
      'Given the `root` of a binary tree, return `true` if it is a valid **binary search tree (BST)**.\n\nIn a valid BST, every value in a node\'s left subtree is **strictly smaller** than the node\'s value, every value in its right subtree is **strictly larger**, and both subtrees are valid BSTs themselves. Duplicate values are not allowed. An empty tree is a valid BST.',
    examples: [
      { input: 'root = [8,4,10,2,6]', output: 'true' },
      {
        input: 'root = [5,4,6,null,null,3,7]',
        output: 'false',
        explanation: '3 is a fine left child for 6, but it sits in the right subtree of 5, so it would have to be larger than 5.',
      },
      { input: 'root = [2,2]', output: 'false', explanation: 'Duplicates are not allowed.' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 10^4].', '-2^31 <= Node.val <= 2^31 - 1'],
    hints: [
      'Checking only that each node is bigger than its left child and smaller than its right child is not enough. The second example shows why.',
      'Each node has to fit inside a range of allowed values set by **all** of its ancestors, not just its parent.',
      'Pass a lower and an upper bound down the recursion. How should the bounds change when you step into a left child? Into a right child?',
    ],
    functionName: 'isValidBST',
    params: [{ name: 'root', type: 'TreeNode' }],
    returns: 'boolean',
    tests: [
      { args: [[8, 4, 10, 2, 6]], expected: true },
      { args: [[5, 4, 6, null, null, 3, 7]], expected: false },
      { args: [[2, 2]], expected: false },
      { args: [[]], expected: true },
      { args: [[1]], expected: true },
      { args: [[-3, -5, 0]], expected: true },
      { args: [[10, 5, 15, null, null, 6, 20]], expected: false },
      { args: [[3, 1, 5, null, 2, 4, 6]], expected: true },
      { args: [[3, 1, 5, null, 4]], expected: false },
      { args: [[1, null, 1]], expected: false },
      { args: [[2147483647]], expected: true },
    ],
    solution: {
      approach:
        'Recurse with an allowed range `(low, high)`, starting from `(-Infinity, Infinity)`. A node is valid if `low < node.val < high`. Its left child inherits `(low, node.val)` and its right child `(node.val, high)`, so every ancestor\'s limit is carried down to the deepest nodes.',
      time: 'O(n)',
      space: 'O(h) recursion stack',
      timeRank: 2,
      code: `function isValidBST(root) {
  const check = (node, low, high) => {
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    // going left tightens the upper bound, going right the lower one
    return check(node.left, low, node.val) && check(node.right, node.val, high);
  };
  return check(root, -Infinity, Infinity);
}`,
    },
  },
  {
    id: 52,
    title: 'Path Sum',
    difficulty: 'Easy',
    topic: 'Trees',
    tags: ['Tree', 'DFS', 'Recursion', 'Intern Classic'],
    description:
      'Given the `root` of a binary tree and a number `target`, return `true` if some path from the root down to a **leaf** has values that add up to `target`.\n\nA leaf is a node with no children. An empty tree has no paths at all, so the answer for it is always `false`.',
    examples: [
      { input: 'root = [1,2,3], target = 4', output: 'true', explanation: 'The path 1 → 3 ends at a leaf and adds up to 4.' },
      { input: 'root = [1,2,3], target = 1', output: 'false', explanation: 'The root is not a leaf, so a path has to continue down to 2 or 3.' },
      { input: 'root = [], target = 0', output: 'false' },
    ],
    constraints: ['The number of nodes in the tree is in the range [0, 5000].', '-1000 <= Node.val <= 1000', '-1000 <= target <= 1000'],
    hints: [
      'As you move down the tree, keep track of how much of `target` is still left to reach.',
      'At each node, subtract its value from what is left and pass the remainder on to its children.',
      'Only check whether the remainder is exactly 0 when you are standing on a **leaf**. A missing child is not the end of a path.',
    ],
    functionName: 'hasPathSum',
    params: [{ name: 'root', type: 'TreeNode' }, { name: 'target', type: 'number' }],
    returns: 'boolean',
    tests: [
      { args: [[1, 2, 3], 4], expected: true },
      { args: [[1, 2, 3], 1], expected: false },
      { args: [[], 0], expected: false },
      { args: [[7], 7], expected: true },
      { args: [[1, 2], 1], expected: false },
      { args: [[1, 2], 3], expected: true },
      { args: [[-2, null, -3], -5], expected: true },
      { args: [[10, 5, -3, 3, 2, null, 11], 18], expected: true },
      { args: [[10, 5, -3, 3, 2, null, 11], 15], expected: false },
      { args: [[0, 1, 1], 0], expected: false },
    ],
    solution: {
      approach:
        'Recurse with the amount still needed. An empty tree never matches. At a node, subtract its value; if the node is a leaf, the path works exactly when nothing is left. Otherwise try the left and right subtrees with the new remainder.',
      time: 'O(n)',
      space: 'O(h) recursion stack',
      timeRank: 2,
      code: `function hasPathSum(root, target) {
  if (!root) return false;
  const remaining = target - root.val;
  if (!root.left && !root.right) return remaining === 0; // leaf
  return hasPathSum(root.left, remaining) || hasPathSum(root.right, remaining);
}`,
    },
  },

  // ======================= GRAPHS =======================
  {
    id: 25,
    title: 'Number of Islands',
    difficulty: 'Medium',
    topic: 'Graphs',
    tags: ['Matrix', 'DFS', 'BFS', 'Union Find'],
    description:
      "Given an `m x n` 2D grid of `'1'`s (land) and `'0'`s (water), return the number of islands.\n\nAn **island** is surrounded by water and is formed by connecting adjacent land cells horizontally or vertically.",
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: '1' },
      { input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', output: '3' },
    ],
    constraints: ['m == grid.length', 'n == grid[i].length', '1 <= m, n <= 300', "grid[i][j] is '0' or '1'."],
    hints: [
      'Treat the grid as a graph where each land cell connects to its land neighbours.',
      'Scan every cell. When you find unvisited land, you have found a new island.',
      'From that cell, flood-fill (DFS or BFS) to mark the whole island as visited — e.g. by setting cells to "0".',
    ],
    functionName: 'numIslands',
    params: [{ name: 'grid', type: 'string[][]' }],
    returns: 'number',
    tests: [
      {
        args: [[['1', '1', '1', '1', '0'], ['1', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]],
        expected: 1,
      },
      {
        args: [[['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]],
        expected: 3,
      },
      { args: [[['1']]], expected: 1 },
      { args: [[['0']]], expected: 0 },
      { args: [[['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']]], expected: 5 },
    ],
    solution: {
      approach:
        'Iterate over every cell. Each time an unvisited land cell is found, increment the count and sink the entire island with DFS so it is never counted again.',
      time: 'O(m · n)',
      space: 'O(m · n) worst-case recursion',
      code: `function numIslands(grid) {
  const rows = grid.length, cols = grid[0].length;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
  };
  let islands = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        islands++;
        sink(r, c);
      }
    }
  }
  return islands;
}`,
    },
  },

  // ======================= INTERVALS =======================
  {
    id: 26,
    title: 'Merge Intervals',
    difficulty: 'Medium',
    topic: 'Intervals',
    tags: ['Array', 'Sorting'],
    description:
      'Given an array of `intervals` where `intervals[i] = [start, end]`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.',
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: '[1,3] and [2,6] overlap, so they merge into [1,6].' },
      { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]', explanation: 'Intervals that touch are considered overlapping.' },
    ],
    constraints: ['1 <= intervals.length <= 10^4', 'intervals[i].length == 2', '0 <= start <= end <= 10^4'],
    hints: [
      'Overlaps are much easier to detect if the intervals are in some order. Which order?',
      'Sort by start time. Now an interval overlaps the previous merged one iff its start <= the previous end.',
      'Walk the sorted list: either extend the last merged interval\'s end, or start a new merged interval.',
    ],
    functionName: 'merge',
    params: [{ name: 'intervals', type: 'number[][]' }],
    returns: 'number[][]',
    compare: 'nestedUnordered',
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
      { args: [[[5, 6]]], expected: [[5, 6]] },
    ],
    solution: {
      approach:
        'Sort by start. Keep a result list; each interval either overlaps the last merged interval (extend its end with `max`) or begins a new one.',
      time: 'O(n log n)',
      space: 'O(n)',
      timeRank: 3,
      code: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of intervals) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}`,
    },
  },
  {
    id: 53,
    title: 'Meeting Rooms',
    difficulty: 'Easy',
    topic: 'Intervals',
    tags: ['Array', 'Sorting', 'Intern Classic'],
    description:
      'You are given a list of meetings, where `intervals[i] = [start, end]`. Return `true` if one person could attend **all** of them, meaning no two meetings overlap.\n\nA meeting that ends at time 10 and another that starts at time 10 do **not** overlap: you can walk straight from one into the next.',
    examples: [
      {
        input: 'intervals = [[9,10],[13,15],[10,12]]',
        output: 'true',
        explanation: 'In order of start time: 9–10, 10–12, 13–15. Each meeting ends before or exactly when the next one starts.',
      },
      { input: 'intervals = [[1,5],[4,8]]', output: 'false', explanation: 'The first meeting is still going at time 4.' },
      { input: 'intervals = []', output: 'true' },
    ],
    constraints: ['0 <= intervals.length <= 10^4', 'intervals[i].length == 2', '0 <= start < end <= 10^6'],
    hints: [
      'Comparing every pair of meetings works but costs O(n²). What order would make overlaps easy to spot?',
      'Once the meetings are sorted by start time, an overlap can only happen between two meetings that are **next to each other** in the list.',
      'Compare each meeting\'s start with the end of the meeting just before it. Remember that touching (start equal to the previous end) is fine.',
    ],
    functionName: 'canAttendAll',
    params: [{ name: 'intervals', type: 'number[][]' }],
    returns: 'boolean',
    tests: [
      { args: [[[9, 10], [13, 15], [10, 12]]], expected: true },
      { args: [[[1, 5], [4, 8]]], expected: false },
      { args: [[]], expected: true },
      { args: [[[3, 4]]], expected: true },
      { args: [[[1, 2], [1, 2]]], expected: false },
      { args: [[[0, 1], [1, 2], [2, 3]]], expected: true },
      { args: [[[1, 10], [2, 3]]], expected: false },
      { args: [[[5, 8], [1, 3], [2, 4]]], expected: false },
      { args: [[[7, 9], [0, 2], [3, 6]]], expected: true },
    ],
    solution: {
      approach:
        'Sort the meetings by start time. After sorting, if any two meetings overlap then some neighbouring pair does, so a single pass comparing each start with the previous end is enough. A start strictly before the previous end is a clash; equal times are allowed. The sort dominates the cost.',
      time: 'O(n log n)',
      space: 'O(n) for the sorted copy',
      timeRank: 3,
      code: `function canAttendAll(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < sorted.length; i++) {
    // starts before the previous meeting has ended
    if (sorted[i][0] < sorted[i - 1][1]) return false;
  }
  return true;
}`,
    },
  },

  // ======================= GREEDY =======================
  {
    id: 4,
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    topic: 'Greedy',
    tags: ['Array', 'Dynamic Programming', "Kadane's Algorithm"],
    description:
      'Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the **largest sum**, and return its sum.',
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'The subarray [4,-1,2,1] has the largest sum, 6.' },
      { input: 'nums = [1]', output: '1' },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    hints: [
      "This is a classic problem solved by Kadane's Algorithm.",
      'At each position you have two choices: start a new subarray here, or extend the previous one.',
      'Track the best sum ending at the current position. If the running sum becomes negative, starting fresh is better.',
    ],
    functionName: 'maxSubArray',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[1]], expected: 1 },
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [[-3, -1, -2]], expected: -1 },
      { args: [[-2, -1]], expected: -1 },
    ],
    solution: {
      approach:
        "Kadane's algorithm: the best subarray ending at i is either nums[i] alone or nums[i] plus the best subarray ending at i−1. Track that and the global maximum.",
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function maxSubArray(nums) {
  let current = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
    },
  },
  {
    id: 29,
    title: 'Jump Game',
    difficulty: 'Medium',
    topic: 'Greedy',
    tags: ['Array', 'Greedy', 'Dynamic Programming'],
    description:
      'You are given an integer array `nums`. You start at the first index, and each element represents your **maximum** jump length from that position.\n\nReturn `true` if you can reach the last index, or `false` otherwise.',
    examples: [
      { input: 'nums = [2,3,1,1,4]', output: 'true', explanation: 'Jump 1 step from index 0 to 1, then 3 steps to the last index.' },
      { input: 'nums = [3,2,1,0,4]', output: 'false', explanation: 'You will always arrive at index 3, whose jump length is 0.' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i] <= 10^5'],
    hints: [
      'You don\'t need to know the exact path — only how far you can possibly get.',
      'Track the furthest index reachable so far as you scan left to right.',
      'If you ever stand on an index beyond the furthest reachable one, you are stuck.',
    ],
    functionName: 'canJump',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'boolean',
    tests: [
      { args: [[2, 3, 1, 1, 4]], expected: true },
      { args: [[3, 2, 1, 0, 4]], expected: false },
      { args: [[0]], expected: true },
      { args: [[2, 0, 0]], expected: true },
      { args: [[1, 0, 1]], expected: false },
    ],
    solution: {
      approach: 'Greedily maintain the furthest reachable index. If the scan ever passes it, the end is unreachable.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`,
    },
  },

  // ======================= DYNAMIC PROGRAMMING =======================
  {
    id: 22,
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    topic: 'Dynamic Programming',
    tags: ['Dynamic Programming', 'Math', 'Memoization'],
    description:
      'You are climbing a staircase. It takes `n` steps to reach the top.\n\nEach time you can climb either 1 or 2 steps. In how many distinct ways can you climb to the top?',
    examples: [
      { input: 'n = 2', output: '2', explanation: '1 + 1, or 2.' },
      { input: 'n = 3', output: '3', explanation: '1 + 1 + 1, 1 + 2, or 2 + 1.' },
    ],
    constraints: ['1 <= n <= 45'],
    hints: [
      'How can you reach step n? Only from step n−1 or step n−2.',
      'So ways(n) = ways(n−1) + ways(n−2). Does that sequence look familiar?',
      'Naive recursion is exponential. Iterate bottom-up keeping just the last two values.',
    ],
    functionName: 'climbStairs',
    params: [{ name: 'n', type: 'number' }],
    returns: 'number',
    tests: [
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [1], expected: 1 },
      { args: [5], expected: 8 },
      { args: [10], expected: 89 },
      { args: [45], expected: 1836311903 },
    ],
    solution: {
      approach: 'ways(n) = ways(n−1) + ways(n−2) — the Fibonacci recurrence. Compute it bottom-up with two variables.',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function climbStairs(n) {
  let a = 1, b = 1; // ways(0), ways(1)
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}`,
    },
  },
  {
    id: 23,
    title: 'House Robber',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    tags: ['Array', 'Dynamic Programming'],
    description:
      'You are a robber planning to rob houses along a street. Each house has some money, but **adjacent houses have connected alarms** — you cannot rob two adjacent houses on the same night.\n\nGiven an integer array `nums` of the amount of money in each house, return the maximum amount you can rob.',
    examples: [
      { input: 'nums = [1,2,3,1]', output: '4', explanation: 'Rob house 1 (1) and house 3 (3): 1 + 3 = 4.' },
      { input: 'nums = [2,7,9,3,1]', output: '12', explanation: 'Rob houses 1, 3 and 5: 2 + 9 + 1 = 12.' },
    ],
    constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 400'],
    hints: [
      'For each house, you either rob it or skip it.',
      'If you rob house i, you add nums[i] to the best result up to house i−2. If you skip it, you keep the best result up to i−1.',
      'best(i) = max(best(i−1), best(i−2) + nums[i]). Keep only two running values.',
    ],
    functionName: 'rob',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[1, 2, 3, 1]], expected: 4 },
      { args: [[2, 7, 9, 3, 1]], expected: 12 },
      { args: [[2, 1, 1, 2]], expected: 4 },
      { args: [[5]], expected: 5 },
      { args: [[1, 2]], expected: 2 },
    ],
    solution: {
      approach: 'At each house choose the better of skipping it (keep `prev`) or robbing it (`prev2 + nums[i]`).',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function rob(nums) {
  let prev2 = 0, prev = 0;
  for (const money of nums) {
    [prev2, prev] = [prev, Math.max(prev, prev2 + money)];
  }
  return prev;
}`,
    },
  },
  {
    id: 24,
    title: 'Coin Change',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    tags: ['Array', 'Dynamic Programming', 'BFS'],
    description:
      'You are given an integer array `coins` of different denominations and an integer `amount`.\n\nReturn the **fewest number of coins** needed to make up that amount. If it cannot be made up by any combination of the coins, return `-1`. You have an infinite number of each coin.',
    examples: [
      { input: 'coins = [1,2,5], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: 'coins = [2], amount = 3', output: '-1' },
      { input: 'coins = [1], amount = 0', output: '0' },
    ],
    constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    hints: [
      'Greedy (always take the biggest coin) fails — try coins [1,3,4] and amount 6.',
      'Let dp[x] be the fewest coins to make amount x. What is dp[0]?',
      'dp[x] = 1 + min(dp[x − coin]) over all coins ≤ x. Build it from 1 up to amount.',
    ],
    functionName: 'coinChange',
    params: [{ name: 'coins', type: 'number[]' }, { name: 'amount', type: 'number' }],
    returns: 'number',
    tests: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[186, 419, 83, 408], 6249], expected: 20 },
    ],
    solution: {
      approach:
        'Bottom-up DP over amounts. `dp[x]` is the fewest coins summing to x; each coin offers the candidate `dp[x - coin] + 1`.',
      time: 'O(amount · coins)',
      space: 'O(amount)',
      code: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let x = 1; x <= amount; x++) {
    for (const coin of coins) {
      if (coin <= x) dp[x] = Math.min(dp[x], dp[x - coin] + 1);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    },
  },
  {
    id: 54,
    title: 'Unique Paths',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    tags: ['Math', 'Dynamic Programming', 'Combinatorics'],
    description:
      'A robot stands in the **top-left** cell of a grid with `m` rows and `n` columns, and wants to reach the **bottom-right** cell. On each move it can go one cell **right** or one cell **down**, never left or up.\n\nReturn the number of different routes the robot can take.',
    examples: [
      { input: 'm = 3, n = 7', output: '28' },
      {
        input: 'm = 3, n = 2',
        output: '3',
        explanation: 'The robot needs 2 moves down and 1 move right, in any order: right-down-down, down-right-down or down-down-right.',
      },
      { input: 'm = 1, n = 1', output: '1', explanation: 'The robot already stands on the goal, and staying put counts as one route.' },
    ],
    constraints: ['1 <= m, n <= 20'],
    hints: [
      'Think about the last move into any cell: the robot arrived either from the cell above or from the cell on the left.',
      'So the routes into a cell are the routes into the cell above plus the routes into the cell to its left. How many routes reach each cell of the first row, or of the first column?',
      'You don\'t need the whole grid. One array as wide as a row is enough if you update it from left to right, once per row.',
    ],
    functionName: 'uniquePaths',
    params: [{ name: 'm', type: 'number' }, { name: 'n', type: 'number' }],
    returns: 'number',
    tests: [
      { args: [3, 7], expected: 28 },
      { args: [3, 2], expected: 3 },
      { args: [1, 1], expected: 1 },
      { args: [1, 5], expected: 1 },
      { args: [4, 1], expected: 1 },
      { args: [2, 2], expected: 2 },
      { args: [3, 3], expected: 6 },
      { args: [7, 3], expected: 28 },
      { args: [10, 10], expected: 48620 },
      { args: [20, 20], expected: 35345263800 },
    ],
    solution: {
      approach:
        'Every cell in the first row and first column can be reached in exactly one way. Any other cell is reached from above or from the left, so its count is the sum of those two. Keep a single array `row`, where `row[c]` holds the count for column `c` of the current row. Updating `row[c] += row[c - 1]` from left to right adds "from the left" (just updated) to "from above" (the old value).\n\n**Follow-up:** every route is an arrangement of `m - 1` moves down and `n - 1` moves right, so the answer is the binomial coefficient C(m + n - 2, m - 1), which can be computed in O(min(m, n)) time.',
      time: 'O(m · n)',
      space: 'O(n)',
      timeRank: 4,
      code: `function uniquePaths(m, n) {
  const row = new Array(n).fill(1); // routes into each cell of the current row
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      row[c] += row[c - 1]; // from above (old value) + from the left
    }
  }
  return row[n - 1];
}`,
    },
  },

  // ======================= BIT MANIPULATION =======================
  {
    id: 30,
    title: 'Single Number',
    difficulty: 'Easy',
    topic: 'Bit Manipulation',
    tags: ['Array', 'Bit Manipulation'],
    description:
      'Given a non-empty array of integers `nums`, every element appears **twice** except for one. Find that single one.\n\nYou must implement a solution with linear runtime complexity and use only constant extra space.',
    examples: [
      { input: 'nums = [2,2,1]', output: '1' },
      { input: 'nums = [4,1,2,1,2]', output: '4' },
    ],
    constraints: ['1 <= nums.length <= 3 * 10^4', 'Each element appears twice except for one element which appears once.'],
    hints: [
      'A hash set works, but uses O(n) space. Is there a trick with constant space?',
      'Think about XOR: what is `a ^ a`? What is `a ^ 0`?',
      'XOR is commutative and associative, so XOR-ing every number cancels out all the pairs.',
    ],
    functionName: 'singleNumber',
    params: [{ name: 'nums', type: 'number[]' }],
    returns: 'number',
    tests: [
      { args: [[2, 2, 1]], expected: 1 },
      { args: [[4, 1, 2, 1, 2]], expected: 4 },
      { args: [[1]], expected: 1 },
      { args: [[-1, -1, -2]], expected: -2 },
    ],
    solution: {
      approach: 'XOR all numbers: pairs cancel (`a ^ a = 0`) and the single value remains (`a ^ 0 = a`).',
      time: 'O(n)',
      space: 'O(1)',
      timeRank: 2,
      code: `function singleNumber(nums) {
  return nums.reduce((acc, n) => acc ^ n, 0);
}`,
    },
  },
];

const slugify = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const LIST_DEF = `/**
 * Definition for singly-linked list (already provided — no need to declare it):
 * class ListNode {
 *   constructor(val = 0, next = null) { this.val = val; this.next = next; }
 * }
 */
`;

const TREE_DEF = `/**
 * Definition for a binary tree node (already provided — no need to declare it):
 * class TreeNode {
 *   constructor(val = 0, left = null, right = null) {
 *     this.val = val; this.left = left; this.right = right;
 *   }
 * }
 */
`;

// Internal test-only types and the type the user should see for them.
const SHOWN_TYPE = { ListNodeCycle: 'ListNode' };
const shownType = (type) => SHOWN_TYPE[type] ?? type;

function buildStarterCode(p) {
  const types = [...p.params.map((x) => x.type), p.returns].map(shownType);
  const header = types.includes('ListNode') ? LIST_DEF : types.includes('TreeNode') ? TREE_DEF : '';
  const doc = [
    '/**',
    ...p.params.map((x) => ` * @param {${shownType(x.type)}} ${x.name}`),
    ` * @return {${p.returns}}`,
    ' */',
  ].join('\n');
  const args = p.params.map((x) => x.name).join(', ');
  return `${header}${doc}\nfunction ${p.functionName}(${args}) {\n  \n}\n`;
}

export const PROBLEMS = RAW_PROBLEMS.map((p) => ({
  compare: 'exact',
  ...p,
  slug: slugify(p.title),
  starterCode: buildStarterCode(p),
})).sort((a, b) => a.id - b.id);

const BY_SLUG = new Map(PROBLEMS.map((p) => [p.slug, p]));
const BY_ID = new Map(PROBLEMS.map((p) => [p.id, p]));

export const getProblemBySlug = (slug) => BY_SLUG.get(slug);
export const getProblemById = (id) => BY_ID.get(id);

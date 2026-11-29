// Problem bank.
//
// Each problem is executable: `functionName`, `params` and `returns` describe the
// signature the user implements, and `tests` are run in a sandboxed Web Worker.
// The first SAMPLE_COUNT tests are the "Run" samples; "Submit" runs all of them.
//
// Param/return types `ListNode` and `TreeNode` are converted automatically from the
// LeetCode-style array notation used in tests (e.g. [1,2,3] or [3,9,20,null,null,15,7]).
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

function buildStarterCode(p) {
  const types = [...p.params.map((x) => x.type), p.returns];
  const header = types.includes('ListNode') ? LIST_DEF : types.includes('TreeNode') ? TREE_DEF : '';
  const doc = [
    '/**',
    ...p.params.map((x) => ` * @param {${x.type}} ${x.name}`),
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

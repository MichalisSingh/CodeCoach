import React, { useState, useEffect } from 'react';
import { Lightbulb, Send, RotateCcw, Code, Target, Clock, TrendingUp, CheckCircle } from 'lucide-react';

const SAMPLE_PROBLEMS = [
  {
    id: 1,
    title: "Two Sum",
    difficulty: "Easy",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    examples: [
      { 
        input: "nums = [2,7,11,15], target = 9", 
        output: "[0,1]"
      },
      { 
        input: "nums = [3,2,4], target = 6", 
        output: "[1,2]"
      }
    ],
    constraints: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "Only one valid answer exists"],
    hints: [
      "Think about what data structure allows you to check if a number exists in constant time.",
      "As you iterate through the array, you can store each number you've seen along with its index.",
      "For each number, calculate what its complement would need to be (target - current number), then check if you've seen that complement before."
    ]
  },
  {
    id: 2,
    title: "Valid Parentheses",
    difficulty: "Easy",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets, and open brackets must be closed in the correct order.",
    examples: [
      { 
        input: 's = "()"',
        output: "true"
      },
      { 
        input: 's = "()[]{}"',
        output: "true" 
      },
      { 
        input: 's = "(]"',
        output: "false"
      }
    ],
    constraints: ["1 <= s.length <= 10^4", "s consists of parentheses only '()[]{}'"],
    hints: [
      "Think about the Last-In-First-Out (LIFO) property. What data structure works this way?",
      "When you encounter an opening bracket, you need to remember it. When you find a closing bracket, it should match the most recent opening bracket.",
      "Use a stack! Push opening brackets onto it, and when you see a closing bracket, check if it matches the top of the stack."
    ]
  },
  {
    id: 3,
    title: "Reverse Linked List",
    difficulty: "Easy",
    description: "Given the head of a singly linked list, reverse the list, and return the reversed list.",
    examples: [
      { 
        input: "head = [1,2,3,4,5]",
        output: "[5,4,3,2,1]"
      },
      {
        input: "head = [1,2]", 
        output: "[2,1]"
      }
    ],
    constraints: ["The number of nodes in the list is the range [0, 5000]", "-5000 <= Node.val <= 5000"],
    hints: [
      "Think about reversing the direction of the pointers. Each node's 'next' should point to its previous node instead.",
      "You'll need to keep track of three pointers: the previous node, current node, and next node.",
      "Iterate through the list, and for each node, change its 'next' pointer to point to the previous node. Don't forget to handle the edge case of an empty list!"
    ]
  },
  {
    id: 4,
    title: "Maximum Subarray",
    difficulty: "Medium",
    description: "Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.",
    examples: [
      { 
        input: "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        output: "6 (subarray [4,-1,2,1])"
      },
      { 
        input: "nums = [1]",
        output: "1"
      }
    ],
    constraints: ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"],
    hints: [
      "This is a classic dynamic programming problem known as Kadane's Algorithm.",
      "At each position, you have two choices: start a new subarray from this position, or extend the previous subarray.",
      "Keep track of the maximum sum ending at the current position. If adding the current number to the previous sum makes it negative, it's better to start fresh."
    ]
  },
  {
    id: 5,
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    description: "You are given the heads of two sorted linked lists list1 and list2. Merge the two lists in a one sorted list. The list should be made by splicing together the nodes of the first two lists.",
    examples: [
      { 
        input: "list1 = [1,2,4], list2 = [1,3,4]",
        output: "[1,1,2,3,4,4]"
      },
      { 
        input: "list1 = [], list2 = []",
        output: "[]" 
      }
    ],
    constraints: ["The number of nodes in both lists is in the range [0, 50]", "-100 <= Node.val <= 100"],
    hints: [
      "Use a dummy head node to simplify the logic of building the merged list.",
      "Compare the values at the current positions of both lists and attach the smaller one to your result.",
      "Keep moving the pointer of the list from which you took the node, and continue until one list is exhausted."
    ]
  },
  {
    id: 6,
    title: "Contains Duplicate",
    difficulty: "Easy",
    description: "Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.",
    examples: [
      { 
        input: "nums = [1,2,3,1]",
        output: "true"
      },
      { 
        input: "nums = [1,2,3,4]",
        output: "false"
      }
    ],
    constraints: ["1 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"],
    hints: [
      "Think about a data structure that can store unique elements and check for existence in O(1) time.",
      "A Set is perfect for this! As you iterate through the array, add each number to the Set.",
      "Before adding, check if the number already exists in the Set. If it does, you've found a duplicate!"
    ]
  },
  {
    id: 7,
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    description: "You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.",
    examples: [
      { 
        input: "prices = [7,1,5,3,6,4]",
        output: "5 (buy on day 2 at price 1, sell on day 5 at price 6)"
      },
      { 
        input: "prices = [7,6,4,3,1]",
        output: "0 (no profit is possible)"
      }
    ],
    constraints: ["1 <= prices.length <= 10^5", "0 <= prices[i] <= 10^4"],
    hints: [
      "Think about tracking the minimum price seen so far as you iterate through the array. ",
      "As you iterate through the prices, update the minimum price when you find a new lower price.",
      "Calculate the potential profit at each price by subtracting the minimum price from the current price, and update the maximum profit if this potential profit is higher."
    ]
  },
  {
    id: 8,
    title: "Product of Array Except Self",
    difficulty: "Medium",
    description: "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer. You must write an algorithm that runs in O(n) time and without using the division operation.",
    examples: [
      {
        input: "nums = [1,2,3,4]",
        output: "[24,12,8,6]"
      },
      {
        input: "nums = [-1,1,0,-3,3]",
        output: "[0,0,9,0,0]"
      }
    ],
    constraints: ["2 <= nums.length <= 10^5", "-30 <= nums[i] <= 30", "The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer."],
    hints: [
      "Think about the products to the left and right of each index separately.",
      "First pass: calculate the product of all elements to the left of all positions.",
      "Second pass: calculate the product of all elements to the right of all positions.",
      "Multiply the left and right products for each index to get the final result. This gives you o(n) time with o(1) extra space (excluding the output array)."
    ]
  },
  {
    id: 9,
    title: "Find Minimum in Rotated Sorted Array",
    difficulty: "Medium",
    description: "Suppose an array of length n sorted in ascending order is rotated between 1 and n times. For example, the array nums = [0,1,2,4,5,6,7] might become: [4,5,6,7,0,1,2] if it was rotated 4 times, or {0,1,2,4,5,6,7} if it was rotated 7 times.Notice that rotating an array [a[0], a[1], a[2], ..., a[n-1]] 1 time results in the array [a[n-1], a[0], a[1], a[2], ..., a[n-2]]. Given the sorted rotated array nums of unique elements, return the minimum element of this array. You must write an algorithm that runs in O(log n) time.",
    examples: [
      { 
        input: "nums = [3,4,5,1,2]",
        output: "1",
        explanation: "The original array was [1,2,3,4,5] rotated 3 times."
      },
      {
        input: "nums = [4,5,6,7,0,1,2]",
        output: "0",
        explanation: "The original array was [0,1,2,4,5,6,7] and it was rotated 4 times."
      }
    ],
    constraints: [
      "n == nums.length",
      "1 <= n <= 5000",
      "-5000 <= nums[i] <= 5000",
      "All the integers of nums are unique.",
      "nums is sorted and rotated between 1 and n times."
    ],
    hints: [
      "Since the array was originally sorted, you can use a modified binary search to find the minimum element in O(log n) time.",
      "Check the middle element of the current search range. If it's greater than the rightmost element, the minimum must be to the right; otherwise, it's to the left.",
      "Continue narrowing down the search range until you find the minimum element."
    ]
  },

  // ======================= STRINGS =======================
  {
    id: 10,
    title: "Valid Anagram",
    difficulty: "Easy",
    description: "Given two strings s and t, return true if t is an anagram of s, and false otherwise. An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.",
    examples: [
      { input: 's = "anagram", t = "nagaram"',
        output: "true" 
      },
      { input: 's = "rat", t = "car"',
        output: "false" 
      }
    ],
    constraints: [
      "1 <= s.length, t.length <= 5 * 10^4",
      "s and t consist of lowercase English letters."
    ],
    hints: [
      "If the lengths of the two strings are different, they cannot be anagrams.",
      "You could sort both strings and compare them - this works but isn't the most efficient.",
      "A better approach: use a hash map to count the frequency of each character in both strings, then comapre the counts. This gives O(n) time complexity."
    ]
  },
  {
    id: 11,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    examples: [
      { input: 's = "abcabcbb"',
        output: "3 (substring 'abc')",
        explanation: "The answer is 'abc', with the length of 3." 
      },
      { input: 's = "bbbbb"',
        output: "1 (substring 'b')",
        explanation: "The answer is 'b', with the length of 1." 
      },
      { input: 's = "pwwkew"',
        output: "3 (substring 'wke')",
        explanation: "The answer is 'wke', with the length of 3. Note that the answer must be a substring, 'pwke' is a subsequence and not a substring." 
      }
    ],
    constraints: [
      "0 <= s.length <= 50,000",
      "s consists of English letters, digits, symbols and spaces."
    ],
    hints: [
      "Use the sliding window technique with two pointers (left and right).",
      "Keep a hash map to track character in the current window.",
      "When you encounter a duplicate, move the left pointer forward until the duplicate is removed. Track the maximum window size as you go."

    ]
  },
  {
    id: 12,
    title: "Group Anagrams",
    difficulty: "Medium",
    description: "Given an array of strings strs, group the anagrams together. You can return the answer in any order. An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.",
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]'
      },
      {
        input: 'strs = [""]',
        output: '[[""]]'
      },
      {
        input: 'strs = ["a"]',
        output: '[["a"]]'
      }
    ],
    constraints: [
      "1 <= strs.length <= 10,000",
      "0 <= strs[i].length <= 100",
      "strs[i] consists of lowercase English letters."
    ],
    hints: [
      "Anagrams will ahve the same characters when sorted. For example, 'eat' and 'tea' both become 'aet' when sorted.",
      "Use a hash map where the key is the sorted string and the value is an array of strings that are anagrams of each other.",
      "Iterate through the input array, sort each string, and add it to the corresponding group in the hash map."
    ]
  },

  // ======================= TREES =======================

  {
    id: 13,
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    description: "Given the root of a binary tree, return its maximum depth. A binary tree's maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.",
    examples: [
      {
        input: "root = [3,9,20,null,null,15,7]",
        output: "3",
        explanation: "The tree has a maximum depth of 3 (path: 3 -> 20 -> 15 or 3 -> 20 -> 7)."
      },
      {
        input: "root = [1,null,2]",
        output: "2",
        explanation: "The tree has a maximum depth of 2 (path: 1 -> 2)."
      },
    ],
    constraints: [
      "The number of nodes in the tree is in the range [0, 10,000].",
      "-100 <= Node.val <= 100"
    ],
    hints: [
      "This is a classic recursion problem. Think about the base case: what's the depth of an empty tree?",
      "The depth of a tree is 1 + the maximum depth of its left and right subtrees.",
      ""
    ]
  }

];

const saveToLocalStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Error saving to localStorage", error);
  }
};

const loadFromLocalStorage = (key, defaultValue) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (error) {
    console.error("Error loading from localStorage", error);
    return defaultValue;
  }
};

export default function CodeCoach() {
  // Load saved data or use defaults
  const [currentProblem, setCurrentProblem] = useState(() =>
    loadFromLocalStorage('currentProblem', SAMPLE_PROBLEMS[0])
  );
  const [code, setCode] = useState(() =>
    loadFromLocalStorage('code', '// Write your solution here\n\n')
  );
  const [feedback, setFeedback] = useState('');
  const [hints, setHints] = useState(() =>
    loadFromLocalStorage('hints', [])
  );
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('problem');
  const [solvedCount, setSolvedCount] = useState(() =>
    loadFromLocalStorage('solvedCount', 0)
  );
  const [hintIndex, setHintIndex] = useState(() =>
    loadFromLocalStorage('hintIndex', 0)
  );
  
  // Save to localStorage whenever these values change
  useEffect(() => {
    saveToLocalStorage('currentProblem', currentProblem);
  }, [currentProblem]);

  useEffect(() => {
    saveToLocalStorage('code', code);
  }, [code]);

  useEffect(() => {
    saveToLocalStorage('hints', hints);
  }, [hints]);

  useEffect(() => {
    saveToLocalStorage('solvedCount', solvedCount);
  }, [solvedCount]);
  
  useEffect(() => {
    saveToLocalStorage('hintIndex', hintIndex);
  }, [hintIndex]);

  const clearProgress = () => {
    if (window.confirm("Are you sure you want to clear your progress? This cannot be undone.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const getHint = () => {
    if (hintIndex < currentProblem.hints.length) {
      setHints([...hints, currentProblem.hints[hintIndex]]);
      setHintIndex(hintIndex + 1);
      setActiveTab('hints');
    } else {
      setHints([...hints, "You've used all available hints! Try to work through the problem with what you've learned."]);
      setActiveTab('hints');
    }
  };

  const analyzeSolution = (code, problem) => {
    const hasFunction = code.includes('function') || code.includes('=>') || code.includes('const') || code.includes('let') || code.includes('var');
    const hasLoop = code.includes('for') || code.includes('while') || code.includes('map') || code.includes('forEach');
    const hasReturnStatement = code.includes('return');
    const codeLength = code.replace(/\/\/.*/g, '').trim().length;

    let feedback = "## Code Review\n\n";

    if (codeLength < 20) {
      feedback += "**Completeness**: Your solution appears incomplete. Make sure you've implemented the full logic to solve the problem.\n\n";
    } else if (!hasFunction) {
      feedback += "**Structure**: Consider wrapping your logic in a function for better organization.\n\n";
    } else {
      feedback += "**Structure**: Good job creating a function! ✓\n\n";
    }

    if (problem.title === "Two Sum") {
      if (code.includes('Map') || code.includes('{}') || code.includes('object')) {
        feedback += "**Approach**: Excellent! Using a hash map/object is the optimal approach for this problem.\n\n";
        feedback += "**Time Complexity**: O(n) - You're traversing the array once. ✓\n\n";
        feedback += "**Space Complexity**: O(n) - You're storing elements in a hash map.\n\n";
      } else if (hasLoop && code.match(/for/g)?.length >= 2) {
        feedback += "**Approach**: You're using a nested loop approach. This works but isn't optimal.\n\n";
        feedback += "**Time Complexity**: O(n²) - Consider using a hash map to improve this to O(n).\n\n";
        feedback += "**Space Complexity**: O(1) - Good! But you can trade some space for better time complexity.\n\n";
      } else {
        feedback += "**Approach**: Think about using a data structure that allows O(1) lookup time.\n\n";
      }
    } else if (problem.title === "Valid Parentheses") {
      if (code.includes('stack') || code.includes('push') || code.includes('pop') || code.includes('[]')) {
        feedback += "**Approach**: Great! Using a stack is the correct approach for this problem. ✓\n\n";
        feedback += "**Time Complexity**: O(n) - You're checking each character once. ✓\n\n";
        feedback += "**Space Complexity**: O(n) - In worst case, all characters go on the stack.\n\n";
      } else {
        feedback += "**Approach**: Consider using a stack data structure to match opening and closing brackets.\n\n";
      }
    } else if (problem.title === "Reverse Linked List") {
      if (code.includes('prev') && code.includes('next')) {
        feedback += "**Approach**: Excellent! Using the three-pointer technique is the standard solution. ✓\n\n";
        feedback += "**Time Complexity**: O(n) - You're visiting each node once. ✓\n\n";
        feedback += "**Space Complexity**: O(1) - You're doing it iteratively with constant space. ✓\n\n";
      } else if (code.includes('recursion') || code.includes('return') && hasFunction) {
        feedback += "**Approach**: Good! Recursive solution works. Be aware of stack space usage.\n\n";
        feedback += "**Time Complexity**: O(n) ✓\n\n";
        feedback += "**Space Complexity**: O(n) - Due to recursion call stack.\n\n";
      } else {
        feedback += "**Approach**: Think about reversing the 'next' pointers. You'll need to track previous, current, and next nodes.\n\n";
      }
    } else {
      feedback += "**Approach**: Your solution shows good problem-solving thinking.\n\n";
      if (hasLoop) {
        feedback += "**Iteration**: You're using loops effectively. ✓\n\n";
      }
      if (hasReturnStatement) {
        feedback += "**Return Value**: Good, you're returning a result. ✓\n\n";
      }
    }

    feedback += "## Recommendations\n\n";
    if (!code.includes('//') && !code.includes('/*')) {
      feedback += "- Add comments to explain your logic\n";
    }
    if (!hasReturnStatement && codeLength > 20) {
      feedback += "- Make sure to return the result\n";
    }
    feedback += "- Test with edge cases (empty inputs, single elements, etc.)\n";
    feedback += "- Consider if there are any optimizations you can make\n";
    
    feedback += "\n**Keep practicing! You're making great progress! 🚀**";

    return feedback;
  };

  const getFeedback = () => {
    if (!code.trim() || code === '// Write your solution here\n\n') {
      setFeedback('Please write some code first!');
      setActiveTab('feedback');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const analysis = analyzeSolution(code, currentProblem);
      setFeedback(analysis);
      setActiveTab('feedback');
      setLoading(false);
    }, 1000);
  };

  const generateNewProblem = () => {
    const availableProblems = SAMPLE_PROBLEMS.filter(p => p.id !== currentProblem.id);
    const randomProblem = availableProblems[Math.floor(Math.random() * availableProblems.length)];
    
    setCurrentProblem(randomProblem);
    setCode('// Write your solution here\n\n');
    setHints([]);
    setHintIndex(0);
    setFeedback('');
    setActiveTab('problem');
  };

  const markAsSolved = () => {
    setSolvedCount(solvedCount + 1);
    setCode('// Write your solution here\n\n');
    setHints([]);
    setHintIndex(0);
    setFeedback('');
    setActiveTab('problem');
    
    const nextProblemIndex = (SAMPLE_PROBLEMS.findIndex(p => p.id === currentProblem.id) + 1) % SAMPLE_PROBLEMS.length;
    setCurrentProblem(SAMPLE_PROBLEMS[nextProblemIndex]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Code className="text-pink-400" size={48} />
            CodeCoach
          </h1>
          <p className="text-purple-200 text-lg">AI-Powered Coding Interview Prep</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 mb-6 flex items-center justify-around text-white">
          <div className="flex items-center gap-2">
            <Target className="text-green-400" />
            <div>
              <div className="text-sm text-purple-200">Problems Solved</div>
              <div className="text-2xl font-bold">{solvedCount}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="text-blue-400" />
            <div>
              <div className="text-sm text-purple-200">Current Difficulty</div>
              <div className="text-2xl font-bold">{currentProblem.difficulty}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="text-yellow-400" />
            <div>
              <div className="text-sm text-purple-200">Hints Used</div>
              <div className="text-2xl font-bold">{hints.length}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearProgress}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                <RotateCcw size={16} />
                Clear Progress
              </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/95 backdrop-blur rounded-xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Code size={24} />
                  {currentProblem.title}
                </h2>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  currentProblem.difficulty === 'Easy' ? 'bg-green-400 text-green-900' :
                  currentProblem.difficulty === 'Medium' ? 'bg-yellow-400 text-yellow-900' :
                  'bg-red-400 text-red-900'
                }`}>
                  {currentProblem.difficulty}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="flex gap-2 mb-4 border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('problem')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'problem' 
                      ? 'text-indigo-600 border-b-2 border-indigo-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Problem
                </button>
                <button
                  onClick={() => setActiveTab('hints')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'hints' 
                      ? 'text-indigo-600 border-b-2 border-indigo-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Hints ({hints.length})
                </button>
                <button
                  onClick={() => setActiveTab('feedback')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'feedback' 
                      ? 'text-indigo-600 border-b-2 border-indigo-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Feedback
                </button>
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto">
                {activeTab === 'problem' && (
                  <>
                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">Description:</h3>
                      <p className="text-gray-600 leading-relaxed">{currentProblem.description}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">Examples:</h3>
                      {currentProblem.examples.map((ex, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-lg mb-2">
                          <div className="font-mono text-sm">
                            <div className="text-gray-600"><span className="font-semibold">Input:</span> {ex.input}</div>
                            <div className="text-gray-600"><span className="font-semibold">Output:</span> {ex.output}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">Constraints:</h3>
                      <ul className="list-disc list-inside text-gray-600 space-y-1">
                        {currentProblem.constraints.map((c, idx) => (
                          <li key={idx} className="text-sm">{c}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                {activeTab === 'hints' && (
                  <div className="space-y-3">
                    {hints.length === 0 ? (
                      <p className="text-gray-500 italic">No hints yet. Click "Get Hint" when you need help!</p>
                    ) : (
                      hints.map((hint, idx) => (
                        <div key={idx} className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                          <div className="flex items-start gap-2">
                            <Lightbulb className="text-yellow-600 flex-shrink-0 mt-1" size={20} />
                            <div>
                              <div className="font-semibold text-yellow-800 mb-1">Hint {idx + 1}</div>
                              <p className="text-gray-700 text-sm">{hint}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'feedback' && (
                  <div className="space-y-3">
                    {!feedback ? (
                      <p className="text-gray-500 italic">No feedback yet. Submit your solution to get AI-powered review!</p>
                    ) : (
                      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                        <div className="font-semibold text-blue-800 mb-2">Code Analysis</div>
                        <div className="text-gray-700 text-sm whitespace-pre-wrap">{feedback}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200 flex gap-3 flex-wrap">
                <button
                  onClick={getHint}
                  disabled={loading}
                  className="flex-1 min-w-[140px] px-4 py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Lightbulb size={20} />
                  {loading ? 'Loading...' : 'Get Hint'}
                </button>
                <button
                  onClick={generateNewProblem}
                  disabled={loading}
                  className="flex-1 min-w-[140px] px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw size={20} />
                  New Problem
                </button>
                <button
                  onClick={markAsSolved}
                  className="flex-1 min-w-[140px] px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle size={20} />
                  Mark Solved
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur rounded-xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4">
              <h2 className="text-2xl font-bold text-white">Your Solution</h2>
            </div>

            <div className="p-6">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-80 p-4 font-mono text-sm bg-gray-900 text-green-400 rounded-lg border-2 border-gray-700 focus:border-purple-500 focus:outline-none resize-none"
                placeholder="// Write your solution here..."
                spellCheck="false"
              />

              <div className="mt-4 flex gap-3">
                <button
                  onClick={getFeedback}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <Send size={20} />
                  {loading ? 'Analyzing...' : 'Get AI Feedback'}
                </button>
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-gray-800 mb-2">💡 Tips:</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Start with a brute force solution, then optimize</li>
                  <li>• Consider edge cases and constraints</li>
                  <li>• Think about time and space complexity</li>
                  <li>• Use hints if you're stuck for more than 15 minutes</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-white/95 backdrop-blur rounded-xl shadow-2xl p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">How to Use CodeCoach</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-indigo-600 font-semibold">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center">1</div>
                Read the Problem
              </div>
              <p className="text-gray-600 text-sm">Understand the problem statement, examples, and constraints carefully.</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-purple-600 font-semibold">
                <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center">2</div>
                Write Your Solution
              </div>
              <p className="text-gray-600 text-sm">Code your solution. Use hints if stuck, but try on your own first!</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-pink-600 font-semibold">
                <div className="w-8 h-8 rounded-full bg-pink-600 text-white flex items-center justify-center">3</div>
                Get AI Feedback
              </div>
              <p className="text-gray-600 text-sm">Submit for review. Learn from feedback and improve your approach.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
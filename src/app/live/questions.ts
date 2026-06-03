export type Difficulty = 'Easy' | 'Medium' | 'Hard'
export type Language = 'javascript' | 'python' | 'java' | 'cpp'

export interface TestCase {
  id: number
  input: string
  expected: string
  isHidden: boolean
}

export interface Example {
  input: string
  output: string
  explanation?: string
}

export interface CodingQuestion {
  id: number
  title: string
  slug: string
  difficulty: Difficulty
  topics: string[]
  acceptance: number
  description: string
  constraints: string[]
  examples: Example[]
  testCases: TestCase[]
  starterCode: Record<Language, string>
  // JS validator function body string — receives `userFn` and `input` string, returns actual output string
  jsValidator: string
  hints: string[]
}

// Helper: get today's daily challenge index
export function getDailyChallengeIndex(questions: CodingQuestion[]): number {
  const now = new Date()
  const start = new Date(2025, 0, 1)
  const daysSinceStart = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return daysSinceStart % questions.length
}

export const BASE_QUESTIONS: CodingQuestion[] = [
  // ─── 1. Two Sum ────────────────────────────────────────
  {
    id: 1,
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hash Map'],
    acceptance: 72,
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

You can return the answer in any order.`,
    constraints: [
      '2 <= nums.length <= 10⁴',
      '-10⁹ <= nums[i] <= 10⁹',
      '-10⁹ <= target <= 10⁹',
      'Only one valid answer exists.',
    ],
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
      { input: 'nums = [3,3], target = 6', output: '[0,1]' },
    ],
    testCases: [
      { id: 1, input: '[2,7,11,15]\n9', expected: '[0,1]', isHidden: false },
      { id: 2, input: '[3,2,4]\n6', expected: '[1,2]', isHidden: false },
      { id: 3, input: '[3,3]\n6', expected: '[0,1]', isHidden: false },
      { id: 4, input: '[1,5,8,3]\n4', expected: '[0,3]', isHidden: true },
      { id: 5, input: '[-1,-2,-3,-4,-5]\n-8', expected: '[2,4]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const nums = JSON.parse(lines[0]);
      const target = parseInt(lines[1]);
      const result = userFn(nums, target);
      return JSON.stringify(result);
    `,
    hints: [
      'A brute force approach would be to check every pair of numbers — O(n²).',
      'Can you use a hash map to find the complement of each number in one pass?',
      'For each number, check if (target - number) exists in the map.',
    ],
  },

  // ─── 2. Valid Parentheses ──────────────────────────────
  {
    id: 2,
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'Easy',
    topics: ['Strings', 'Stack'],
    acceptance: 68,
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    constraints: [
      '1 <= s.length <= 10⁴',
      's consists of parentheses only \'()[]{}\'.',
    ],
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
      { input: 's = "([])"', output: 'true' },
    ],
    testCases: [
      { id: 1, input: '()', expected: 'true', isHidden: false },
      { id: 2, input: '()[]{}', expected: 'true', isHidden: false },
      { id: 3, input: '(]', expected: 'false', isHidden: false },
      { id: 4, input: '([])', expected: 'true', isHidden: true },
      { id: 5, input: '([)]', expected: 'false', isHidden: true },
      { id: 6, input: '{[]}', expected: 'true', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        # Write your solution here
        pass`,
      java: `class Solution {
    public boolean isValid(String s) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    bool isValid(string s) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const s = input.trim();
      const result = userFn(s);
      return String(result);
    `,
    hints: [
      'Use a stack to keep track of opening brackets.',
      'When you encounter a closing bracket, check if the top of the stack is the matching opening bracket.',
      'If the stack is empty at the end, the string is valid.',
    ],
  },

  // ─── 3. Maximum Subarray ───────────────────────────────
  {
    id: 3,
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    difficulty: 'Medium',
    topics: ['Arrays', 'DP', 'Divide and Conquer'],
    acceptance: 55,
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.

A **subarray** is a contiguous non-empty sequence of elements within an array.`,
    constraints: [
      '1 <= nums.length <= 10⁵',
      '-10⁴ <= nums[i] <= 10⁴',
    ],
    examples: [
      { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'The subarray [4,-1,2,1] has the largest sum 6.' },
      { input: 'nums = [1]', output: '1', explanation: 'The subarray [1] has the largest sum 1.' },
      { input: 'nums = [5,4,-1,7,8]', output: '23', explanation: 'The subarray [5,4,-1,7,8] has the largest sum 23.' },
    ],
    testCases: [
      { id: 1, input: '[-2,1,-3,4,-1,2,1,-5,4]', expected: '6', isHidden: false },
      { id: 2, input: '[1]', expected: '1', isHidden: false },
      { id: 3, input: '[5,4,-1,7,8]', expected: '23', isHidden: false },
      { id: 4, input: '[-1]', expected: '-1', isHidden: true },
      { id: 5, input: '[-2,-1]', expected: '-1', isHidden: true },
      { id: 6, input: '[1,2,3,4,5]', expected: '15', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function maxSubArray(nums) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int maxSubArray(int[] nums) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'Think about Kadane\'s Algorithm.',
      'At each position, decide: extend the previous subarray or start a new one.',
      'Keep track of the current sum and the maximum sum seen so far.',
    ],
  },

  // ─── 4. Climbing Stairs ────────────────────────────────
  {
    id: 4,
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    difficulty: 'Easy',
    topics: ['DP', 'Math'],
    acceptance: 74,
    description: `You are climbing a staircase. It takes \`n\` steps to reach the top.

Each time you can either climb **1** or **2** steps. In how many distinct ways can you climb to the top?`,
    constraints: ['1 <= n <= 45'],
    examples: [
      { input: 'n = 2', output: '2', explanation: 'There are two ways: 1+1 and 2.' },
      { input: 'n = 3', output: '3', explanation: 'There are three ways: 1+1+1, 1+2, and 2+1.' },
    ],
    testCases: [
      { id: 1, input: '2', expected: '2', isHidden: false },
      { id: 2, input: '3', expected: '3', isHidden: false },
      { id: 3, input: '1', expected: '1', isHidden: false },
      { id: 4, input: '5', expected: '8', isHidden: true },
      { id: 5, input: '10', expected: '89', isHidden: true },
      { id: 6, input: '45', expected: '1836311903', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number} n
 * @return {number}
 */
function climbStairs(n) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def climbStairs(self, n: int) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int climbStairs(int n) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int climbStairs(int n) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const n = parseInt(input.trim());
      const result = userFn(n);
      return String(result);
    `,
    hints: [
      'This is essentially the Fibonacci sequence.',
      'dp[i] = dp[i-1] + dp[i-2]',
      'You can optimize space to O(1) by keeping only the last two values.',
    ],
  },

  // ─── 5. Longest Substring Without Repeating Characters ─
  {
    id: 5,
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    topics: ['Strings', 'Sliding Window', 'Hash Map'],
    acceptance: 48,
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.`,
    constraints: [
      '0 <= s.length <= 5 * 10⁴',
      's consists of English letters, digits, symbols and spaces.',
    ],
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: 'The answer is "b", with the length of 1.' },
      { input: 's = "pwwkew"', output: '3', explanation: 'The answer is "wke", with the length of 3.' },
    ],
    testCases: [
      { id: 1, input: 'abcabcbb', expected: '3', isHidden: false },
      { id: 2, input: 'bbbbb', expected: '1', isHidden: false },
      { id: 3, input: 'pwwkew', expected: '3', isHidden: false },
      { id: 4, input: '', expected: '0', isHidden: true },
      { id: 5, input: ' ', expected: '1', isHidden: true },
      { id: 6, input: 'dvdf', expected: '3', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const s = input;
      const result = userFn(s);
      return String(result);
    `,
    hints: [
      'Use a sliding window approach with two pointers.',
      'Use a Set or Map to track characters in the current window.',
      'When a duplicate is found, shrink the window from the left.',
    ],
  },

  // ─── 6. Container With Most Water ─────────────────────
  {
    id: 6,
    title: 'Container With Most Water',
    slug: 'container-with-most-water',
    difficulty: 'Medium',
    topics: ['Arrays', 'Two Pointer', 'Greedy'],
    acceptance: 54,
    description: `You are given an integer array \`height\` of length \`n\`. There are \`n\` vertical lines drawn such that the two endpoints of the \`i-th\` line are \`(i, 0)\` and \`(i, height[i])\`.

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the **maximum amount of water** a container can store.

**Notice** that you may not slant the container.`,
    constraints: [
      'n == height.length',
      '2 <= n <= 10⁵',
      '0 <= height[i] <= 10⁴',
    ],
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'The max area is between index 1 and 8.' },
      { input: 'height = [1,1]', output: '1' },
    ],
    testCases: [
      { id: 1, input: '[1,8,6,2,5,4,8,3,7]', expected: '49', isHidden: false },
      { id: 2, input: '[1,1]', expected: '1', isHidden: false },
      { id: 3, input: '[4,3,2,1,4]', expected: '16', isHidden: false },
      { id: 4, input: '[1,2,1]', expected: '2', isHidden: true },
      { id: 5, input: '[2,3,4,5,18,17,6]', expected: '17', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} height
 * @return {number}
 */
function maxArea(height) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def maxArea(self, height: list[int]) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int maxArea(int[] height) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int maxArea(vector<int>& height) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const height = JSON.parse(input.trim());
      const result = userFn(height);
      return String(result);
    `,
    hints: [
      'Start with two pointers at the beginning and end.',
      'Move the pointer pointing to the shorter line inward.',
      'The area is min(height[left], height[right]) * (right - left).',
    ],
  },

  // ─── 7. Reverse Linked List ────────────────────────────
  {
    id: 7,
    title: 'Reverse Linked List',
    slug: 'reverse-linked-list',
    difficulty: 'Easy',
    topics: ['Linked Lists', 'Recursion'],
    acceptance: 75,
    description: `Given the \`head\` of a singly linked list, reverse the list, and return the reversed list.

**Note:** For this problem, the input is given as an array representation of the linked list.`,
    constraints: [
      'The number of nodes in the list is in the range [0, 5000].',
      '-5000 <= Node.val <= 5000',
    ],
    examples: [
      { input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]' },
      { input: 'head = [1,2]', output: '[2,1]' },
      { input: 'head = []', output: '[]' },
    ],
    testCases: [
      { id: 1, input: '[1,2,3,4,5]', expected: '[5,4,3,2,1]', isHidden: false },
      { id: 2, input: '[1,2]', expected: '[2,1]', isHidden: false },
      { id: 3, input: '[]', expected: '[]', isHidden: false },
      { id: 4, input: '[1]', expected: '[1]', isHidden: true },
      { id: 5, input: '[1,2,3]', expected: '[3,2,1]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * Reverse an array (representing a linked list)
 * @param {number[]} head
 * @return {number[]}
 */
function reverseList(head) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def reverseList(self, head: list[int]) -> list[int]:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int[] reverseList(int[] head) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    vector<int> reverseList(vector<int>& head) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const arr = JSON.parse(input.trim());
      const result = userFn(arr);
      return JSON.stringify(result);
    `,
    hints: [
      'You can reverse the array in-place using two pointers.',
      'Or use a stack-based approach.',
      'For a real linked list, use three pointers: prev, current, and next.',
    ],
  },

  // ─── 8. Binary Search ──────────────────────────────────
  {
    id: 8,
    title: 'Binary Search',
    slug: 'binary-search',
    difficulty: 'Easy',
    topics: ['Arrays', 'Binary Search'],
    acceptance: 76,
    description: `Given an array of integers \`nums\` which is sorted in ascending order, and an integer \`target\`, write a function to search \`target\` in \`nums\`. If \`target\` exists, then return its index. Otherwise, return \`-1\`.

You must write an algorithm with **O(log n)** runtime complexity.`,
    constraints: [
      '1 <= nums.length <= 10⁴',
      '-10⁴ < nums[i], target < 10⁴',
      'All the integers in nums are unique.',
      'nums is sorted in ascending order.',
    ],
    examples: [
      { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4', explanation: '9 exists in nums and its index is 4.' },
      { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1', explanation: '2 does not exist in nums so return -1.' },
    ],
    testCases: [
      { id: 1, input: '[-1,0,3,5,9,12]\n9', expected: '4', isHidden: false },
      { id: 2, input: '[-1,0,3,5,9,12]\n2', expected: '-1', isHidden: false },
      { id: 3, input: '[5]\n5', expected: '0', isHidden: false },
      { id: 4, input: '[2,5]\n5', expected: '1', isHidden: true },
      { id: 5, input: '[1,2,3,4,5,6,7,8,9,10]\n7', expected: '6', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */
function search(nums, target) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def search(self, nums: list[int], target: int) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int search(int[] nums, int target) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const nums = JSON.parse(lines[0]);
      const target = parseInt(lines[1]);
      const result = userFn(nums, target);
      return String(result);
    `,
    hints: [
      'Initialize two pointers: left = 0, right = nums.length - 1.',
      'Find the middle element and compare with target.',
      'If target < mid, search left half. If target > mid, search right half.',
    ],
  },

  // ─── 9. Merge Intervals ───────────────────────────────
  {
    id: 9,
    title: 'Merge Intervals',
    slug: 'merge-intervals',
    difficulty: 'Medium',
    topics: ['Arrays', 'Sorting'],
    acceptance: 49,
    description: `Given an array of \`intervals\` where \`intervals[i] = [startᵢ, endᵢ]\`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.`,
    constraints: [
      '1 <= intervals.length <= 10⁴',
      'intervals[i].length == 2',
      '0 <= startᵢ <= endᵢ <= 10⁴',
    ],
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: 'Since intervals [1,3] and [2,6] overlap, merge them into [1,6].' },
      { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]', explanation: 'Intervals [1,4] and [4,5] are considered overlapping.' },
    ],
    testCases: [
      { id: 1, input: '[[1,3],[2,6],[8,10],[15,18]]', expected: '[[1,6],[8,10],[15,18]]', isHidden: false },
      { id: 2, input: '[[1,4],[4,5]]', expected: '[[1,5]]', isHidden: false },
      { id: 3, input: '[[1,4],[0,4]]', expected: '[[0,4]]', isHidden: false },
      { id: 4, input: '[[1,4],[2,3]]', expected: '[[1,4]]', isHidden: true },
      { id: 5, input: '[[1,4],[0,0]]', expected: '[[0,0],[1,4]]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
function merge(intervals) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int[][] merge(int[][] intervals) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const intervals = JSON.parse(input.trim());
      const result = userFn(intervals);
      return JSON.stringify(result);
    `,
    hints: [
      'Sort the intervals by their start time.',
      'Iterate and merge overlapping intervals by comparing start/end times.',
      'If current interval\'s start <= previous end, merge them.',
    ],
  },

  // ─── 10. Coin Change ──────────────────────────────────
  {
    id: 10,
    title: 'Coin Change',
    slug: 'coin-change',
    difficulty: 'Medium',
    topics: ['DP', 'BFS'],
    acceptance: 43,
    description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money.

Return the **fewest number of coins** that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return \`-1\`.

You may assume that you have an infinite number of each kind of coin.`,
    constraints: [
      '1 <= coins.length <= 12',
      '1 <= coins[i] <= 2³¹ - 1',
      '0 <= amount <= 10⁴',
    ],
    examples: [
      { input: 'coins = [1,5,10], amount = 12', output: '3', explanation: '12 = 10 + 1 + 1' },
      { input: 'coins = [2], amount = 3', output: '-1' },
      { input: 'coins = [1], amount = 0', output: '0' },
    ],
    testCases: [
      { id: 1, input: '[1,5,10]\n12', expected: '3', isHidden: false },
      { id: 2, input: '[2]\n3', expected: '-1', isHidden: false },
      { id: 3, input: '[1]\n0', expected: '0', isHidden: false },
      { id: 4, input: '[1,2,5]\n11', expected: '3', isHidden: true },
      { id: 5, input: '[186,419,83,408]\n6249', expected: '20', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} coins
 * @param {number} amount
 * @return {number}
 */
function coinChange(coins, amount) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def coinChange(self, coins: list[int], amount: int) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int coinChange(int[] coins, int amount) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const coins = JSON.parse(lines[0]);
      const amount = parseInt(lines[1]);
      const result = userFn(coins, amount);
      return String(result);
    `,
    hints: [
      'Use dynamic programming with a dp array of size amount + 1.',
      'dp[i] represents the minimum coins needed for amount i.',
      'For each coin, update dp[i] = min(dp[i], dp[i - coin] + 1).',
    ],
  },

  // ─── 11. Best Time to Buy and Sell Stock ───────────────
  {
    id: 11,
    title: 'Best Time to Buy and Sell Stock',
    slug: 'best-time-to-buy-and-sell-stock',
    difficulty: 'Easy',
    topics: ['Arrays', 'DP', 'Greedy'],
    acceptance: 71,
    description: `You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the \`i-th\` day.

You want to maximize your profit by choosing a **single day** to buy one stock and choosing a **different day in the future** to sell that stock.

Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return \`0\`.`,
    constraints: [
      '1 <= prices.length <= 10⁵',
      '0 <= prices[i] <= 10⁴',
    ],
    examples: [
      { input: 'prices = [7,1,5,3,6,4]', output: '5', explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 5.' },
      { input: 'prices = [7,6,4,3,1]', output: '0', explanation: 'No transactions are done, max profit = 0.' },
    ],
    testCases: [
      { id: 1, input: '[7,1,5,3,6,4]', expected: '5', isHidden: false },
      { id: 2, input: '[7,6,4,3,1]', expected: '0', isHidden: false },
      { id: 3, input: '[2,4,1]', expected: '2', isHidden: false },
      { id: 4, input: '[1]', expected: '0', isHidden: true },
      { id: 5, input: '[2,1,2,1,0,1,2]', expected: '2', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} prices
 * @return {number}
 */
function maxProfit(prices) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int maxProfit(int[] prices) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const prices = JSON.parse(input.trim());
      const result = userFn(prices);
      return String(result);
    `,
    hints: [
      'Track the minimum price seen so far.',
      'At each day, calculate profit = current price - min price.',
      'Keep updating the maximum profit.',
    ],
  },

  // ─── 12. Product of Array Except Self ──────────────────
  {
    id: 12,
    title: 'Product of Array Except Self',
    slug: 'product-of-array-except-self',
    difficulty: 'Medium',
    topics: ['Arrays', 'Prefix Sum'],
    acceptance: 65,
    description: `Given an integer array \`nums\`, return an array \`answer\` such that \`answer[i]\` is equal to the product of all the elements of \`nums\` except \`nums[i]\`.

The product of any prefix or suffix of \`nums\` is **guaranteed** to fit in a **32-bit** integer.

You must write an algorithm that runs in **O(n)** time and without using the division operation.`,
    constraints: [
      '2 <= nums.length <= 10⁵',
      '-30 <= nums[i] <= 30',
      'The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.',
    ],
    examples: [
      { input: 'nums = [1,2,3,4]', output: '[24,12,8,6]' },
      { input: 'nums = [-1,1,0,-3,3]', output: '[0,0,9,0,0]' },
    ],
    testCases: [
      { id: 1, input: '[1,2,3,4]', expected: '[24,12,8,6]', isHidden: false },
      { id: 2, input: '[-1,1,0,-3,3]', expected: '[0,0,9,0,0]', isHidden: false },
      { id: 3, input: '[2,3]', expected: '[3,2]', isHidden: false },
      { id: 4, input: '[1,1,1,1]', expected: '[1,1,1,1]', isHidden: true },
      { id: 5, input: '[0,0]', expected: '[0,0]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number[]}
 */
function productExceptSelf(nums) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return JSON.stringify(result);
    `,
    hints: [
      'Calculate prefix products from the left.',
      'Calculate suffix products from the right.',
      'The answer at index i = leftProduct[i] * rightProduct[i].',
    ],
  },

  // ─── 13. Trapping Rain Water ───────────────────────────
  {
    id: 13,
    title: 'Trapping Rain Water',
    slug: 'trapping-rain-water',
    difficulty: 'Hard',
    topics: ['Arrays', 'Two Pointer', 'Stack', 'DP'],
    acceptance: 39,
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.`,
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10⁴',
      '0 <= height[i] <= 10⁵',
    ],
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: 'The elevation map can trap 6 units of rain water.' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    testCases: [
      { id: 1, input: '[0,1,0,2,1,0,1,3,2,1,2,1]', expected: '6', isHidden: false },
      { id: 2, input: '[4,2,0,3,2,5]', expected: '9', isHidden: false },
      { id: 3, input: '[1,0,1]', expected: '1', isHidden: false },
      { id: 4, input: '[3,0,0,2,0,4]', expected: '10', isHidden: true },
      { id: 5, input: '[0]', expected: '0', isHidden: true },
      { id: 6, input: '[5,4,3,2,1]', expected: '0', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} height
 * @return {number}
 */
function trap(height) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def trap(self, height: list[int]) -> int:
        # Write your solution here
        pass`,
      java: `class Solution {
    public int trap(int[] height) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    int trap(vector<int>& height) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const height = JSON.parse(input.trim());
      const result = userFn(height);
      return String(result);
    `,
    hints: [
      'Water at each position = min(maxLeft, maxRight) - height[i].',
      'You can precompute maxLeft[] and maxRight[] arrays.',
      'Or use two pointers from both ends for O(1) space.',
    ],
  },

  // ─── 14. 3Sum ──────────────────────────────────────────
  {
    id: 14,
    title: '3Sum',
    slug: '3sum',
    difficulty: 'Medium',
    topics: ['Arrays', 'Two Pointer', 'Sorting'],
    acceptance: 42,
    description: `Given an integer array \`nums\`, return all the triplets \`[nums[i], nums[j], nums[k]]\` such that \`i != j\`, \`i != k\`, and \`j != k\`, and \`nums[i] + nums[j] + nums[k] == 0\`.

Notice that the solution set must not contain duplicate triplets.`,
    constraints: [
      '3 <= nums.length <= 3000',
      '-10⁵ <= nums[i] <= 10⁵',
    ],
    examples: [
      { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'The distinct triplets are [-1,0,1] and [-1,-1,2].' },
      { input: 'nums = [0,1,1]', output: '[]' },
      { input: 'nums = [0,0,0]', output: '[[0,0,0]]' },
    ],
    testCases: [
      { id: 1, input: '[-1,0,1,2,-1,-4]', expected: '[[-1,-1,2],[-1,0,1]]', isHidden: false },
      { id: 2, input: '[0,1,1]', expected: '[]', isHidden: false },
      { id: 3, input: '[0,0,0]', expected: '[[0,0,0]]', isHidden: false },
      { id: 4, input: '[-2,0,1,1,2]', expected: '[[-2,0,2],[-2,1,1]]', isHidden: true },
      { id: 5, input: '[1,-1,0]', expected: '[[-1,0,1]]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number[][]}
 */
function threeSum(nums) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def threeSum(self, nums: list[int]) -> list[list[int]]:
        # Write your solution here
        pass`,
      java: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      const sorted = result.map(t => t.sort((a,b) => a-b)).sort((a,b) => {
        for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] - b[i]; }
        return 0;
      });
      return JSON.stringify(sorted);
    `,
    hints: [
      'Sort the array first.',
      'Fix one number and use two pointers for the remaining two.',
      'Skip duplicates to avoid duplicate triplets.',
    ],
  },

  // ─── 15. Palindrome Number ─────────────────────────────
  {
    id: 15,
    title: 'Palindrome Number',
    slug: 'palindrome-number',
    difficulty: 'Easy',
    topics: ['Math'],
    acceptance: 80,
    description: `Given an integer \`x\`, return \`true\` if \`x\` is a **palindrome**, and \`false\` otherwise.

An integer is a palindrome when it reads the same forward and backward.

**Follow up:** Could you solve it without converting the integer to a string?`,
    constraints: ['-2³¹ <= x <= 2³¹ - 1'],
    examples: [
      { input: 'x = 121', output: 'true', explanation: '121 reads as 121 from left to right and from right to left.' },
      { input: 'x = -121', output: 'false', explanation: 'From left to right, it reads -121. From right to left it becomes 121-.' },
      { input: 'x = 10', output: 'false', explanation: 'Reads 01 from right to left. Therefore it is not a palindrome.' },
    ],
    testCases: [
      { id: 1, input: '121', expected: 'true', isHidden: false },
      { id: 2, input: '-121', expected: 'false', isHidden: false },
      { id: 3, input: '10', expected: 'false', isHidden: false },
      { id: 4, input: '0', expected: 'true', isHidden: true },
      { id: 5, input: '12321', expected: 'true', isHidden: true },
      { id: 6, input: '1000021', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**
 * @param {number} x
 * @return {boolean}
 */
function isPalindrome(x) {
    // Write your solution here
    
}`,
      python: `class Solution:
    def isPalindrome(self, x: int) -> bool:
        # Write your solution here
        pass`,
      java: `class Solution {
    public boolean isPalindrome(int x) {
        // Write your solution here
        
    }
}`,
      cpp: `class Solution {
public:
    bool isPalindrome(int x) {
        // Write your solution here
        
    }
};`,
    },
    jsValidator: `
      const x = parseInt(input.trim());
      const result = userFn(x);
      return String(result);
    `,
    hints: [
      'Negative numbers are never palindromes.',
      'You can reverse half of the number and compare.',
      'Or convert to string and compare with its reverse.',
    ],
  },
]

export const ALL_TOPICS = ['All', 'Arrays', 'Strings', 'DP', 'Linked Lists', 'Two Pointer', 'Sorting', 'Stack', 'Math', 'Binary Search', 'Greedy', 'Hash Map', 'Design', 'Bit Manipulation', 'Backtracking', 'Binary Tree', 'DFS', 'BFS', 'Graphs', 'Recursion', 'Divide and Conquer', 'Sliding Window'] as const
export type Topic = typeof ALL_TOPICS[number]

/**
 * @deprecated Use getUnlockedQuestions() from questionScheduler.ts instead.
 * This alias exists for backward compatibility.
 */
export const CODING_QUESTIONS = BASE_QUESTIONS


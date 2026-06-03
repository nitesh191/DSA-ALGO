import type { CodingQuestion } from './questions'

/**
 * Reserve pool of 50 DSA problems.
 * These are NOT shown to users directly — instead, the questionScheduler
 * unlocks one per day using date-seeded deterministic shuffling.
 *
 * Difficulty distribution: ~20 Easy, ~20 Medium, ~10 Hard
 */
export const RESERVE_QUESTIONS: CodingQuestion[] = [
  // ─── R1. Fizz Buzz ─────────────────────────────────────
  {
    id: 16,
    title: 'Fizz Buzz',
    slug: 'fizz-buzz',
    difficulty: 'Easy',
    topics: ['Math', 'Strings'],
    acceptance: 84,
    description: `Given an integer \`n\`, return a string array \`answer\` (1-indexed) where:

- \`answer[i] == "FizzBuzz"\` if \`i\` is divisible by 3 and 5.
- \`answer[i] == "Fizz"\` if \`i\` is divisible by 3.
- \`answer[i] == "Buzz"\` if \`i\` is divisible by 5.
- \`answer[i] == i\` (as a string) if none of the above conditions are true.`,
    constraints: ['1 <= n <= 10⁴'],
    examples: [
      { input: 'n = 3', output: '["1","2","Fizz"]' },
      { input: 'n = 5', output: '["1","2","Fizz","4","Buzz"]' },
      { input: 'n = 15', output: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]' },
    ],
    testCases: [
      { id: 1, input: '3', expected: '["1","2","Fizz"]', isHidden: false },
      { id: 2, input: '5', expected: '["1","2","Fizz","4","Buzz"]', isHidden: false },
      { id: 3, input: '15', expected: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]', isHidden: false },
      { id: 4, input: '1', expected: '["1"]', isHidden: true },
      { id: 5, input: '30', expected: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz","16","17","Fizz","19","Buzz","Fizz","22","23","Fizz","Buzz","26","Fizz","28","29","FizzBuzz"]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number} n\n * @return {string[]}\n */\nfunction fizzBuzz(n) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def fizzBuzz(self, n: int) -> list[str]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public List<String> fizzBuzz(int n) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<string> fizzBuzz(int n) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const n = parseInt(input.trim());
      const result = userFn(n);
      return JSON.stringify(result);
    `,
    hints: [
      'Iterate from 1 to n and check divisibility.',
      'Check divisibility by 15 first (both 3 and 5).',
      'Use modulo operator (%) to check divisibility.',
    ],
  },

  // ─── R2. Roman to Integer ──────────────────────────────
  {
    id: 17,
    title: 'Roman to Integer',
    slug: 'roman-to-integer',
    difficulty: 'Easy',
    topics: ['Math', 'Strings', 'Hash Map'],
    acceptance: 72,
    description: `Roman numerals are represented by seven different symbols: I, V, X, L, C, D and M.

| Symbol | Value |
|--------|-------|
| I | 1 |
| V | 5 |
| X | 10 |
| L | 50 |
| C | 100 |
| D | 500 |
| M | 1000 |

Given a roman numeral, convert it to an integer.`,
    constraints: [
      '1 <= s.length <= 15',
      's contains only the characters (I, V, X, L, C, D, M).',
      'It is guaranteed that s is a valid roman numeral in the range [1, 3999].',
    ],
    examples: [
      { input: 's = "III"', output: '3', explanation: 'III = 3.' },
      { input: 's = "LVIII"', output: '58', explanation: 'L = 50, V= 5, III = 3.' },
      { input: 's = "MCMXCIV"', output: '1994', explanation: 'M = 1000, CM = 900, XC = 90 and IV = 4.' },
    ],
    testCases: [
      { id: 1, input: 'III', expected: '3', isHidden: false },
      { id: 2, input: 'LVIII', expected: '58', isHidden: false },
      { id: 3, input: 'MCMXCIV', expected: '1994', isHidden: false },
      { id: 4, input: 'IV', expected: '4', isHidden: true },
      { id: 5, input: 'IX', expected: '9', isHidden: true },
      { id: 6, input: 'MMMCMXCIX', expected: '3999', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @return {number}\n */\nfunction romanToInt(s) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def romanToInt(self, s: str) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int romanToInt(String s) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int romanToInt(string s) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const s = input.trim();
      const result = userFn(s);
      return String(result);
    `,
    hints: [
      'Map each Roman character to its integer value.',
      'If a smaller value appears before a larger one, subtract it.',
      'Otherwise, add the value.',
    ],
  },

  // ─── R3. Plus One ──────────────────────────────────────
  {
    id: 18,
    title: 'Plus One',
    slug: 'plus-one',
    difficulty: 'Easy',
    topics: ['Arrays', 'Math'],
    acceptance: 67,
    description: `You are given a **large integer** represented as an integer array \`digits\`, where each \`digits[i]\` is the \`i-th\` digit of the integer. The digits are ordered from most significant to least significant in left-to-right order. The large integer does not contain any leading 0's.

Increment the large integer by one and return the resulting array of digits.`,
    constraints: [
      '1 <= digits.length <= 100',
      '0 <= digits[i] <= 9',
      'digits does not contain any leading 0s.',
    ],
    examples: [
      { input: 'digits = [1,2,3]', output: '[1,2,4]', explanation: 'The array represents the integer 123. 123 + 1 = 124.' },
      { input: 'digits = [4,3,2,1]', output: '[4,3,2,2]' },
      { input: 'digits = [9]', output: '[1,0]' },
    ],
    testCases: [
      { id: 1, input: '[1,2,3]', expected: '[1,2,4]', isHidden: false },
      { id: 2, input: '[4,3,2,1]', expected: '[4,3,2,2]', isHidden: false },
      { id: 3, input: '[9]', expected: '[1,0]', isHidden: false },
      { id: 4, input: '[9,9,9]', expected: '[1,0,0,0]', isHidden: true },
      { id: 5, input: '[0]', expected: '[1]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} digits\n * @return {number[]}\n */\nfunction plusOne(digits) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def plusOne(self, digits: list[int]) -> list[int]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int[] plusOne(int[] digits) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> plusOne(vector<int>& digits) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const digits = JSON.parse(input.trim());
      const result = userFn(digits);
      return JSON.stringify(result);
    `,
    hints: [
      'Start from the last digit and work backwards.',
      'Handle the carry when a digit is 9.',
      'If all digits are 9, you need to add a new digit at the front.',
    ],
  },

  // ─── R4. Move Zeroes ───────────────────────────────────
  {
    id: 19,
    title: 'Move Zeroes',
    slug: 'move-zeroes',
    difficulty: 'Easy',
    topics: ['Arrays', 'Two Pointer'],
    acceptance: 73,
    description: `Given an integer array \`nums\`, move all \`0\`'s to the end of it while maintaining the relative order of the non-zero elements.

**Note** that you must do this in-place without making a copy of the array. Return the modified array.`,
    constraints: [
      '1 <= nums.length <= 10⁴',
      '-2³¹ <= nums[i] <= 2³¹ - 1',
    ],
    examples: [
      { input: 'nums = [0,1,0,3,12]', output: '[1,3,12,0,0]' },
      { input: 'nums = [0]', output: '[0]' },
    ],
    testCases: [
      { id: 1, input: '[0,1,0,3,12]', expected: '[1,3,12,0,0]', isHidden: false },
      { id: 2, input: '[0]', expected: '[0]', isHidden: false },
      { id: 3, input: '[1,2,3]', expected: '[1,2,3]', isHidden: false },
      { id: 4, input: '[0,0,1]', expected: '[1,0,0]', isHidden: true },
      { id: 5, input: '[4,2,4,0,0,3,0,5,1,0]', expected: '[4,2,4,3,5,1,0,0,0,0]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number[]}\n */\nfunction moveZeroes(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def moveZeroes(self, nums: list[int]) -> list[int]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int[] moveZeroes(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> moveZeroes(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return JSON.stringify(result);
    `,
    hints: [
      'Use a two-pointer approach.',
      'One pointer tracks the position for the next non-zero element.',
      'Swap non-zero elements to the front.',
    ],
  },

  // ─── R5. Single Number ─────────────────────────────────
  {
    id: 20,
    title: 'Single Number',
    slug: 'single-number',
    difficulty: 'Easy',
    topics: ['Arrays', 'Bit Manipulation'],
    acceptance: 78,
    description: `Given a **non-empty** array of integers \`nums\`, every element appears **twice** except for one. Find that single one.

You must implement a solution with a linear runtime complexity and use only constant extra space.`,
    constraints: [
      '1 <= nums.length <= 3 * 10⁴',
      '-3 * 10⁴ <= nums[i] <= 3 * 10⁴',
      'Each element in the array appears twice except for one element which appears only once.',
    ],
    examples: [
      { input: 'nums = [2,2,1]', output: '1' },
      { input: 'nums = [4,1,2,1,2]', output: '4' },
      { input: 'nums = [1]', output: '1' },
    ],
    testCases: [
      { id: 1, input: '[2,2,1]', expected: '1', isHidden: false },
      { id: 2, input: '[4,1,2,1,2]', expected: '4', isHidden: false },
      { id: 3, input: '[1]', expected: '1', isHidden: false },
      { id: 4, input: '[0,1,0]', expected: '1', isHidden: true },
      { id: 5, input: '[5,3,5,3,9]', expected: '9', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction singleNumber(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def singleNumber(self, nums: list[int]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int singleNumber(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int singleNumber(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'XOR of a number with itself is 0.',
      'XOR of a number with 0 is the number itself.',
      'XOR all elements together — pairs cancel out.',
    ],
  },

  // ─── R6. Missing Number ────────────────────────────────
  {
    id: 21,
    title: 'Missing Number',
    slug: 'missing-number',
    difficulty: 'Easy',
    topics: ['Arrays', 'Math', 'Bit Manipulation'],
    acceptance: 76,
    description: `Given an array \`nums\` containing \`n\` distinct numbers in the range \`[0, n]\`, return the only number in the range that is missing from the array.`,
    constraints: [
      'n == nums.length',
      '1 <= n <= 10⁴',
      '0 <= nums[i] <= n',
      'All the numbers of nums are unique.',
    ],
    examples: [
      { input: 'nums = [3,0,1]', output: '2' },
      { input: 'nums = [0,1]', output: '2' },
      { input: 'nums = [9,6,4,2,3,5,7,0,1]', output: '8' },
    ],
    testCases: [
      { id: 1, input: '[3,0,1]', expected: '2', isHidden: false },
      { id: 2, input: '[0,1]', expected: '2', isHidden: false },
      { id: 3, input: '[9,6,4,2,3,5,7,0,1]', expected: '8', isHidden: false },
      { id: 4, input: '[0]', expected: '1', isHidden: true },
      { id: 5, input: '[1]', expected: '0', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction missingNumber(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def missingNumber(self, nums: list[int]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int missingNumber(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int missingNumber(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'Sum formula: n*(n+1)/2 gives the expected sum.',
      'Subtract the actual sum from the expected sum.',
      'Or use XOR approach similar to Single Number.',
    ],
  },

  // ─── R7. Happy Number ──────────────────────────────────
  {
    id: 22,
    title: 'Happy Number',
    slug: 'happy-number',
    difficulty: 'Easy',
    topics: ['Math', 'Hash Map'],
    acceptance: 69,
    description: `Write an algorithm to determine if a number \`n\` is happy.

A **happy number** is a number defined by the following process:
- Starting with any positive integer, replace the number by the sum of the squares of its digits.
- Repeat the process until the number equals 1 (where it will stay), or it **loops endlessly** in a cycle which does not include 1.
- Those numbers for which this process ends in 1 are happy.

Return \`true\` if \`n\` is a happy number, and \`false\` if not.`,
    constraints: ['1 <= n <= 2³¹ - 1'],
    examples: [
      { input: 'n = 19', output: 'true', explanation: '1² + 9² = 82 → 8² + 2² = 68 → 6² + 8² = 100 → 1² + 0² + 0² = 1.' },
      { input: 'n = 2', output: 'false' },
    ],
    testCases: [
      { id: 1, input: '19', expected: 'true', isHidden: false },
      { id: 2, input: '2', expected: 'false', isHidden: false },
      { id: 3, input: '1', expected: 'true', isHidden: false },
      { id: 4, input: '7', expected: 'true', isHidden: true },
      { id: 5, input: '4', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number} n\n * @return {boolean}\n */\nfunction isHappy(n) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def isHappy(self, n: int) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean isHappy(int n) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool isHappy(int n) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const n = parseInt(input.trim());
      const result = userFn(n);
      return String(result);
    `,
    hints: [
      'Use a Set to detect cycles.',
      'If you see a number you\'ve already computed, it\'s a cycle.',
      'Or use Floyd\'s cycle detection (slow/fast pointer).',
    ],
  },

  // ─── R8. Power of Two ──────────────────────────────────
  {
    id: 23,
    title: 'Power of Two',
    slug: 'power-of-two',
    difficulty: 'Easy',
    topics: ['Math', 'Bit Manipulation'],
    acceptance: 76,
    description: `Given an integer \`n\`, return \`true\` if it is a power of two. Otherwise, return \`false\`.

An integer \`n\` is a power of two if there exists an integer \`x\` such that \`n == 2ˣ\`.`,
    constraints: ['-2³¹ <= n <= 2³¹ - 1'],
    examples: [
      { input: 'n = 1', output: 'true', explanation: '2⁰ = 1' },
      { input: 'n = 16', output: 'true', explanation: '2⁴ = 16' },
      { input: 'n = 3', output: 'false' },
    ],
    testCases: [
      { id: 1, input: '1', expected: 'true', isHidden: false },
      { id: 2, input: '16', expected: 'true', isHidden: false },
      { id: 3, input: '3', expected: 'false', isHidden: false },
      { id: 4, input: '0', expected: 'false', isHidden: true },
      { id: 5, input: '-16', expected: 'false', isHidden: true },
      { id: 6, input: '1024', expected: 'true', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number} n\n * @return {boolean}\n */\nfunction isPowerOfTwo(n) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def isPowerOfTwo(self, n: int) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean isPowerOfTwo(int n) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool isPowerOfTwo(int n) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const n = parseInt(input.trim());
      const result = userFn(n);
      return String(result);
    `,
    hints: [
      'A power of two in binary has exactly one 1-bit.',
      'Use n & (n-1) == 0 to check if only one bit is set.',
      'Don\'t forget to check n > 0.',
    ],
  },

  // ─── R9. Majority Element ──────────────────────────────
  {
    id: 24,
    title: 'Majority Element',
    slug: 'majority-element',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hash Map', 'Sorting'],
    acceptance: 77,
    description: `Given an array \`nums\` of size \`n\`, return the majority element.

The majority element is the element that appears more than \`⌊n / 2⌋\` times. You may assume that the majority element always exists in the array.`,
    constraints: [
      'n == nums.length',
      '1 <= n <= 5 * 10⁴',
      '-10⁹ <= nums[i] <= 10⁹',
    ],
    examples: [
      { input: 'nums = [3,2,3]', output: '3' },
      { input: 'nums = [2,2,1,1,1,2,2]', output: '2' },
    ],
    testCases: [
      { id: 1, input: '[3,2,3]', expected: '3', isHidden: false },
      { id: 2, input: '[2,2,1,1,1,2,2]', expected: '2', isHidden: false },
      { id: 3, input: '[1]', expected: '1', isHidden: false },
      { id: 4, input: '[6,5,5]', expected: '5', isHidden: true },
      { id: 5, input: '[1,1,1,1,2,3,4]', expected: '1', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction majorityElement(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def majorityElement(self, nums: list[int]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int majorityElement(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int majorityElement(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'Sort and return the middle element.',
      'Or use Boyer-Moore Voting Algorithm for O(1) space.',
      'Boyer-Moore: maintain a candidate and count, increment/decrement as you scan.',
    ],
  },

  // ─── R10. Contains Duplicate ───────────────────────────
  {
    id: 25,
    title: 'Contains Duplicate',
    slug: 'contains-duplicate',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hash Map', 'Sorting'],
    acceptance: 76,
    description: `Given an integer array \`nums\`, return \`true\` if any value appears **at least twice** in the array, and return \`false\` if every element is distinct.`,
    constraints: [
      '1 <= nums.length <= 10⁵',
      '-10⁹ <= nums[i] <= 10⁹',
    ],
    examples: [
      { input: 'nums = [1,2,3,1]', output: 'true' },
      { input: 'nums = [1,2,3,4]', output: 'false' },
      { input: 'nums = [1,1,1,3,3,4,3,2,4,2]', output: 'true' },
    ],
    testCases: [
      { id: 1, input: '[1,2,3,1]', expected: 'true', isHidden: false },
      { id: 2, input: '[1,2,3,4]', expected: 'false', isHidden: false },
      { id: 3, input: '[1,1,1,3,3,4,3,2,4,2]', expected: 'true', isHidden: false },
      { id: 4, input: '[1]', expected: 'false', isHidden: true },
      { id: 5, input: '[0,0]', expected: 'true', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {boolean}\n */\nfunction containsDuplicate(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def containsDuplicate(self, nums: list[int]) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean containsDuplicate(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool containsDuplicate(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'Use a Set to track numbers you\'ve seen.',
      'If a number is already in the Set, return true.',
      'Or sort and check adjacent elements.',
    ],
  },

  // ─── R11. Valid Anagram ────────────────────────────────
  {
    id: 26,
    title: 'Valid Anagram',
    slug: 'valid-anagram',
    difficulty: 'Easy',
    topics: ['Strings', 'Hash Map', 'Sorting'],
    acceptance: 75,
    description: `Given two strings \`s\` and \`t\`, return \`true\` if \`t\` is an anagram of \`s\`, and \`false\` otherwise.

An **anagram** is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.`,
    constraints: [
      '1 <= s.length, t.length <= 5 * 10⁴',
      's and t consist of lowercase English letters.',
    ],
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true' },
      { input: 's = "rat", t = "car"', output: 'false' },
    ],
    testCases: [
      { id: 1, input: 'anagram\nnagaram', expected: 'true', isHidden: false },
      { id: 2, input: 'rat\ncar', expected: 'false', isHidden: false },
      { id: 3, input: 'a\na', expected: 'true', isHidden: false },
      { id: 4, input: 'ab\nba', expected: 'true', isHidden: true },
      { id: 5, input: 'abc\nabd', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @param {string} t\n * @return {boolean}\n */\nfunction isAnagram(s, t) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def isAnagram(self, s: str, t: str) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean isAnagram(String s, String t) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool isAnagram(string s, string t) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const s = lines[0];
      const t = lines[1];
      const result = userFn(s, t);
      return String(result);
    `,
    hints: [
      'Sort both strings and compare.',
      'Or count character frequencies using a hash map.',
      'If lengths differ, they can\'t be anagrams.',
    ],
  },

  // ─── R12. Intersection of Two Arrays II ────────────────
  {
    id: 27,
    title: 'Intersection of Two Arrays II',
    slug: 'intersection-of-two-arrays-ii',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hash Map', 'Sorting'],
    acceptance: 68,
    description: `Given two integer arrays \`nums1\` and \`nums2\`, return an array of their intersection. Each element in the result must appear as many times as it shows in both arrays and you may return the result in **any order**.`,
    constraints: [
      '1 <= nums1.length, nums2.length <= 1000',
      '0 <= nums1[i], nums2[i] <= 1000',
    ],
    examples: [
      { input: 'nums1 = [1,2,2,1], nums2 = [2,2]', output: '[2,2]' },
      { input: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]', output: '[4,9]' },
    ],
    testCases: [
      { id: 1, input: '[1,2,2,1]\n[2,2]', expected: '[2,2]', isHidden: false },
      { id: 2, input: '[4,9,5]\n[9,4,9,8,4]', expected: '[4,9]', isHidden: false },
      { id: 3, input: '[1]\n[1]', expected: '[1]', isHidden: false },
      { id: 4, input: '[1,2]\n[3,4]', expected: '[]', isHidden: true },
      { id: 5, input: '[3,1,2]\n[1,1]', expected: '[1]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums1\n * @param {number[]} nums2\n * @return {number[]}\n */\nfunction intersect(nums1, nums2) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def intersect(self, nums1: list[int], nums2: list[int]) -> list[int]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int[] intersect(int[] nums1, int[] nums2) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> intersect(vector<int>& nums1, vector<int>& nums2) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const nums1 = JSON.parse(lines[0]);
      const nums2 = JSON.parse(lines[1]);
      const result = userFn(nums1, nums2);
      return JSON.stringify(result.sort((a,b) => a-b));
    `,
    hints: [
      'Use a hash map to count elements in one array.',
      'Iterate through the second array and collect common elements.',
      'Or sort both arrays and use two pointers.',
    ],
  },

  // ─── R13. Group Anagrams ───────────────────────────────
  {
    id: 28,
    title: 'Group Anagrams',
    slug: 'group-anagrams',
    difficulty: 'Medium',
    topics: ['Strings', 'Hash Map', 'Sorting'],
    acceptance: 66,
    description: `Given an array of strings \`strs\`, group the anagrams together. You can return the answer in **any order**.

An **anagram** is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.`,
    constraints: [
      '1 <= strs.length <= 10⁴',
      '0 <= strs[i].length <= 100',
      'strs[i] consists of lowercase English letters.',
    ],
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]', explanation: 'Reordering within groups is acceptable.' },
      { input: 'strs = [""]', output: '[[""]]' },
      { input: 'strs = ["a"]', output: '[["a"]]' },
    ],
    testCases: [
      { id: 1, input: '["eat","tea","tan","ate","nat","bat"]', expected: '[["bat"],["nat","tan"],["ate","eat","tea"]]', isHidden: false },
      { id: 2, input: '[""]', expected: '[[""]]', isHidden: false },
      { id: 3, input: '["a"]', expected: '[["a"]]', isHidden: false },
      { id: 4, input: '["abc","bca","cab","xyz","zyx"]', expected: '[["abc","bca","cab"],["xyz","zyx"]]', isHidden: true },
      { id: 5, input: '["",""]', expected: '[["",""]]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string[]} strs\n * @return {string[][]}\n */\nfunction groupAnagrams(strs) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const strs = JSON.parse(input.trim());
      const result = userFn(strs);
      const normalized = result.map(g => g.sort()).sort((a,b) => a.length - b.length || a[0].localeCompare(b[0]));
      return JSON.stringify(normalized);
    `,
    hints: [
      'Sort each string to create a canonical key.',
      'Group strings by their sorted key using a hash map.',
      'Alternatively, use character frequency as the key.',
    ],
  },

  // ─── R14. Subsets ──────────────────────────────────────
  {
    id: 29,
    title: 'Subsets',
    slug: 'subsets',
    difficulty: 'Medium',
    topics: ['Arrays', 'Backtracking', 'Bit Manipulation'],
    acceptance: 72,
    description: `Given an integer array \`nums\` of **unique** elements, return all possible subsets (the power set).

The solution set **must not** contain duplicate subsets. Return the solution in **any order**.`,
    constraints: [
      '1 <= nums.length <= 10',
      '-10 <= nums[i] <= 10',
      'All the numbers of nums are unique.',
    ],
    examples: [
      { input: 'nums = [1,2,3]', output: '[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]' },
      { input: 'nums = [0]', output: '[[],[0]]' },
    ],
    testCases: [
      { id: 1, input: '[1,2,3]', expected: '[[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]', isHidden: false },
      { id: 2, input: '[0]', expected: '[[],[0]]', isHidden: false },
      { id: 3, input: '[1,2]', expected: '[[],[1],[1,2],[2]]', isHidden: false },
      { id: 4, input: '[1,2,3,4]', expected: '[[],[1],[1,2],[1,2,3],[1,2,3,4],[1,2,4],[1,3],[1,3,4],[1,4],[2],[2,3],[2,3,4],[2,4],[3],[3,4],[4]]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number[][]}\n */\nfunction subsets(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def subsets(self, nums: list[int]) -> list[list[int]]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public List<List<Integer>> subsets(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<vector<int>> subsets(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      const normalized = result.map(s => s.sort((a,b)=>a-b)).sort((a,b) => a.length-b.length || JSON.stringify(a).localeCompare(JSON.stringify(b)));
      return JSON.stringify(normalized);
    `,
    hints: [
      'Use backtracking: at each element, decide to include or exclude it.',
      'Or iterate: for each existing subset, create a new one by adding the current element.',
      'Or use bit manipulation: each number from 0 to 2ⁿ-1 represents a subset.',
    ],
  },

  // ─── R15. Rotate Image ─────────────────────────────────
  {
    id: 30,
    title: 'Rotate Image',
    slug: 'rotate-image',
    difficulty: 'Medium',
    topics: ['Arrays', 'Math'],
    acceptance: 68,
    description: `You are given an \`n x n\` 2D \`matrix\` representing an image, rotate the image by **90 degrees** (clockwise).

You have to rotate the image **in-place**, which means you have to modify the input 2D matrix directly. Return the modified matrix.`,
    constraints: [
      'n == matrix.length == matrix[i].length',
      '1 <= n <= 20',
      '-1000 <= matrix[i][j] <= 1000',
    ],
    examples: [
      { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[[7,4,1],[8,5,2],[9,6,3]]' },
      { input: 'matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]', output: '[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]' },
    ],
    testCases: [
      { id: 1, input: '[[1,2,3],[4,5,6],[7,8,9]]', expected: '[[7,4,1],[8,5,2],[9,6,3]]', isHidden: false },
      { id: 2, input: '[[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]', expected: '[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]', isHidden: false },
      { id: 3, input: '[[1]]', expected: '[[1]]', isHidden: false },
      { id: 4, input: '[[1,2],[3,4]]', expected: '[[3,1],[4,2]]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[][]} matrix\n * @return {number[][]}\n */\nfunction rotate(matrix) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def rotate(self, matrix: list[list[int]]) -> list[list[int]]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int[][] rotate(int[][] matrix) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<vector<int>> rotate(vector<vector<int>>& matrix) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const matrix = JSON.parse(input.trim());
      const result = userFn(matrix);
      return JSON.stringify(result);
    `,
    hints: [
      'First transpose the matrix (swap rows and columns).',
      'Then reverse each row.',
      'This gives you a 90-degree clockwise rotation.',
    ],
  },

  // ─── R16. Search in Rotated Sorted Array ───────────────
  {
    id: 31,
    title: 'Search in Rotated Sorted Array',
    slug: 'search-in-rotated-sorted-array',
    difficulty: 'Medium',
    topics: ['Arrays', 'Binary Search'],
    acceptance: 44,
    description: `There is an integer array \`nums\` sorted in ascending order (with **distinct** values).

Prior to being passed to your function, \`nums\` is possibly **rotated** at an unknown pivot index \`k\` (1 <= k < nums.length) such that the resulting array is \`[nums[k], nums[k+1], ..., nums[n-1], nums[0], nums[1], ..., nums[k-1]]\`.

Given the array \`nums\` after the possible rotation and an integer \`target\`, return the index of \`target\` if it is in \`nums\`, or \`-1\` if it is not in \`nums\`.

You must write an algorithm with **O(log n)** runtime complexity.`,
    constraints: [
      '1 <= nums.length <= 5000',
      '-10⁴ <= nums[i] <= 10⁴',
      'All values of nums are unique.',
      '-10⁴ <= target <= 10⁴',
    ],
    examples: [
      { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4' },
      { input: 'nums = [4,5,6,7,0,1,2], target = 3', output: '-1' },
      { input: 'nums = [1], target = 0', output: '-1' },
    ],
    testCases: [
      { id: 1, input: '[4,5,6,7,0,1,2]\n0', expected: '4', isHidden: false },
      { id: 2, input: '[4,5,6,7,0,1,2]\n3', expected: '-1', isHidden: false },
      { id: 3, input: '[1]\n0', expected: '-1', isHidden: false },
      { id: 4, input: '[3,1]\n1', expected: '1', isHidden: true },
      { id: 5, input: '[5,1,3]\n5', expected: '0', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number}\n */\nfunction search(nums, target) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def search(self, nums: list[int], target: int) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int search(int[] nums, int target) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const nums = JSON.parse(lines[0]);
      const target = parseInt(lines[1]);
      const result = userFn(nums, target);
      return String(result);
    `,
    hints: [
      'Use modified binary search.',
      'Determine which half is sorted, then check if target is in that half.',
      'If the left half is sorted and target is in range, search left; otherwise search right.',
    ],
  },

  // ─── R17. Letter Combinations of a Phone Number ────────
  {
    id: 32,
    title: 'Letter Combinations of a Phone Number',
    slug: 'letter-combinations-of-a-phone-number',
    difficulty: 'Medium',
    topics: ['Strings', 'Backtracking'],
    acceptance: 58,
    description: `Given a string containing digits from \`2-9\` inclusive, return all possible letter combinations that the number could represent. Return the answer in **any order**.

A mapping of digits to letters (just like on the telephone buttons):
- 2: abc
- 3: def
- 4: ghi
- 5: jkl
- 6: mno
- 7: pqrs
- 8: tuv
- 9: wxyz`,
    constraints: [
      '0 <= digits.length <= 4',
      'digits[i] is a digit in the range [2, 9].',
    ],
    examples: [
      { input: 'digits = "23"', output: '["ad","ae","af","bd","be","bf","cd","ce","cf"]' },
      { input: 'digits = ""', output: '[]' },
      { input: 'digits = "2"', output: '["a","b","c"]' },
    ],
    testCases: [
      { id: 1, input: '23', expected: '["ad","ae","af","bd","be","bf","cd","ce","cf"]', isHidden: false },
      { id: 2, input: '', expected: '[]', isHidden: false },
      { id: 3, input: '2', expected: '["a","b","c"]', isHidden: false },
      { id: 4, input: '79', expected: '["pw","px","py","pz","qw","qx","qy","qz","rw","rx","ry","rz","sw","sx","sy","sz"]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} digits\n * @return {string[]}\n */\nfunction letterCombinations(digits) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def letterCombinations(self, digits: str) -> list[str]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public List<String> letterCombinations(String digits) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<string> letterCombinations(string digits) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const digits = input.trim();
      const result = userFn(digits);
      return JSON.stringify(result.sort());
    `,
    hints: [
      'Use backtracking to build combinations one digit at a time.',
      'Map each digit to its corresponding letters.',
      'Base case: when you\'ve processed all digits.',
    ],
  },

  // ─── R18. Word Search ──────────────────────────────────
  {
    id: 33,
    title: 'Word Search',
    slug: 'word-search',
    difficulty: 'Medium',
    topics: ['Arrays', 'Backtracking'],
    acceptance: 40,
    description: `Given an \`m x n\` grid of characters \`board\` and a string \`word\`, return \`true\` if \`word\` exists in the grid.

The word can be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once.`,
    constraints: [
      'm == board.length',
      'n = board[i].length',
      '1 <= m, n <= 6',
      '1 <= word.length <= 15',
      'board and word consists of only lowercase and uppercase English letters.',
    ],
    examples: [
      { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', output: 'true' },
      { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "SEE"', output: 'true' },
      { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"', output: 'false' },
    ],
    testCases: [
      { id: 1, input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]\nABCCED', expected: 'true', isHidden: false },
      { id: 2, input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]\nSEE', expected: 'true', isHidden: false },
      { id: 3, input: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]\nABCB', expected: 'false', isHidden: false },
      { id: 4, input: '[["a"]]\na', expected: 'true', isHidden: true },
      { id: 5, input: '[["a","b"],["c","d"]]\nabdc', expected: 'true', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {character[][]} board\n * @param {string} word\n * @return {boolean}\n */\nfunction exist(board, word) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def exist(self, board: list[list[str]], word: str) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean exist(char[][] board, String word) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool exist(vector<vector<char>>& board, string word) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const board = JSON.parse(lines[0]);
      const word = lines[1];
      const result = userFn(board, word);
      return String(result);
    `,
    hints: [
      'Use DFS/backtracking from each cell.',
      'Mark visited cells to avoid reuse.',
      'Unmark cells after backtracking.',
    ],
  },

  // ─── R19. Number of Islands ────────────────────────────
  {
    id: 34,
    title: 'Number of Islands',
    slug: 'number-of-islands',
    difficulty: 'Medium',
    topics: ['Arrays', 'DFS', 'BFS'],
    acceptance: 54,
    description: `Given an \`m x n\` 2D binary grid \`grid\` which represents a map of \`'1'\`s (land) and \`'0'\`s (water), return the number of islands.

An **island** is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.`,
    constraints: [
      'm == grid.length',
      'n == grid[i].length',
      '1 <= m, n <= 300',
      'grid[i][j] is \'0\' or \'1\'.',
    ],
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: '1' },
      { input: 'grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', output: '3' },
    ],
    testCases: [
      { id: 1, input: '[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', expected: '1', isHidden: false },
      { id: 2, input: '[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]', expected: '3', isHidden: false },
      { id: 3, input: '[["1"]]', expected: '1', isHidden: false },
      { id: 4, input: '[["0"]]', expected: '0', isHidden: true },
      { id: 5, input: '[["1","0","1"],["0","1","0"],["1","0","1"]]', expected: '5', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {character[][]} grid\n * @return {number}\n */\nfunction numIslands(grid) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def numIslands(self, grid: list[list[str]]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int numIslands(char[][] grid) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int numIslands(vector<vector<char>>& grid) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const grid = JSON.parse(input.trim());
      const result = userFn(grid);
      return String(result);
    `,
    hints: [
      'Iterate through each cell. When you find a \'1\', increment count and flood-fill.',
      'Use DFS or BFS to mark all connected land cells as visited.',
      'Mark visited cells as \'0\' to avoid revisiting.',
    ],
  },

  // ─── R20. Validate Binary Search Tree ──────────────────
  {
    id: 35,
    title: 'Validate Binary Search Tree',
    slug: 'validate-binary-search-tree',
    difficulty: 'Medium',
    topics: ['Binary Tree', 'DFS', 'Recursion'],
    acceptance: 35,
    description: `Given the \`root\` of a binary tree (represented as a nested array), determine if it is a valid binary search tree (BST).

A valid BST is defined as follows:
- The left subtree of a node contains only nodes with keys **less than** the node's key.
- The right subtree of a node contains only nodes with keys **greater than** the node's key.
- Both the left and right subtrees must also be binary search trees.

**Note:** The tree is given as a level-order array where \`null\` represents empty nodes.`,
    constraints: [
      'The number of nodes in the tree is in the range [1, 10⁴].',
      '-2³¹ <= Node.val <= 2³¹ - 1',
    ],
    examples: [
      { input: 'root = [2,1,3]', output: 'true' },
      { input: 'root = [5,1,4,null,null,3,6]', output: 'false', explanation: 'The root node value is 5 but its right child value is 4.' },
    ],
    testCases: [
      { id: 1, input: '[2,1,3]', expected: 'true', isHidden: false },
      { id: 2, input: '[5,1,4,null,null,3,6]', expected: 'false', isHidden: false },
      { id: 3, input: '[1]', expected: 'true', isHidden: false },
      { id: 4, input: '[5,4,6,null,null,3,7]', expected: 'false', isHidden: true },
      { id: 5, input: '[2,2,2]', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * Validate if the level-order array represents a valid BST\n * @param {(number|null)[]} root\n * @return {boolean}\n */\nfunction isValidBST(root) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def isValidBST(self, root: list) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean isValidBST(Integer[] root) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool isValidBST(vector<int>& root) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const root = JSON.parse(input.trim());
      const result = userFn(root);
      return String(result);
    `,
    hints: [
      'Build a tree from the level-order array, then validate recursively.',
      'Pass min/max bounds to each recursive call.',
      'Or do an in-order traversal and check if the result is sorted.',
    ],
  },

  // ─── R21. Linked List Cycle ────────────────────────────
  {
    id: 36,
    title: 'Linked List Cycle',
    slug: 'linked-list-cycle',
    difficulty: 'Easy',
    topics: ['Linked Lists', 'Two Pointer'],
    acceptance: 74,
    description: `Given an array representing a linked list and a \`pos\` value indicating where the tail connects to (0-indexed, -1 means no cycle), determine if the linked list has a cycle.

Return \`true\` if there is a cycle, \`false\` otherwise.`,
    constraints: [
      'The number of nodes in the list is in the range [0, 10⁴].',
      '-10⁵ <= Node.val <= 10⁵',
      'pos is -1 or a valid index in the list.',
    ],
    examples: [
      { input: 'head = [3,2,0,-4], pos = 1', output: 'true', explanation: 'There is a cycle where tail connects to the 1st node.' },
      { input: 'head = [1,2], pos = 0', output: 'true' },
      { input: 'head = [1], pos = -1', output: 'false' },
    ],
    testCases: [
      { id: 1, input: '[3,2,0,-4]\n1', expected: 'true', isHidden: false },
      { id: 2, input: '[1,2]\n0', expected: 'true', isHidden: false },
      { id: 3, input: '[1]\n-1', expected: 'false', isHidden: false },
      { id: 4, input: '[]\n-1', expected: 'false', isHidden: true },
      { id: 5, input: '[1,2,3,4,5]\n-1', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} head - array of node values\n * @param {number} pos - index where tail connects (-1 = no cycle)\n * @return {boolean}\n */\nfunction hasCycle(head, pos) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def hasCycle(self, head: list[int], pos: int) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean hasCycle(int[] head, int pos) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool hasCycle(vector<int>& head, int pos) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const head = JSON.parse(lines[0]);
      const pos = parseInt(lines[1]);
      const result = userFn(head, pos);
      return String(result);
    `,
    hints: [
      'Simply check if pos >= 0 for the simplified array version.',
      'In a real linked list, use Floyd\'s cycle detection (slow/fast pointers).',
      'Slow moves 1 step, fast moves 2 steps. If they meet, there\'s a cycle.',
    ],
  },

  // ─── R22. Maximum Depth of Binary Tree ─────────────────
  {
    id: 37,
    title: 'Maximum Depth of Binary Tree',
    slug: 'maximum-depth-of-binary-tree',
    difficulty: 'Easy',
    topics: ['Binary Tree', 'DFS', 'Recursion'],
    acceptance: 73,
    description: `Given the \`root\` of a binary tree (as a level-order array where \`null\` represents empty nodes), return its maximum depth.

A binary tree's **maximum depth** is the number of nodes along the longest path from the root node down to the farthest leaf node.`,
    constraints: [
      'The number of nodes in the tree is in the range [0, 10⁴].',
      '-100 <= Node.val <= 100',
    ],
    examples: [
      { input: 'root = [3,9,20,null,null,15,7]', output: '3' },
      { input: 'root = [1,null,2]', output: '2' },
    ],
    testCases: [
      { id: 1, input: '[3,9,20,null,null,15,7]', expected: '3', isHidden: false },
      { id: 2, input: '[1,null,2]', expected: '2', isHidden: false },
      { id: 3, input: '[]', expected: '0', isHidden: false },
      { id: 4, input: '[1]', expected: '1', isHidden: true },
      { id: 5, input: '[1,2,3,4,5]', expected: '3', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {(number|null)[]} root - level-order array\n * @return {number}\n */\nfunction maxDepth(root) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def maxDepth(self, root: list) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int maxDepth(Integer[] root) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int maxDepth(vector<int>& root) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const root = JSON.parse(input.trim());
      const result = userFn(root);
      return String(result);
    `,
    hints: [
      'Build the tree from the level-order array.',
      'Use recursion: depth = 1 + max(depth(left), depth(right)).',
      'Base case: empty node returns 0.',
    ],
  },

  // ─── R23. Symmetric Tree ───────────────────────────────
  {
    id: 38,
    title: 'Symmetric Tree',
    slug: 'symmetric-tree',
    difficulty: 'Easy',
    topics: ['Binary Tree', 'DFS', 'BFS'],
    acceptance: 71,
    description: `Given the \`root\` of a binary tree (as a level-order array), check whether it is a mirror of itself (i.e., symmetric around its center).`,
    constraints: [
      'The number of nodes in the tree is in the range [1, 1000].',
      '-100 <= Node.val <= 100',
    ],
    examples: [
      { input: 'root = [1,2,2,3,4,4,3]', output: 'true' },
      { input: 'root = [1,2,2,null,3,null,3]', output: 'false' },
    ],
    testCases: [
      { id: 1, input: '[1,2,2,3,4,4,3]', expected: 'true', isHidden: false },
      { id: 2, input: '[1,2,2,null,3,null,3]', expected: 'false', isHidden: false },
      { id: 3, input: '[1]', expected: 'true', isHidden: false },
      { id: 4, input: '[1,2,2]', expected: 'true', isHidden: true },
      { id: 5, input: '[1,2,3]', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {(number|null)[]} root - level-order array\n * @return {boolean}\n */\nfunction isSymmetric(root) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def isSymmetric(self, root: list) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean isSymmetric(Integer[] root) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool isSymmetric(vector<int>& root) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const root = JSON.parse(input.trim());
      const result = userFn(root);
      return String(result);
    `,
    hints: [
      'Build the tree, then recursively compare left and right subtrees.',
      'Left\'s left should equal right\'s right, and left\'s right should equal right\'s left.',
      'Or use iterative BFS with a queue.',
    ],
  },

  // ─── R24. Reverse String ───────────────────────────────
  {
    id: 39,
    title: 'Reverse String',
    slug: 'reverse-string',
    difficulty: 'Easy',
    topics: ['Strings', 'Two Pointer'],
    acceptance: 82,
    description: `Write a function that reverses a string. The input string is given as an array of characters \`s\`.

You must do this by modifying the input array in-place with \`O(1)\` extra memory. Return the modified array.`,
    constraints: [
      '1 <= s.length <= 10⁵',
      's[i] is a printable ASCII character.',
    ],
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: 's = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
    ],
    testCases: [
      { id: 1, input: '["h","e","l","l","o"]', expected: '["o","l","l","e","h"]', isHidden: false },
      { id: 2, input: '["H","a","n","n","a","h"]', expected: '["h","a","n","n","a","H"]', isHidden: false },
      { id: 3, input: '["a"]', expected: '["a"]', isHidden: false },
      { id: 4, input: '["a","b"]', expected: '["b","a"]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {character[]} s\n * @return {character[]}\n */\nfunction reverseString(s) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def reverseString(self, s: list[str]) -> list[str]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public char[] reverseString(char[] s) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<char> reverseString(vector<char>& s) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const s = JSON.parse(input.trim());
      const result = userFn(s);
      return JSON.stringify(result);
    `,
    hints: [
      'Use two pointers: one at the start, one at the end.',
      'Swap elements and move pointers inward.',
      'Stop when pointers meet in the middle.',
    ],
  },

  // ─── R25. First Unique Character in a String ───────────
  {
    id: 40,
    title: 'First Unique Character in a String',
    slug: 'first-unique-character-in-a-string',
    difficulty: 'Easy',
    topics: ['Strings', 'Hash Map'],
    acceptance: 72,
    description: `Given a string \`s\`, find the first non-repeating character in it and return its index. If it does not exist, return \`-1\`.`,
    constraints: [
      '1 <= s.length <= 10⁵',
      's consists of only lowercase English letters.',
    ],
    examples: [
      { input: 's = "leetcode"', output: '0' },
      { input: 's = "loveleetcode"', output: '2' },
      { input: 's = "aabb"', output: '-1' },
    ],
    testCases: [
      { id: 1, input: 'leetcode', expected: '0', isHidden: false },
      { id: 2, input: 'loveleetcode', expected: '2', isHidden: false },
      { id: 3, input: 'aabb', expected: '-1', isHidden: false },
      { id: 4, input: 'a', expected: '0', isHidden: true },
      { id: 5, input: 'aadadaad', expected: '-1', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @return {number}\n */\nfunction firstUniqChar(s) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def firstUniqChar(self, s: str) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int firstUniqChar(String s) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int firstUniqChar(string s) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const s = input.trim();
      const result = userFn(s);
      return String(result);
    `,
    hints: [
      'Count the frequency of each character.',
      'Then iterate again to find the first character with count 1.',
      'Use a hash map or array of size 26.',
    ],
  },

  // ─── R26. Longest Common Prefix ────────────────────────
  {
    id: 41,
    title: 'Longest Common Prefix',
    slug: 'longest-common-prefix',
    difficulty: 'Easy',
    topics: ['Strings'],
    acceptance: 66,
    description: `Write a function to find the longest common prefix string amongst an array of strings.

If there is no common prefix, return an empty string \`""\`.`,
    constraints: [
      '1 <= strs.length <= 200',
      '0 <= strs[i].length <= 200',
      'strs[i] consists of only lowercase English letters.',
    ],
    examples: [
      { input: 'strs = ["flower","flow","flight"]', output: '"fl"' },
      { input: 'strs = ["dog","racecar","car"]', output: '""' },
    ],
    testCases: [
      { id: 1, input: '["flower","flow","flight"]', expected: '"fl"', isHidden: false },
      { id: 2, input: '["dog","racecar","car"]', expected: '""', isHidden: false },
      { id: 3, input: '["a"]', expected: '"a"', isHidden: false },
      { id: 4, input: '["","abc"]', expected: '""', isHidden: true },
      { id: 5, input: '["abc","abc","abc"]', expected: '"abc"', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string[]} strs\n * @return {string}\n */\nfunction longestCommonPrefix(strs) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def longestCommonPrefix(self, strs: list[str]) -> str:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public String longestCommonPrefix(String[] strs) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    string longestCommonPrefix(vector<string>& strs) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const strs = JSON.parse(input.trim());
      const result = userFn(strs);
      return JSON.stringify(result);
    `,
    hints: [
      'Compare characters column by column.',
      'Start with the first string as the prefix.',
      'Shorten the prefix until it matches each string.',
    ],
  },

  // ─── R27. Spiral Matrix ────────────────────────────────
  {
    id: 42,
    title: 'Spiral Matrix',
    slug: 'spiral-matrix',
    difficulty: 'Medium',
    topics: ['Arrays', 'Math'],
    acceptance: 47,
    description: `Given an \`m x n\` matrix, return all elements of the matrix in spiral order.`,
    constraints: [
      'm == matrix.length',
      'n == matrix[i].length',
      '1 <= m, n <= 10',
      '-100 <= matrix[i][j] <= 100',
    ],
    examples: [
      { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]' },
      { input: 'matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]', output: '[1,2,3,4,8,12,11,10,9,5,6,7]' },
    ],
    testCases: [
      { id: 1, input: '[[1,2,3],[4,5,6],[7,8,9]]', expected: '[1,2,3,6,9,8,7,4,5]', isHidden: false },
      { id: 2, input: '[[1,2,3,4],[5,6,7,8],[9,10,11,12]]', expected: '[1,2,3,4,8,12,11,10,9,5,6,7]', isHidden: false },
      { id: 3, input: '[[1]]', expected: '[1]', isHidden: false },
      { id: 4, input: '[[1,2],[3,4]]', expected: '[1,2,4,3]', isHidden: true },
      { id: 5, input: '[[1],[2],[3]]', expected: '[1,2,3]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[][]} matrix\n * @return {number[]}\n */\nfunction spiralOrder(matrix) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def spiralOrder(self, matrix: list[list[int]]) -> list[int]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public List<Integer> spiralOrder(int[][] matrix) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> spiralOrder(vector<vector<int>>& matrix) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const matrix = JSON.parse(input.trim());
      const result = userFn(matrix);
      return JSON.stringify(result);
    `,
    hints: [
      'Use four boundaries: top, bottom, left, right.',
      'Traverse right, down, left, up, then shrink boundaries.',
      'Stop when boundaries overlap.',
    ],
  },

  // ─── R28. Set Matrix Zeroes ────────────────────────────
  {
    id: 43,
    title: 'Set Matrix Zeroes',
    slug: 'set-matrix-zeroes',
    difficulty: 'Medium',
    topics: ['Arrays', 'Hash Map'],
    acceptance: 52,
    description: `Given an \`m x n\` integer matrix \`matrix\`, if an element is \`0\`, set its entire row and column to \`0\`'s.

You must do it **in place**. Return the modified matrix.`,
    constraints: [
      'm == matrix.length',
      'n == matrix[0].length',
      '1 <= m, n <= 200',
      '-2³¹ <= matrix[i][j] <= 2³¹ - 1',
    ],
    examples: [
      { input: 'matrix = [[1,1,1],[1,0,1],[1,1,1]]', output: '[[1,0,1],[0,0,0],[1,0,1]]' },
      { input: 'matrix = [[0,1,2,0],[3,4,5,2],[1,3,1,5]]', output: '[[0,0,0,0],[0,4,5,0],[0,3,1,0]]' },
    ],
    testCases: [
      { id: 1, input: '[[1,1,1],[1,0,1],[1,1,1]]', expected: '[[1,0,1],[0,0,0],[1,0,1]]', isHidden: false },
      { id: 2, input: '[[0,1,2,0],[3,4,5,2],[1,3,1,5]]', expected: '[[0,0,0,0],[0,4,5,0],[0,3,1,0]]', isHidden: false },
      { id: 3, input: '[[1]]', expected: '[[1]]', isHidden: false },
      { id: 4, input: '[[0]]', expected: '[[0]]', isHidden: true },
      { id: 5, input: '[[1,0],[0,1]]', expected: '[[0,0],[0,0]]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[][]} matrix\n * @return {number[][]}\n */\nfunction setZeroes(matrix) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def setZeroes(self, matrix: list[list[int]]) -> list[list[int]]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int[][] setZeroes(int[][] matrix) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<vector<int>> setZeroes(vector<vector<int>>& matrix) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const matrix = JSON.parse(input.trim());
      const result = userFn(matrix);
      return JSON.stringify(result);
    `,
    hints: [
      'Use the first row and column as markers.',
      'First pass: mark which rows/columns should be zeroed.',
      'Second pass: set elements to zero based on markers.',
    ],
  },

  // ─── R29. Jump Game ────────────────────────────────────
  {
    id: 44,
    title: 'Jump Game',
    slug: 'jump-game',
    difficulty: 'Medium',
    topics: ['Arrays', 'DP', 'Greedy'],
    acceptance: 41,
    description: `You are given an integer array \`nums\`. You are initially positioned at the array's **first index**, and each element in the array represents your maximum jump length at that position.

Return \`true\` if you can reach the last index, or \`false\` otherwise.`,
    constraints: [
      '1 <= nums.length <= 10⁴',
      '0 <= nums[i] <= 10⁵',
    ],
    examples: [
      { input: 'nums = [2,3,1,1,4]', output: 'true', explanation: 'Jump 1 step from index 0 to 1, then 3 steps to the last index.' },
      { input: 'nums = [3,2,1,0,4]', output: 'false', explanation: 'You will always arrive at index 3 no matter what. Its maximum jump length is 0, which makes it impossible to reach the last index.' },
    ],
    testCases: [
      { id: 1, input: '[2,3,1,1,4]', expected: 'true', isHidden: false },
      { id: 2, input: '[3,2,1,0,4]', expected: 'false', isHidden: false },
      { id: 3, input: '[0]', expected: 'true', isHidden: false },
      { id: 4, input: '[2,0,0]', expected: 'true', isHidden: true },
      { id: 5, input: '[1,1,1,1,1]', expected: 'true', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {boolean}\n */\nfunction canJump(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def canJump(self, nums: list[int]) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean canJump(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool canJump(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'Use a greedy approach: track the farthest index you can reach.',
      'At each position, update the max reach.',
      'If the current index exceeds max reach, you\'re stuck.',
    ],
  },

  // ─── R30. Unique Paths ─────────────────────────────────
  {
    id: 45,
    title: 'Unique Paths',
    slug: 'unique-paths',
    difficulty: 'Medium',
    topics: ['DP', 'Math'],
    acceptance: 64,
    description: `There is a robot on an \`m x n\` grid. The robot is initially located at the **top-left corner** (i.e., \`grid[0][0]\`). The robot tries to move to the **bottom-right corner** (i.e., \`grid[m - 1][n - 1]\`). The robot can only move either down or right at any point in time.

Given the two integers \`m\` and \`n\`, return the number of possible unique paths that the robot can take to reach the bottom-right corner.`,
    constraints: ['1 <= m, n <= 100'],
    examples: [
      { input: 'm = 3, n = 7', output: '28' },
      { input: 'm = 3, n = 2', output: '3', explanation: 'From the top-left corner, there are 3 ways: Right → Down → Down, Down → Down → Right, Down → Right → Down.' },
    ],
    testCases: [
      { id: 1, input: '3\n7', expected: '28', isHidden: false },
      { id: 2, input: '3\n2', expected: '3', isHidden: false },
      { id: 3, input: '1\n1', expected: '1', isHidden: false },
      { id: 4, input: '7\n3', expected: '28', isHidden: true },
      { id: 5, input: '10\n10', expected: '48620', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number} m\n * @param {number} n\n * @return {number}\n */\nfunction uniquePaths(m, n) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def uniquePaths(self, m: int, n: int) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int uniquePaths(int m, int n) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int uniquePaths(int m, int n) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const m = parseInt(lines[0]);
      const n = parseInt(lines[1]);
      const result = userFn(m, n);
      return String(result);
    `,
    hints: [
      'Use dynamic programming with a 2D table.',
      'dp[i][j] = dp[i-1][j] + dp[i][j-1]',
      'You can optimize to 1D array since each row only depends on the previous row.',
    ],
  },

  // ─── R31. House Robber ─────────────────────────────────
  {
    id: 46,
    title: 'House Robber',
    slug: 'house-robber',
    difficulty: 'Medium',
    topics: ['DP'],
    acceptance: 49,
    description: `You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected and **it will automatically contact the police if two adjacent houses were broken into on the same night**.

Given an integer array \`nums\` representing the amount of money of each house, return the maximum amount of money you can rob tonight **without alerting the police**.`,
    constraints: [
      '1 <= nums.length <= 100',
      '0 <= nums[i] <= 400',
    ],
    examples: [
      { input: 'nums = [1,2,3,1]', output: '4', explanation: 'Rob house 1 (money = 1) and then rob house 3 (money = 3). Total = 4.' },
      { input: 'nums = [2,7,9,3,1]', output: '12', explanation: 'Rob house 1 (money = 2), rob house 3 (money = 9) and rob house 5 (money = 1). Total = 12.' },
    ],
    testCases: [
      { id: 1, input: '[1,2,3,1]', expected: '4', isHidden: false },
      { id: 2, input: '[2,7,9,3,1]', expected: '12', isHidden: false },
      { id: 3, input: '[0]', expected: '0', isHidden: false },
      { id: 4, input: '[2,1,1,2]', expected: '4', isHidden: true },
      { id: 5, input: '[100,1,1,100]', expected: '200', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction rob(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def rob(self, nums: list[int]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int rob(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int rob(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'dp[i] = max(dp[i-1], dp[i-2] + nums[i])',
      'At each house, decide: skip it or rob it (and skip the previous).',
      'You only need the last two values, so O(1) space is possible.',
    ],
  },

  // ─── R32. Decode Ways ──────────────────────────────────
  {
    id: 47,
    title: 'Decode Ways',
    slug: 'decode-ways',
    difficulty: 'Medium',
    topics: ['Strings', 'DP'],
    acceptance: 33,
    description: `A message containing letters from \`A-Z\` can be **encoded** into numbers using the following mapping:

\`'A' -> "1"\`, \`'B' -> "2"\`, ..., \`'Z' -> "26"\`

Given a string \`s\` containing only digits, return the number of ways to **decode** it.`,
    constraints: [
      '1 <= s.length <= 100',
      's contains only digits and may contain leading zeros.',
    ],
    examples: [
      { input: 's = "12"', output: '2', explanation: '"12" could be decoded as "AB" (1 2) or "L" (12).' },
      { input: 's = "226"', output: '3', explanation: '"226" could be decoded as "BZ" (2 26), "VF" (22 6), or "BBF" (2 2 6).' },
      { input: 's = "06"', output: '0', explanation: '"06" cannot be mapped because "6" is different from "06".' },
    ],
    testCases: [
      { id: 1, input: '12', expected: '2', isHidden: false },
      { id: 2, input: '226', expected: '3', isHidden: false },
      { id: 3, input: '06', expected: '0', isHidden: false },
      { id: 4, input: '10', expected: '1', isHidden: true },
      { id: 5, input: '11106', expected: '2', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @return {number}\n */\nfunction numDecodings(s) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def numDecodings(self, s: str) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int numDecodings(String s) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int numDecodings(string s) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const s = input.trim();
      const result = userFn(s);
      return String(result);
    `,
    hints: [
      'Use DP: dp[i] = number of ways to decode s[0..i-1].',
      'If s[i] != \'0\', dp[i] += dp[i-1] (single digit).',
      'If s[i-1..i] forms 10-26, dp[i] += dp[i-2] (two digits).',
    ],
  },

  // ─── R33. Longest Increasing Subsequence ───────────────
  {
    id: 48,
    title: 'Longest Increasing Subsequence',
    slug: 'longest-increasing-subsequence',
    difficulty: 'Medium',
    topics: ['Arrays', 'DP', 'Binary Search'],
    acceptance: 52,
    description: `Given an integer array \`nums\`, return the length of the longest **strictly increasing subsequence**.`,
    constraints: [
      '1 <= nums.length <= 2500',
      '-10⁴ <= nums[i] <= 10⁴',
    ],
    examples: [
      { input: 'nums = [10,9,2,5,3,7,101,18]', output: '4', explanation: 'The longest increasing subsequence is [2,3,7,101], therefore the length is 4.' },
      { input: 'nums = [0,1,0,3,2,3]', output: '4' },
      { input: 'nums = [7,7,7,7,7,7,7]', output: '1' },
    ],
    testCases: [
      { id: 1, input: '[10,9,2,5,3,7,101,18]', expected: '4', isHidden: false },
      { id: 2, input: '[0,1,0,3,2,3]', expected: '4', isHidden: false },
      { id: 3, input: '[7,7,7,7,7,7,7]', expected: '1', isHidden: false },
      { id: 4, input: '[1]', expected: '1', isHidden: true },
      { id: 5, input: '[1,3,6,7,9,4,10,5,6]', expected: '6', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction lengthOfLIS(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def lengthOfLIS(self, nums: list[int]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int lengthOfLIS(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int lengthOfLIS(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'DP approach: dp[i] = length of LIS ending at index i. O(n²).',
      'For each i, check all j < i where nums[j] < nums[i].',
      'Optimal O(n log n): maintain a tails array and use binary search.',
    ],
  },

  // ─── R34. Course Schedule ──────────────────────────────
  {
    id: 49,
    title: 'Course Schedule',
    slug: 'course-schedule',
    difficulty: 'Medium',
    topics: ['Graphs', 'DFS', 'BFS'],
    acceptance: 47,
    description: `There are a total of \`numCourses\` courses you have to take, labeled from \`0\` to \`numCourses - 1\`. You are given an array \`prerequisites\` where \`prerequisites[i] = [aᵢ, bᵢ]\` indicates that you must take course \`bᵢ\` first if you want to take course \`aᵢ\`.

Return \`true\` if you can finish all courses. Otherwise, return \`false\`.`,
    constraints: [
      '1 <= numCourses <= 2000',
      '0 <= prerequisites.length <= 5000',
      'prerequisites[i].length == 2',
      '0 <= aᵢ, bᵢ < numCourses',
      'All prerequisite pairs are unique.',
    ],
    examples: [
      { input: 'numCourses = 2, prerequisites = [[1,0]]', output: 'true', explanation: 'There are 2 courses. To take course 1 you should have finished course 0. So it is possible.' },
      { input: 'numCourses = 2, prerequisites = [[1,0],[0,1]]', output: 'false', explanation: 'There is a cycle.' },
    ],
    testCases: [
      { id: 1, input: '2\n[[1,0]]', expected: 'true', isHidden: false },
      { id: 2, input: '2\n[[1,0],[0,1]]', expected: 'false', isHidden: false },
      { id: 3, input: '1\n[]', expected: 'true', isHidden: false },
      { id: 4, input: '3\n[[0,1],[0,2],[1,2]]', expected: 'true', isHidden: true },
      { id: 5, input: '4\n[[1,0],[2,1],[3,2],[1,3]]', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number} numCourses\n * @param {number[][]} prerequisites\n * @return {boolean}\n */\nfunction canFinish(numCourses, prerequisites) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const numCourses = parseInt(lines[0]);
      const prerequisites = JSON.parse(lines[1]);
      const result = userFn(numCourses, prerequisites);
      return String(result);
    `,
    hints: [
      'This is a cycle detection problem in a directed graph.',
      'Build an adjacency list and use topological sort (BFS with in-degree).',
      'Or use DFS with three states: unvisited, visiting, visited.',
    ],
  },

  // ─── R35. Top K Frequent Elements ──────────────────────
  {
    id: 50,
    title: 'Top K Frequent Elements',
    slug: 'top-k-frequent-elements',
    difficulty: 'Medium',
    topics: ['Arrays', 'Hash Map', 'Sorting'],
    acceptance: 63,
    description: `Given an integer array \`nums\` and an integer \`k\`, return the \`k\` most frequent elements. You may return the answer in **any order**.`,
    constraints: [
      '1 <= nums.length <= 10⁵',
      '-10⁴ <= nums[i] <= 10⁴',
      'k is in the range [1, the number of unique elements in the array].',
      'It is guaranteed that the answer is unique.',
    ],
    examples: [
      { input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1,2]' },
      { input: 'nums = [1], k = 1', output: '[1]' },
    ],
    testCases: [
      { id: 1, input: '[1,1,1,2,2,3]\n2', expected: '[1,2]', isHidden: false },
      { id: 2, input: '[1]\n1', expected: '[1]', isHidden: false },
      { id: 3, input: '[4,1,-1,2,-1,2,3]\n2', expected: '[-1,2]', isHidden: false },
      { id: 4, input: '[1,2]\n2', expected: '[1,2]', isHidden: true },
      { id: 5, input: '[3,0,1,0]\n1', expected: '[0]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @param {number} k\n * @return {number[]}\n */\nfunction topKFrequent(nums, k) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def topKFrequent(self, nums: list[int], k: int) -> list[int]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int[] topKFrequent(int[] nums, int k) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> topKFrequent(vector<int>& nums, int k) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const nums = JSON.parse(lines[0]);
      const k = parseInt(lines[1]);
      const result = userFn(nums, k);
      return JSON.stringify(result.sort((a,b) => a-b));
    `,
    hints: [
      'Count frequencies using a hash map.',
      'Sort by frequency and take the top k.',
      'Or use bucket sort: group numbers by their frequency.',
    ],
  },

  // ─── R36. Kth Largest Element in an Array ──────────────
  {
    id: 51,
    title: 'Kth Largest Element in an Array',
    slug: 'kth-largest-element-in-an-array',
    difficulty: 'Medium',
    topics: ['Arrays', 'Sorting'],
    acceptance: 58,
    description: `Given an integer array \`nums\` and an integer \`k\`, return the \`k-th\` largest element in the array.

Note that it is the \`k-th\` largest element in the sorted order, not the \`k-th\` distinct element.`,
    constraints: [
      '1 <= k <= nums.length <= 10⁵',
      '-10⁴ <= nums[i] <= 10⁴',
    ],
    examples: [
      { input: 'nums = [3,2,1,5,6,4], k = 2', output: '5' },
      { input: 'nums = [3,2,3,1,2,4,5,5,6], k = 4', output: '4' },
    ],
    testCases: [
      { id: 1, input: '[3,2,1,5,6,4]\n2', expected: '5', isHidden: false },
      { id: 2, input: '[3,2,3,1,2,4,5,5,6]\n4', expected: '4', isHidden: false },
      { id: 3, input: '[1]\n1', expected: '1', isHidden: false },
      { id: 4, input: '[7,6,5,4,3,2,1]\n5', expected: '3', isHidden: true },
      { id: 5, input: '[2,1]\n2', expected: '1', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @param {number} k\n * @return {number}\n */\nfunction findKthLargest(nums, k) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def findKthLargest(self, nums: list[int], k: int) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int findKthLargest(int[] nums, int k) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int findKthLargest(vector<int>& nums, int k) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const nums = JSON.parse(lines[0]);
      const k = parseInt(lines[1]);
      const result = userFn(nums, k);
      return String(result);
    `,
    hints: [
      'Sort the array and return nums[n-k].',
      'Or use a min-heap of size k.',
      'Or use Quickselect for average O(n) time.',
    ],
  },

  // ─── R37. Median of Two Sorted Arrays ──────────────────
  {
    id: 52,
    title: 'Median of Two Sorted Arrays',
    slug: 'median-of-two-sorted-arrays',
    difficulty: 'Hard',
    topics: ['Arrays', 'Binary Search'],
    acceptance: 35,
    description: `Given two sorted arrays \`nums1\` and \`nums2\` of size \`m\` and \`n\` respectively, return **the median** of the two sorted arrays.

The overall run time complexity should be \`O(log(m+n))\`.`,
    constraints: [
      'nums1.length == m',
      'nums2.length == n',
      '0 <= m <= 1000',
      '0 <= n <= 1000',
      '1 <= m + n <= 2000',
      '-10⁶ <= nums1[i], nums2[i] <= 10⁶',
    ],
    examples: [
      { input: 'nums1 = [1,3], nums2 = [2]', output: '2.0', explanation: 'merged array = [1,2,3] and median is 2.' },
      { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.5', explanation: 'merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.' },
    ],
    testCases: [
      { id: 1, input: '[1,3]\n[2]', expected: '2', isHidden: false },
      { id: 2, input: '[1,2]\n[3,4]', expected: '2.5', isHidden: false },
      { id: 3, input: '[0,0]\n[0,0]', expected: '0', isHidden: false },
      { id: 4, input: '[]\n[1]', expected: '1', isHidden: true },
      { id: 5, input: '[2]\n[]', expected: '2', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums1\n * @param {number[]} nums2\n * @return {number}\n */\nfunction findMedianSortedArrays(nums1, nums2) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def findMedianSortedArrays(self, nums1: list[int], nums2: list[int]) -> float:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const nums1 = JSON.parse(lines[0]);
      const nums2 = JSON.parse(lines[1]);
      const result = userFn(nums1, nums2);
      return String(result);
    `,
    hints: [
      'Binary search on the shorter array to find the partition.',
      'Find a partition such that all left elements <= all right elements.',
      'The median is computed from the max of left and min of right.',
    ],
  },

  // ─── R38. Merge K Sorted Lists ─────────────────────────
  {
    id: 53,
    title: 'Merge K Sorted Lists',
    slug: 'merge-k-sorted-lists',
    difficulty: 'Hard',
    topics: ['Arrays', 'Sorting', 'Divide and Conquer'],
    acceptance: 46,
    description: `You are given an array of \`k\` sorted arrays. Merge all the arrays into one sorted array and return it.`,
    constraints: [
      'k == lists.length',
      '0 <= k <= 10⁴',
      '0 <= lists[i].length <= 500',
      '-10⁴ <= lists[i][j] <= 10⁴',
      'lists[i] is sorted in ascending order.',
      'The sum of lists[i].length will not exceed 10⁴.',
    ],
    examples: [
      { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' },
      { input: 'lists = []', output: '[]' },
      { input: 'lists = [[]]', output: '[]' },
    ],
    testCases: [
      { id: 1, input: '[[1,4,5],[1,3,4],[2,6]]', expected: '[1,1,2,3,4,4,5,6]', isHidden: false },
      { id: 2, input: '[]', expected: '[]', isHidden: false },
      { id: 3, input: '[[]]', expected: '[]', isHidden: false },
      { id: 4, input: '[[1],[2],[3]]', expected: '[1,2,3]', isHidden: true },
      { id: 5, input: '[[1,2,3],[4,5,6]]', expected: '[1,2,3,4,5,6]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[][]} lists\n * @return {number[]}\n */\nfunction mergeKLists(lists) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def mergeKLists(self, lists: list[list[int]]) -> list[int]:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int[] mergeKLists(int[][] lists) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> mergeKLists(vector<vector<int>>& lists) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lists = JSON.parse(input.trim());
      const result = userFn(lists);
      return JSON.stringify(result);
    `,
    hints: [
      'Merge lists pairwise using divide and conquer.',
      'Or use a min-heap to always pick the smallest element.',
      'Simple approach: flatten all arrays and sort.',
    ],
  },

  // ─── R39. N-Queens ─────────────────────────────────────
  {
    id: 54,
    title: 'N-Queens',
    slug: 'n-queens',
    difficulty: 'Hard',
    topics: ['Backtracking'],
    acceptance: 62,
    description: `The **n-queens** puzzle is the problem of placing \`n\` queens on an \`n x n\` chessboard such that no two queens attack each other.

Given an integer \`n\`, return the number of distinct solutions to the n-queens puzzle.`,
    constraints: ['1 <= n <= 9'],
    examples: [
      { input: 'n = 4', output: '2' },
      { input: 'n = 1', output: '1' },
    ],
    testCases: [
      { id: 1, input: '4', expected: '2', isHidden: false },
      { id: 2, input: '1', expected: '1', isHidden: false },
      { id: 3, input: '5', expected: '10', isHidden: false },
      { id: 4, input: '8', expected: '92', isHidden: true },
      { id: 5, input: '6', expected: '4', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number} n\n * @return {number}\n */\nfunction totalNQueens(n) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def totalNQueens(self, n: int) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int totalNQueens(int n) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int totalNQueens(int n) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const n = parseInt(input.trim());
      const result = userFn(n);
      return String(result);
    `,
    hints: [
      'Use backtracking: place queens row by row.',
      'Track columns, diagonals, and anti-diagonals that are under attack.',
      'For row r and column c: diagonal = r-c, anti-diagonal = r+c.',
    ],
  },

  // ─── R40. Minimum Window Substring ─────────────────────
  {
    id: 55,
    title: 'Minimum Window Substring',
    slug: 'minimum-window-substring',
    difficulty: 'Hard',
    topics: ['Strings', 'Sliding Window', 'Hash Map'],
    acceptance: 38,
    description: `Given two strings \`s\` and \`t\` of lengths \`m\` and \`n\` respectively, return the minimum window substring of \`s\` such that every character in \`t\` (including duplicates) is included in the window. If there is no such substring, return the empty string \`""\`.`,
    constraints: [
      'm == s.length',
      'n == t.length',
      '1 <= m, n <= 10⁵',
      's and t consist of uppercase and lowercase English letters.',
    ],
    examples: [
      { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"' },
      { input: 's = "a", t = "a"', output: '"a"' },
      { input: 's = "a", t = "aa"', output: '""' },
    ],
    testCases: [
      { id: 1, input: 'ADOBECODEBANC\nABC', expected: '"BANC"', isHidden: false },
      { id: 2, input: 'a\na', expected: '"a"', isHidden: false },
      { id: 3, input: 'a\naa', expected: '""', isHidden: false },
      { id: 4, input: 'ab\nb', expected: '"b"', isHidden: true },
      { id: 5, input: 'bba\nab', expected: '"ba"', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @param {string} t\n * @return {string}\n */\nfunction minWindow(s, t) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def minWindow(self, s: str, t: str) -> str:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public String minWindow(String s, String t) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    string minWindow(string s, string t) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const s = lines[0];
      const t = lines[1];
      const result = userFn(s, t);
      return JSON.stringify(result);
    `,
    hints: [
      'Use a sliding window with two pointers.',
      'Expand the right pointer to include all characters of t.',
      'Shrink the left pointer to find the minimum window.',
    ],
  },

  // ─── R41. Word Ladder ──────────────────────────────────
  {
    id: 56,
    title: 'Word Ladder',
    slug: 'word-ladder',
    difficulty: 'Hard',
    topics: ['Strings', 'BFS', 'Hash Map'],
    acceptance: 36,
    description: `A **transformation sequence** from word \`beginWord\` to word \`endWord\` using a dictionary \`wordList\` is a sequence where:
- The first word is \`beginWord\`.
- The last word is \`endWord\`.
- Every adjacent pair of words differs by a single letter.
- Every word in the sequence is in \`wordList\`.

Given two words, \`beginWord\` and \`endWord\`, and a dictionary \`wordList\`, return the **number of words** in the shortest transformation sequence from \`beginWord\` to \`endWord\`, or \`0\` if no such sequence exists.`,
    constraints: [
      '1 <= beginWord.length <= 10',
      'endWord.length == beginWord.length',
      '1 <= wordList.length <= 5000',
      'wordList[i].length == beginWord.length',
      'beginWord, endWord, and wordList[i] consist of lowercase English letters.',
      'beginWord != endWord',
    ],
    examples: [
      { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]', output: '5', explanation: 'hit → hot → dot → dog → cog' },
      { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log"]', output: '0', explanation: 'The endWord "cog" is not in wordList.' },
    ],
    testCases: [
      { id: 1, input: 'hit\ncog\n["hot","dot","dog","lot","log","cog"]', expected: '5', isHidden: false },
      { id: 2, input: 'hit\ncog\n["hot","dot","dog","lot","log"]', expected: '0', isHidden: false },
      { id: 3, input: 'a\nc\n["a","b","c"]', expected: '2', isHidden: false },
      { id: 4, input: 'hot\ndog\n["hot","dog"]', expected: '0', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} beginWord\n * @param {string} endWord\n * @param {string[]} wordList\n * @return {number}\n */\nfunction ladderLength(beginWord, endWord, wordList) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def ladderLength(self, beginWord: str, endWord: str, wordList: list[str]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int ladderLength(String beginWord, String endWord, List<String> wordList) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const beginWord = lines[0];
      const endWord = lines[1];
      const wordList = JSON.parse(lines[2]);
      const result = userFn(beginWord, endWord, wordList);
      return String(result);
    `,
    hints: [
      'Use BFS — shortest path in an unweighted graph.',
      'Each word is a node; edges connect words differing by one letter.',
      'Use a Set for the word list for O(1) lookup.',
    ],
  },

  // ─── R42. Largest Rectangle in Histogram ───────────────
  {
    id: 57,
    title: 'Largest Rectangle in Histogram',
    slug: 'largest-rectangle-in-histogram',
    difficulty: 'Hard',
    topics: ['Arrays', 'Stack'],
    acceptance: 42,
    description: `Given an array of integers \`heights\` representing the histogram's bar height where the width of each bar is \`1\`, return the area of the largest rectangle in the histogram.`,
    constraints: [
      '1 <= heights.length <= 10⁵',
      '0 <= heights[i] <= 10⁴',
    ],
    examples: [
      { input: 'heights = [2,1,5,6,2,3]', output: '10', explanation: 'The largest rectangle has an area of 10 units (bars at index 2 and 3).' },
      { input: 'heights = [2,4]', output: '4' },
    ],
    testCases: [
      { id: 1, input: '[2,1,5,6,2,3]', expected: '10', isHidden: false },
      { id: 2, input: '[2,4]', expected: '4', isHidden: false },
      { id: 3, input: '[1]', expected: '1', isHidden: false },
      { id: 4, input: '[1,1]', expected: '2', isHidden: true },
      { id: 5, input: '[5,4,3,2,1]', expected: '9', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} heights\n * @return {number}\n */\nfunction largestRectangleArea(heights) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def largestRectangleArea(self, heights: list[int]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int largestRectangleArea(int[] heights) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int largestRectangleArea(vector<int>& heights) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const heights = JSON.parse(input.trim());
      const result = userFn(heights);
      return String(result);
    `,
    hints: [
      'Use a monotonic stack to track indices of increasing heights.',
      'When you find a shorter bar, pop from the stack and calculate area.',
      'The width extends from the current stack top to the current index.',
    ],
  },

  // ─── R43. Edit Distance ────────────────────────────────
  {
    id: 58,
    title: 'Edit Distance',
    slug: 'edit-distance',
    difficulty: 'Hard',
    topics: ['Strings', 'DP'],
    acceptance: 53,
    description: `Given two strings \`word1\` and \`word2\`, return the minimum number of operations required to convert \`word1\` to \`word2\`.

You have the following three operations permitted on a word:
- Insert a character
- Delete a character
- Replace a character`,
    constraints: [
      '0 <= word1.length, word2.length <= 500',
      'word1 and word2 consist of lowercase English letters.',
    ],
    examples: [
      { input: 'word1 = "horse", word2 = "ros"', output: '3', explanation: 'horse → rorse (replace h with r) → rose (remove r) → ros (remove e)' },
      { input: 'word1 = "intention", word2 = "execution"', output: '5' },
    ],
    testCases: [
      { id: 1, input: 'horse\nros', expected: '3', isHidden: false },
      { id: 2, input: 'intention\nexecution', expected: '5', isHidden: false },
      { id: 3, input: '\n', expected: '0', isHidden: false },
      { id: 4, input: 'abc\nabc', expected: '0', isHidden: true },
      { id: 5, input: '\nabc', expected: '3', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} word1\n * @param {string} word2\n * @return {number}\n */\nfunction minDistance(word1, word2) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def minDistance(self, word1: str, word2: str) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int minDistance(String word1, String word2) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int minDistance(string word1, string word2) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const word1 = lines[0] || '';
      const word2 = lines[1] || '';
      const result = userFn(word1, word2);
      return String(result);
    `,
    hints: [
      'Use 2D DP: dp[i][j] = min ops to convert word1[0..i-1] to word2[0..j-1].',
      'If word1[i-1] == word2[j-1], dp[i][j] = dp[i-1][j-1].',
      'Otherwise, dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]).',
    ],
  },

  // ─── R44. Regular Expression Matching ──────────────────
  {
    id: 59,
    title: 'Regular Expression Matching',
    slug: 'regular-expression-matching',
    difficulty: 'Hard',
    topics: ['Strings', 'DP', 'Recursion'],
    acceptance: 28,
    description: `Given an input string \`s\` and a pattern \`p\`, implement regular expression matching with support for \`'.'\` and \`'*'\` where:

- \`'.'\` matches any single character.
- \`'*'\` matches zero or more of the preceding element.

The matching should cover the **entire** input string (not partial).`,
    constraints: [
      '1 <= s.length <= 20',
      '1 <= p.length <= 20',
      's contains only lowercase English letters.',
      'p contains only lowercase English letters, \'.\', and \'*\'.',
      'It is guaranteed for each appearance of \'*\', there will be a previous valid character to match.',
    ],
    examples: [
      { input: 's = "aa", p = "a"', output: 'false' },
      { input: 's = "aa", p = "a*"', output: 'true', explanation: '\'*\' means zero or more of the preceding element, \'a\'. Therefore, by repeating \'a\' once, it becomes "aa".' },
      { input: 's = "ab", p = ".*"', output: 'true', explanation: '".*" means zero or more (*) of any character (.).' },
    ],
    testCases: [
      { id: 1, input: 'aa\na', expected: 'false', isHidden: false },
      { id: 2, input: 'aa\na*', expected: 'true', isHidden: false },
      { id: 3, input: 'ab\n.*', expected: 'true', isHidden: false },
      { id: 4, input: 'aab\nc*a*b', expected: 'true', isHidden: true },
      { id: 5, input: 'mississippi\nmis*is*p*.', expected: 'false', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @param {string} p\n * @return {boolean}\n */\nfunction isMatch(s, p) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def isMatch(self, s: str, p: str) -> bool:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public boolean isMatch(String s, String p) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool isMatch(string s, string p) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const s = lines[0];
      const p = lines[1];
      const result = userFn(s, p);
      return String(result);
    `,
    hints: [
      'Use 2D DP: dp[i][j] = whether s[0..i-1] matches p[0..j-1].',
      'Handle \'*\' by considering zero matches or one+ matches.',
      'Handle \'.\' by matching any character.',
    ],
  },

  // ─── R45. Maximum Product Subarray ─────────────────────
  {
    id: 60,
    title: 'Maximum Product Subarray',
    slug: 'maximum-product-subarray',
    difficulty: 'Medium',
    topics: ['Arrays', 'DP'],
    acceptance: 34,
    description: `Given an integer array \`nums\`, find a subarray that has the largest product, and return the product.`,
    constraints: [
      '1 <= nums.length <= 2 * 10⁴',
      '-10 <= nums[i] <= 10',
      'The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.',
    ],
    examples: [
      { input: 'nums = [2,3,-2,4]', output: '6', explanation: '[2,3] has the largest product 6.' },
      { input: 'nums = [-2,0,-1]', output: '0', explanation: 'The result cannot be 2, because [-2,-1] is not a subarray.' },
    ],
    testCases: [
      { id: 1, input: '[2,3,-2,4]', expected: '6', isHidden: false },
      { id: 2, input: '[-2,0,-1]', expected: '0', isHidden: false },
      { id: 3, input: '[-2]', expected: '-2', isHidden: false },
      { id: 4, input: '[-2,3,-4]', expected: '24', isHidden: true },
      { id: 5, input: '[0,2]', expected: '2', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {number[]} nums\n * @return {number}\n */\nfunction maxProduct(nums) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def maxProduct(self, nums: list[int]) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int maxProduct(int[] nums) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int maxProduct(vector<int>& nums) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const nums = JSON.parse(input.trim());
      const result = userFn(nums);
      return String(result);
    `,
    hints: [
      'Track both max and min products at each position (negatives can flip).',
      'currentMax = max(nums[i], nums[i]*prevMax, nums[i]*prevMin)',
      'currentMin = min(nums[i], nums[i]*prevMax, nums[i]*prevMin)',
    ],
  },

  // ─── R46. Implement Trie (Prefix Tree) ─────────────────
  {
    id: 61,
    title: 'Implement Trie',
    slug: 'implement-trie',
    difficulty: 'Medium',
    topics: ['Design', 'Strings'],
    acceptance: 60,
    description: `Implement a trie with \`insert\`, \`search\`, and \`startsWith\` methods.

Given a list of operations and their arguments, return the results of each operation.

Operations: ["insert", "search", "startsWith"]
- \`insert(word)\`: Inserts the string \`word\` into the trie. Returns null.
- \`search(word)\`: Returns true if the string \`word\` is in the trie, false otherwise.
- \`startsWith(prefix)\`: Returns true if there is a previously inserted string that has the prefix \`prefix\`, false otherwise.`,
    constraints: [
      '1 <= word.length, prefix.length <= 2000',
      'word and prefix consist only of lowercase English letters.',
      'At most 3 * 10⁴ calls in total will be made to insert, search, and startsWith.',
    ],
    examples: [
      { input: 'ops = ["insert","search","search","startsWith","insert","search"], args = ["apple","apple","app","app","app","app"]', output: '[null,true,false,true,null,true]' },
    ],
    testCases: [
      { id: 1, input: '["insert","search","search","startsWith","insert","search"]\n["apple","apple","app","app","app","app"]', expected: '[null,true,false,true,null,true]', isHidden: false },
      { id: 2, input: '["insert","search","startsWith"]\n["hello","hello","hel"]', expected: '[null,true,true]', isHidden: false },
      { id: 3, input: '["insert","search","search"]\n["a","a","b"]', expected: '[null,true,false]', isHidden: false },
      { id: 4, input: '["insert","insert","search","startsWith"]\n["abc","abd","abe","ab"]', expected: '[null,null,false,true]', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string[]} ops - operations: "insert", "search", "startsWith"\n * @param {string[]} args - arguments for each operation\n * @return {(boolean|null)[]}\n */\nfunction trieOperations(ops, args) {\n    // Implement Trie and process operations\n    \n}`,
      python: `class Solution:\n    def trieOperations(self, ops: list[str], args: list[str]) -> list:\n        # Implement Trie and process operations\n        pass`,
      java: `class Solution {\n    public Object[] trieOperations(String[] ops, String[] args) {\n        // Implement Trie and process operations\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<string> trieOperations(vector<string>& ops, vector<string>& args) {\n        // Implement Trie and process operations\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const ops = JSON.parse(lines[0]);
      const args = JSON.parse(lines[1]);
      const result = userFn(ops, args);
      return JSON.stringify(result);
    `,
    hints: [
      'Each Trie node has a map of children and an isEnd flag.',
      'Insert: traverse/create nodes for each character.',
      'Search: traverse nodes; return true only if isEnd is true at the last character.',
    ],
  },

  // ─── R47. LRU Cache ────────────────────────────────────
  {
    id: 62,
    title: 'LRU Cache',
    slug: 'lru-cache',
    difficulty: 'Medium',
    topics: ['Design', 'Hash Map', 'Linked Lists'],
    acceptance: 40,
    description: `Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.

Given a capacity and a list of operations:
- \`put(key, value)\`: Update or insert the value. If the number of keys exceeds the capacity, evict the least recently used key.
- \`get(key)\`: Return the value of the key if it exists, otherwise return -1.

Return the results of all \`get\` operations.`,
    constraints: [
      '1 <= capacity <= 3000',
      '0 <= key <= 10⁴',
      '0 <= value <= 10⁵',
      'At most 2 * 10⁵ calls will be made to get and put.',
    ],
    examples: [
      { input: 'capacity = 2, ops = ["put","put","get","put","get","put","get","get","get"], args = [[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]', output: '[null,null,1,null,-1,null,-1,3,4]' },
    ],
    testCases: [
      { id: 1, input: '2\n["put","put","get","put","get","put","get","get","get"]\n[[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]', expected: '[null,null,1,null,-1,null,-1,3,4]', isHidden: false },
      { id: 2, input: '1\n["put","put","get","get"]\n[[1,1],[2,2],[1],[2]]', expected: '[null,null,-1,2]', isHidden: false },
      { id: 3, input: '2\n["put","get","put","get","get"]\n[[2,1],[2],[3,2],[2],[3]]', expected: '[null,1,null,1,2]', isHidden: false },
    ],
    starterCode: {
      javascript: `/**\n * @param {number} capacity\n * @param {string[]} ops - "put" or "get"\n * @param {number[][]} args - [key, value] for put, [key] for get\n * @return {(number|null)[]}\n */\nfunction lruCache(capacity, ops, args) {\n    // Implement LRU Cache and process operations\n    \n}`,
      python: `class Solution:\n    def lruCache(self, capacity: int, ops: list[str], args: list[list[int]]) -> list:\n        # Implement LRU Cache and process operations\n        pass`,
      java: `class Solution {\n    public Object[] lruCache(int capacity, String[] ops, int[][] args) {\n        // Implement LRU Cache and process operations\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> lruCache(int capacity, vector<string>& ops, vector<vector<int>>& args) {\n        // Implement LRU Cache and process operations\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const capacity = parseInt(lines[0]);
      const ops = JSON.parse(lines[1]);
      const args = JSON.parse(lines[2]);
      const result = userFn(capacity, ops, args);
      return JSON.stringify(result);
    `,
    hints: [
      'Use a hash map + doubly linked list for O(1) get and put.',
      'The linked list maintains access order.',
      'On get/put, move the node to the front (most recent).',
    ],
  },

  // ─── R48. Longest Palindromic Substring ────────────────
  {
    id: 63,
    title: 'Longest Palindromic Substring',
    slug: 'longest-palindromic-substring',
    difficulty: 'Medium',
    topics: ['Strings', 'DP'],
    acceptance: 33,
    description: `Given a string \`s\`, return the longest palindromic substring in \`s\`.`,
    constraints: [
      '1 <= s.length <= 1000',
      's consist of only digits and English letters.',
    ],
    examples: [
      { input: 's = "babad"', output: '"bab"', explanation: '"aba" is also a valid answer.' },
      { input: 's = "cbbd"', output: '"bb"' },
    ],
    testCases: [
      { id: 1, input: 'babad', expected: '"bab"', isHidden: false },
      { id: 2, input: 'cbbd', expected: '"bb"', isHidden: false },
      { id: 3, input: 'a', expected: '"a"', isHidden: false },
      { id: 4, input: 'ac', expected: '"a"', isHidden: true },
      { id: 5, input: 'racecar', expected: '"racecar"', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @return {string}\n */\nfunction longestPalindrome(s) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def longestPalindrome(self, s: str) -> str:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public String longestPalindrome(String s) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    string longestPalindrome(string s) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const s = input.trim();
      const result = userFn(s);
      return JSON.stringify(result);
    `,
    hints: [
      'Expand around center for each character (odd length) and each pair (even length).',
      'Track the longest palindrome found.',
      'Or use DP: dp[i][j] = true if s[i..j] is a palindrome.',
    ],
  },

  // ─── R49. Min Stack ────────────────────────────────────
  {
    id: 64,
    title: 'Min Stack',
    slug: 'min-stack',
    difficulty: 'Medium',
    topics: ['Stack', 'Design'],
    acceptance: 52,
    description: `Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.

Given a list of operations, return the results:
- \`push(val)\`: Pushes the element val onto the stack. Returns null.
- \`pop()\`: Removes the element on the top of the stack. Returns null.
- \`top()\`: Gets the top element of the stack.
- \`getMin()\`: Retrieves the minimum element in the stack.`,
    constraints: [
      '-2³¹ <= val <= 2³¹ - 1',
      'Methods pop, top and getMin will always be called on non-empty stacks.',
      'At most 3 * 10⁴ calls will be made to push, pop, top, and getMin.',
    ],
    examples: [
      { input: 'ops = ["push","push","push","getMin","pop","top","getMin"], args = [[-2],[0],[-3],[],[],[],[]]', output: '[null,null,null,-3,null,0,-2]' },
    ],
    testCases: [
      { id: 1, input: '["push","push","push","getMin","pop","top","getMin"]\n[[-2],[0],[-3],[],[],[],[]]', expected: '[null,null,null,-3,null,0,-2]', isHidden: false },
      { id: 2, input: '["push","push","getMin","pop","getMin"]\n[[1],[0],[],[],[]]', expected: '[null,null,0,null,1]', isHidden: false },
      { id: 3, input: '["push","getMin","top"]\n[[5],[],[]]', expected: '[null,5,5]', isHidden: false },
    ],
    starterCode: {
      javascript: `/**\n * @param {string[]} ops - operations\n * @param {number[][]} args - arguments for each operation\n * @return {(number|null)[]}\n */\nfunction minStackOps(ops, args) {\n    // Implement MinStack and process operations\n    \n}`,
      python: `class Solution:\n    def minStackOps(self, ops: list[str], args: list[list[int]]) -> list:\n        # Implement MinStack and process operations\n        pass`,
      java: `class Solution {\n    public Object[] minStackOps(String[] ops, int[][] args) {\n        // Implement MinStack and process operations\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    vector<int> minStackOps(vector<string>& ops, vector<vector<int>>& args) {\n        // Implement MinStack and process operations\n        \n    }\n};`,
    },
    jsValidator: `
      const lines = input.trim().split('\\n');
      const ops = JSON.parse(lines[0]);
      const args = JSON.parse(lines[1]);
      const result = userFn(ops, args);
      return JSON.stringify(result);
    `,
    hints: [
      'Use two stacks: one for values, one for minimums.',
      'The min stack tracks the minimum at each level.',
      'Or store pairs of (value, currentMin) in a single stack.',
    ],
  },

  // ─── R50. Longest Valid Parentheses ─────────────────────
  {
    id: 65,
    title: 'Longest Valid Parentheses',
    slug: 'longest-valid-parentheses',
    difficulty: 'Hard',
    topics: ['Strings', 'Stack', 'DP'],
    acceptance: 32,
    description: `Given a string containing just the characters \`'('\` and \`')'\`, return the length of the longest valid (well-formed) parentheses substring.`,
    constraints: ['0 <= s.length <= 3 * 10⁴', 's[i] is \'(\' or \')\'.'],
    examples: [
      { input: 's = "(()"', output: '2', explanation: 'The longest valid parentheses substring is "()".' },
      { input: 's = ")()())"', output: '4', explanation: 'The longest valid parentheses substring is "()()".' },
      { input: 's = ""', output: '0' },
    ],
    testCases: [
      { id: 1, input: '(()', expected: '2', isHidden: false },
      { id: 2, input: ')()())', expected: '4', isHidden: false },
      { id: 3, input: '', expected: '0', isHidden: false },
      { id: 4, input: '()(())', expected: '6', isHidden: true },
      { id: 5, input: '()()', expected: '4', isHidden: true },
    ],
    starterCode: {
      javascript: `/**\n * @param {string} s\n * @return {number}\n */\nfunction longestValidParentheses(s) {\n    // Write your solution here\n    \n}`,
      python: `class Solution:\n    def longestValidParentheses(self, s: str) -> int:\n        # Write your solution here\n        pass`,
      java: `class Solution {\n    public int longestValidParentheses(String s) {\n        // Write your solution here\n        \n    }\n}`,
      cpp: `class Solution {\npublic:\n    int longestValidParentheses(string s) {\n        // Write your solution here\n        \n    }\n};`,
    },
    jsValidator: `
      const s = input.trim();
      const result = userFn(s);
      return String(result);
    `,
    hints: [
      'Use a stack to track indices of unmatched parentheses.',
      'Push index of \'(\' onto the stack.',
      'For \')\', pop and calculate length = current index - stack top.',
    ],
  },
]

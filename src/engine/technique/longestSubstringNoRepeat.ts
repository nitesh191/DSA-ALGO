import { WindowStep, AlgoMeta } from '../types'

function generateSteps(input: string): WindowStep[] {
  const parsed = JSON.parse(input) as { string: string }
  const s = parsed.string
  const chars = s.split('')
  const steps: WindowStep[] = []
  let comparisons = 0

  steps.push({
    type: 'window', array: chars,
    windowStart: 0, windowEnd: -1, activeIndex: null,
    highlightIndices: [], pointerLabels: {},
    windowValue: 'len = 0', bestValue: 'max = 0',
    highlightLines: [1, 2],
    explanation: `Find the longest substring without repeating characters in "${s}"`,
    comparisons: 0,
  })

  const charSet = new Set<string>()
  let left = 0
  let maxLen = 0
  let bestStart = 0
  let bestEnd = -1

  for (let right = 0; right < chars.length; right++) {
    comparisons++

    // Shrink window while duplicate exists
    while (charSet.has(chars[right])) {
      comparisons++
      steps.push({
        type: 'window', array: chars,
        windowStart: left, windowEnd: right - 1, activeIndex: left,
        highlightIndices: [right],
        pointerLabels: { [left]: 'L', [right]: 'R' },
        windowValue: `len = ${right - left}`, bestValue: `max = ${maxLen}`,
        highlightLines: [5, 6],
        explanation: `'${chars[right]}' already in window. Remove '${chars[left]}' from left, shrink window.`,
        comparisons,
      })
      charSet.delete(chars[left])
      left++
    }

    charSet.add(chars[right])
    const currentLen = right - left + 1

    const isBetter = currentLen > maxLen
    if (isBetter) {
      maxLen = currentLen
      bestStart = left
      bestEnd = right
    }

    steps.push({
      type: 'window', array: chars,
      windowStart: left, windowEnd: right, activeIndex: right,
      highlightIndices: isBetter ? Array.from({ length: currentLen }, (_, j) => left + j) : [],
      pointerLabels: { [left]: 'L', [right]: 'R' },
      windowValue: `len = ${currentLen}`, bestValue: `max = ${maxLen}`,
      highlightLines: isBetter ? [7, 8] : [3, 4],
      explanation: isBetter
        ? `Add '${chars[right]}' → window "${chars.slice(left, right + 1).join('')}" len=${currentLen} ★ new max!`
        : `Add '${chars[right]}' → window "${chars.slice(left, right + 1).join('')}" len=${currentLen}`,
      comparisons,
    })
  }

  // Final step
  steps.push({
    type: 'window', array: chars,
    windowStart: bestStart, windowEnd: bestEnd, activeIndex: null,
    highlightIndices: Array.from({ length: maxLen }, (_, j) => bestStart + j),
    pointerLabels: bestEnd >= 0 ? { [bestStart]: 'L', [bestEnd]: 'R' } : {},
    windowValue: `len = ${maxLen}`, bestValue: `max = ${maxLen}`,
    highlightLines: [9],
    explanation: `Done! Longest substring without repeating chars: "${chars.slice(bestStart, bestEnd + 1).join('')}" (length ${maxLen})`,
    comparisons,
  })

  return steps
}

export const longestSubstringMeta: AlgoMeta = {
  id: 'longest-substring-no-repeat', name: 'Longest Substring Without Repeating', category: 'technique', difficulty: 'medium',
  description: 'Find the length of the longest substring without repeating characters using a variable-size sliding window.',
  complexity: { time: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' }, space: 'O(min(n, m))' },
  defaultInput: '{"string": "abcabcbb"}',
  code: {
    python: `def length_of_longest_substring(s):
    char_set = set()
    left = 0
    max_len = 0
    for right in range(len(s)):
        while s[right] in char_set:
            char_set.discard(s[left])
            left += 1
        char_set.add(s[right])
        max_len = max(max_len, right - left + 1)
    return max_len`,
    javascript: `function lengthOfLongestSubstring(s) {
  const charSet = new Set();
  let left = 0, maxLen = 0;
  for (let right = 0; right < s.length; right++) {
    while (charSet.has(s[right])) {
      charSet.delete(s[left]);
      left++;
    }
    charSet.add(s[right]);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}`,
    java: `int lengthOfLongestSubstring(String s) {
    Set<Character> set = new HashSet<>();
    int left = 0, maxLen = 0;
    for (int right = 0; right < s.length(); right++) {
        while (set.contains(s.charAt(right))) {
            set.remove(s.charAt(left));
            left++;
        }
        set.add(s.charAt(right));
        maxLen = Math.max(maxLen, right - left + 1);
    }
    return maxLen;
}`,
    cpp: `int lengthOfLongestSubstring(string s) {
    unordered_set<char> charSet;
    int left = 0, maxLen = 0;
    for (int right = 0; right < s.size(); right++) {
        while (charSet.count(s[right])) {
            charSet.erase(s[left]);
            left++;
        }
        charSet.insert(s[right]);
        maxLen = max(maxLen, right - left + 1);
    }
    return maxLen;
}`,
  },
  generate: generateSteps,
}

import { WindowStep, AlgoMeta } from '../types'

function generateSteps(input: string): WindowStep[] {
  const parsed = JSON.parse(input) as { s: string; t: string }
  const s = parsed.s
  const t = parsed.t
  const sChars = s.split('')
  const steps: WindowStep[] = []
  let comparisons = 0

  steps.push({
    type: 'window', array: sChars,
    windowStart: -1, windowEnd: -1, activeIndex: null,
    highlightIndices: [], pointerLabels: {},
    windowValue: 'window = ""', bestValue: `need: "${t}"`,
    highlightLines: [1, 2],
    explanation: `Find the minimum window in "${s}" containing all characters of "${t}"`,
    comparisons: 0,
  })

  // Build target frequency map
  const tFreq: Record<string, number> = {}
  for (const c of t) tFreq[c] = (tFreq[c] || 0) + 1
  const required = Object.keys(tFreq).length

  const windowFreq: Record<string, number> = {}
  let formed = 0
  let left = 0
  let minLen = Infinity
  let bestStart = 0
  let bestEnd = -1

  for (let right = 0; right < sChars.length; right++) {
    const c = sChars[right]
    windowFreq[c] = (windowFreq[c] || 0) + 1
    comparisons++

    if (tFreq[c] && windowFreq[c] === tFreq[c]) formed++

    steps.push({
      type: 'window', array: sChars,
      windowStart: left, windowEnd: right, activeIndex: right,
      highlightIndices: [],
      pointerLabels: { [left]: 'L', [right]: 'R' },
      windowValue: `"${sChars.slice(left, right + 1).join('')}"`,
      bestValue: minLen === Infinity ? 'none yet' : `"${s.slice(bestStart, bestEnd + 1)}"`,
      highlightLines: [3, 4, 5],
      explanation: `Expand: add '${c}'. Formed ${formed}/${required} required chars.`,
      comparisons,
    })

    // Shrink from left while valid
    while (formed === required) {
      const windowLen = right - left + 1
      comparisons++

      if (windowLen < minLen) {
        minLen = windowLen
        bestStart = left
        bestEnd = right

        steps.push({
          type: 'window', array: sChars,
          windowStart: left, windowEnd: right, activeIndex: null,
          highlightIndices: Array.from({ length: windowLen }, (_, j) => left + j),
          pointerLabels: { [left]: 'L', [right]: 'R' },
          windowValue: `"${sChars.slice(left, right + 1).join('')}"`,
          bestValue: `"${s.slice(bestStart, bestEnd + 1)}" (${minLen})`,
          highlightLines: [6, 7],
          explanation: `★ New minimum window: "${sChars.slice(left, right + 1).join('')}" (length ${windowLen})`,
          comparisons,
        })
      }

      const leftChar = sChars[left]
      windowFreq[leftChar]--
      if (tFreq[leftChar] && windowFreq[leftChar] < tFreq[leftChar]) formed--

      steps.push({
        type: 'window', array: sChars,
        windowStart: left + 1, windowEnd: right, activeIndex: left,
        highlightIndices: [],
        pointerLabels: { [left]: '×', [left + 1]: 'L', [right]: 'R' },
        windowValue: `"${sChars.slice(left + 1, right + 1).join('')}"`,
        bestValue: minLen === Infinity ? 'none yet' : `"${s.slice(bestStart, bestEnd + 1)}" (${minLen})`,
        highlightLines: [8, 9, 10],
        explanation: `Shrink: remove '${leftChar}' from left. Formed ${formed}/${required}.`,
        comparisons,
      })

      left++
    }
  }

  // Final step
  if (bestEnd >= 0) {
    steps.push({
      type: 'window', array: sChars,
      windowStart: bestStart, windowEnd: bestEnd, activeIndex: null,
      highlightIndices: Array.from({ length: minLen }, (_, j) => bestStart + j),
      pointerLabels: { [bestStart]: 'L', [bestEnd]: 'R' },
      windowValue: `"${s.slice(bestStart, bestEnd + 1)}"`,
      bestValue: `"${s.slice(bestStart, bestEnd + 1)}" (${minLen})`,
      highlightLines: [11],
      explanation: `Done! Minimum window substring: "${s.slice(bestStart, bestEnd + 1)}" (length ${minLen})`,
      comparisons,
    })
  } else {
    steps.push({
      type: 'window', array: sChars,
      windowStart: -1, windowEnd: -1, activeIndex: null,
      highlightIndices: [], pointerLabels: {},
      windowValue: 'none', bestValue: 'none',
      highlightLines: [11],
      explanation: `No valid window found. "${t}" cannot be formed from "${s}".`,
      comparisons,
    })
  }

  return steps
}

export const minWindowSubstringMeta: AlgoMeta = {
  id: 'min-window-substring', name: 'Minimum Window Substring', category: 'technique', difficulty: 'hard',
  description: 'Find the smallest substring of s that contains all characters of t using a variable-size sliding window with frequency maps.',
  complexity: { time: { best: 'O(n)', average: 'O(n + m)', worst: 'O(n + m)' }, space: 'O(n + m)' },
  defaultInput: '{"s": "ADOBECODEBANC", "t": "ABC"}',
  code: {
    python: `def min_window(s, t):
    from collections import Counter
    t_freq = Counter(t)
    required = len(t_freq)
    left, formed = 0, 0
    w_freq = {}
    best = (float('inf'), 0, 0)
    for right in range(len(s)):
        c = s[right]
        w_freq[c] = w_freq.get(c, 0) + 1
        if c in t_freq and w_freq[c] == t_freq[c]:
            formed += 1
        while formed == required:
            if right - left + 1 < best[0]:
                best = (right-left+1, left, right)
            w_freq[s[left]] -= 1
            if s[left] in t_freq and w_freq[s[left]] < t_freq[s[left]]:
                formed -= 1
            left += 1
    return "" if best[0] == float('inf') else s[best[1]:best[2]+1]`,
    javascript: `function minWindow(s, t) {
  const tFreq = {};
  for (const c of t) tFreq[c] = (tFreq[c] || 0) + 1;
  const required = Object.keys(tFreq).length;
  let left = 0, formed = 0;
  const wFreq = {};
  let bestLen = Infinity, bestL = 0, bestR = 0;
  for (let right = 0; right < s.length; right++) {
    wFreq[s[right]] = (wFreq[s[right]] || 0) + 1;
    if (tFreq[s[right]] && wFreq[s[right]] === tFreq[s[right]])
      formed++;
    while (formed === required) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestL = left; bestR = right;
      }
      wFreq[s[left]]--;
      if (tFreq[s[left]] && wFreq[s[left]] < tFreq[s[left]])
        formed--;
      left++;
    }
  }
  return bestLen === Infinity ? "" : s.slice(bestL, bestR + 1);
}`,
    java: `String minWindow(String s, String t) {
    Map<Character,Integer> tF = new HashMap<>(), wF = new HashMap<>();
    for (char c : t.toCharArray()) tF.merge(c, 1, Integer::sum);
    int req = tF.size(), formed = 0, left = 0;
    int[] best = {Integer.MAX_VALUE, 0, 0};
    for (int r = 0; r < s.length(); r++) {
        wF.merge(s.charAt(r), 1, Integer::sum);
        if (tF.containsKey(s.charAt(r)) &&
            wF.get(s.charAt(r)).equals(tF.get(s.charAt(r))))
            formed++;
        while (formed == req) {
            if (r - left + 1 < best[0])
                best = new int[]{r-left+1, left, r};
            wF.merge(s.charAt(left), -1, Integer::sum);
            if (tF.containsKey(s.charAt(left)) &&
                wF.get(s.charAt(left)) < tF.get(s.charAt(left)))
                formed--;
            left++;
        }
    }
    return best[0] == Integer.MAX_VALUE ? "" :
        s.substring(best[1], best[2]+1);
}`,
    cpp: `string minWindow(string s, string t) {
    unordered_map<char,int> tF, wF;
    for (char c : t) tF[c]++;
    int req = tF.size(), formed = 0, left = 0;
    int bestLen = INT_MAX, bestL = 0;
    for (int r = 0; r < s.size(); r++) {
        wF[s[r]]++;
        if (tF.count(s[r]) && wF[s[r]] == tF[s[r]])
            formed++;
        while (formed == req) {
            if (r - left + 1 < bestLen) {
                bestLen = r - left + 1;
                bestL = left;
            }
            wF[s[left]]--;
            if (tF.count(s[left]) && wF[s[left]] < tF[s[left]])
                formed--;
            left++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}`,
  },
  generate: generateSteps,
}

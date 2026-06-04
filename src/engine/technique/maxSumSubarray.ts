import { WindowStep, AlgoMeta } from '../types'

function generateSteps(input: string): WindowStep[] {
  const parsed = JSON.parse(input) as { array: number[]; k: number }
  const arr = parsed.array
  const k = parsed.k
  const steps: WindowStep[] = []
  let comparisons = 0

  // Initial step
  steps.push({
    type: 'window', array: [...arr],
    windowStart: -1, windowEnd: -1, activeIndex: null,
    highlightIndices: [], pointerLabels: {},
    windowValue: 'sum = 0', bestValue: 'max = -∞',
    highlightLines: [1, 2], explanation: `Find the maximum sum subarray of size k=${k} in [${arr.join(', ')}]`,
    comparisons: 0,
  })

  // Build the first window
  let windowSum = 0
  for (let i = 0; i < k; i++) {
    windowSum += arr[i]
    comparisons++
    steps.push({
      type: 'window', array: [...arr],
      windowStart: 0, windowEnd: i, activeIndex: i,
      highlightIndices: [], pointerLabels: { 0: 'L', [i]: 'R' },
      windowValue: `sum = ${windowSum}`, bestValue: 'max = -∞',
      highlightLines: [3, 4], explanation: `Building initial window: adding arr[${i}] = ${arr[i]}, sum = ${windowSum}`,
      comparisons,
    })
  }

  let maxSum = windowSum
  let bestStart = 0
  let bestEnd = k - 1

  steps.push({
    type: 'window', array: [...arr],
    windowStart: 0, windowEnd: k - 1, activeIndex: null,
    highlightIndices: Array.from({ length: k }, (_, i) => i),
    pointerLabels: { 0: 'L', [k - 1]: 'R' },
    windowValue: `sum = ${windowSum}`, bestValue: `max = ${maxSum}`,
    highlightLines: [5], explanation: `Initial window complete. sum = ${windowSum}, this is our first max.`,
    comparisons,
  })

  // Slide the window
  for (let i = k; i < arr.length; i++) {
    const left = i - k
    windowSum = windowSum - arr[left] + arr[i]
    comparisons++

    const isBetter = windowSum > maxSum

    steps.push({
      type: 'window', array: [...arr],
      windowStart: left + 1, windowEnd: i, activeIndex: i,
      highlightIndices: [], pointerLabels: { [left + 1]: 'L', [i]: 'R' },
      windowValue: `sum = ${windowSum}`, bestValue: `max = ${maxSum}`,
      highlightLines: [6, 7, 8],
      explanation: `Slide window: remove arr[${left}]=${arr[left]}, add arr[${i}]=${arr[i]} → sum = ${windowSum}${isBetter ? ' ★ new max!' : ''}`,
      comparisons,
    })

    if (isBetter) {
      maxSum = windowSum
      bestStart = left + 1
      bestEnd = i

      steps.push({
        type: 'window', array: [...arr],
        windowStart: left + 1, windowEnd: i, activeIndex: null,
        highlightIndices: Array.from({ length: k }, (_, j) => left + 1 + j),
        pointerLabels: { [left + 1]: 'L', [i]: 'R' },
        windowValue: `sum = ${windowSum}`, bestValue: `max = ${maxSum}`,
        highlightLines: [9, 10],
        explanation: `New maximum found! max = ${maxSum} at indices [${left + 1}..${i}]`,
        comparisons,
      })
    }
  }

  // Final step
  steps.push({
    type: 'window', array: [...arr],
    windowStart: bestStart, windowEnd: bestEnd, activeIndex: null,
    highlightIndices: Array.from({ length: k }, (_, j) => bestStart + j),
    pointerLabels: { [bestStart]: 'L', [bestEnd]: 'R' },
    windowValue: `sum = ${maxSum}`, bestValue: `max = ${maxSum}`,
    highlightLines: [11],
    explanation: `Done! Maximum sum subarray of size ${k} is [${arr.slice(bestStart, bestEnd + 1).join(', ')}] with sum = ${maxSum}`,
    comparisons,
  })

  return steps
}

export const maxSumSubarrayMeta: AlgoMeta = {
  id: 'max-sum-subarray', name: 'Max Sum Subarray (Fixed Window)', category: 'technique', difficulty: 'easy',
  description: 'Find the contiguous subarray of fixed size k that has the maximum sum using a sliding window approach.',
  complexity: { time: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' }, space: 'O(1)' },
  defaultInput: '{"array": [2, 1, 5, 1, 3, 2], "k": 3}',
  code: {
    python: `def max_sum_subarray(arr, k):
    n = len(arr)
    window_sum = sum(arr[:k])
    max_sum = window_sum
    for i in range(k, n):
        window_sum += arr[i] - arr[i - k]
        if window_sum > max_sum:
            max_sum = window_sum
    return max_sum`,
    javascript: `function maxSumSubarray(arr, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += arr[i];
  }
  let maxSum = windowSum;
  for (let i = k; i < arr.length; i++) {
    windowSum += arr[i] - arr[i - k];
    if (windowSum > maxSum) {
      maxSum = windowSum;
    }
  }
  return maxSum;
}`,
    java: `int maxSumSubarray(int[] arr, int k) {
    int windowSum = 0;
    for (int i = 0; i < k; i++)
        windowSum += arr[i];
    int maxSum = windowSum;
    for (int i = k; i < arr.length; i++) {
        windowSum += arr[i] - arr[i - k];
        if (windowSum > maxSum)
            maxSum = windowSum;
    }
    return maxSum;
}`,
    cpp: `int maxSumSubarray(int arr[], int n, int k) {
    int windowSum = 0;
    for (int i = 0; i < k; i++)
        windowSum += arr[i];
    int maxSum = windowSum;
    for (int i = k; i < n; i++) {
        windowSum += arr[i] - arr[i - k];
        if (windowSum > maxSum)
            maxSum = windowSum;
    }
    return maxSum;
}`,
  },
  generate: generateSteps,
}

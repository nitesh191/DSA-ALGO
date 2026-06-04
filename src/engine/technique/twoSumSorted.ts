import { WindowStep, AlgoMeta } from '../types'

function generateSteps(input: string): WindowStep[] {
  const parsed = JSON.parse(input) as { array: number[]; target: number }
  const arr = parsed.array
  const target = parsed.target
  const steps: WindowStep[] = []
  let comparisons = 0

  steps.push({
    type: 'window', array: [...arr],
    windowStart: 0, windowEnd: arr.length - 1, activeIndex: null,
    highlightIndices: [], pointerLabels: { 0: 'L', [arr.length - 1]: 'R' },
    windowValue: `target = ${target}`, bestValue: 'searching...',
    highlightLines: [1, 2],
    explanation: `Two Sum on sorted array [${arr.join(', ')}], target = ${target}`,
    comparisons: 0,
  })

  let left = 0
  let right = arr.length - 1

  while (left < right) {
    const sum = arr[left] + arr[right]
    comparisons++

    if (sum === target) {
      steps.push({
        type: 'window', array: [...arr],
        windowStart: left, windowEnd: right, activeIndex: null,
        highlightIndices: [left, right],
        pointerLabels: { [left]: 'L', [right]: 'R' },
        windowValue: `${arr[left]} + ${arr[right]} = ${sum}`, bestValue: `Found!`,
        highlightLines: [4, 5],
        explanation: `★ Found! arr[${left}]=${arr[left]} + arr[${right}]=${arr[right]} = ${target}`,
        comparisons,
      })
      return steps
    } else if (sum < target) {
      steps.push({
        type: 'window', array: [...arr],
        windowStart: left, windowEnd: right, activeIndex: left,
        highlightIndices: [],
        pointerLabels: { [left]: 'L', [right]: 'R' },
        windowValue: `${arr[left]} + ${arr[right]} = ${sum}`, bestValue: `${sum} < ${target}`,
        highlightLines: [6, 7],
        explanation: `sum = ${arr[left]} + ${arr[right]} = ${sum} < ${target} → move left pointer right`,
        comparisons,
      })
      left++
    } else {
      steps.push({
        type: 'window', array: [...arr],
        windowStart: left, windowEnd: right, activeIndex: right,
        highlightIndices: [],
        pointerLabels: { [left]: 'L', [right]: 'R' },
        windowValue: `${arr[left]} + ${arr[right]} = ${sum}`, bestValue: `${sum} > ${target}`,
        highlightLines: [8, 9],
        explanation: `sum = ${arr[left]} + ${arr[right]} = ${sum} > ${target} → move right pointer left`,
        comparisons,
      })
      right--
    }
  }

  steps.push({
    type: 'window', array: [...arr],
    windowStart: left, windowEnd: right, activeIndex: null,
    highlightIndices: [], pointerLabels: {},
    windowValue: 'no pair found', bestValue: 'not found',
    highlightLines: [10],
    explanation: `No two numbers sum to ${target}.`,
    comparisons,
  })

  return steps
}

export const twoSumSortedMeta: AlgoMeta = {
  id: 'two-sum-sorted', name: 'Two Sum (Sorted Array)', category: 'technique', difficulty: 'easy',
  description: 'Find two numbers in a sorted array that add up to a target using two converging pointers from both ends.',
  complexity: { time: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' }, space: 'O(1)' },
  defaultInput: '{"array": [2, 7, 11, 15], "target": 9}',
  code: {
    python: `def two_sum(arr, target):
    left, right = 0, len(arr) - 1
    while left < right:
        s = arr[left] + arr[right]
        if s == target:
            return [left, right]
        elif s < target:
            left += 1
        else:
            right -= 1
    return [-1, -1]`,
    javascript: `function twoSum(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left < right) {
    const sum = arr[left] + arr[right];
    if (sum === target) {
      return [left, right];
    } else if (sum < target) {
      left++;
    } else {
      right--;
    }
  }
  return [-1, -1];
}`,
    java: `int[] twoSum(int[] arr, int target) {
    int left = 0, right = arr.length - 1;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target)
            return new int[]{left, right};
        else if (sum < target)
            left++;
        else
            right--;
    }
    return new int[]{-1, -1};
}`,
    cpp: `pair<int,int> twoSum(int arr[], int n, int target) {
    int left = 0, right = n - 1;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target)
            return {left, right};
        else if (sum < target)
            left++;
        else
            right--;
    }
    return {-1, -1};
}`,
  },
  generate: generateSteps,
}

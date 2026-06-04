import { WindowStep, AlgoMeta } from '../types'

function generateSteps(input: string): WindowStep[] {
  const parsed = JSON.parse(input) as { array: number[] }
  const arr = parsed.array
  const steps: WindowStep[] = []
  let comparisons = 0

  steps.push({
    type: 'window', array: [...arr],
    windowStart: 0, windowEnd: arr.length - 1, activeIndex: null,
    highlightIndices: [], pointerLabels: { 0: 'L', [arr.length - 1]: 'R' },
    windowValue: 'area = 0', bestValue: 'max = 0',
    highlightLines: [1, 2],
    explanation: `Container With Most Water: heights [${arr.join(', ')}]. Find max area between two lines.`,
    comparisons: 0,
  })

  let left = 0
  let right = arr.length - 1
  let maxArea = 0
  let bestLeft = 0
  let bestRight = 0

  while (left < right) {
    const width = right - left
    const height = Math.min(arr[left], arr[right])
    const area = width * height
    comparisons++

    const isBetter = area > maxArea
    if (isBetter) {
      maxArea = area
      bestLeft = left
      bestRight = right
    }

    steps.push({
      type: 'window', array: [...arr],
      windowStart: left, windowEnd: right, activeIndex: null,
      highlightIndices: isBetter ? [left, right] : [],
      pointerLabels: { [left]: 'L', [right]: 'R' },
      windowValue: `area = ${width} × ${height} = ${area}`,
      bestValue: `max = ${maxArea}`,
      highlightLines: [3, 4, 5],
      explanation: isBetter
        ? `★ New max! width=${width} × min(${arr[left]},${arr[right]})=${height} = ${area}`
        : `area = ${width} × min(${arr[left]},${arr[right]})=${height} = ${area}`,
      comparisons,
    })

    // Move the shorter side
    if (arr[left] <= arr[right]) {
      steps.push({
        type: 'window', array: [...arr],
        windowStart: left, windowEnd: right, activeIndex: left,
        highlightIndices: [],
        pointerLabels: { [left]: 'L', [right]: 'R' },
        windowValue: `area = ${area}`, bestValue: `max = ${maxArea}`,
        highlightLines: [6, 7],
        explanation: `arr[${left}]=${arr[left]} ≤ arr[${right}]=${arr[right]} → move left pointer right`,
        comparisons,
      })
      left++
    } else {
      steps.push({
        type: 'window', array: [...arr],
        windowStart: left, windowEnd: right, activeIndex: right,
        highlightIndices: [],
        pointerLabels: { [left]: 'L', [right]: 'R' },
        windowValue: `area = ${area}`, bestValue: `max = ${maxArea}`,
        highlightLines: [8, 9],
        explanation: `arr[${left}]=${arr[left]} > arr[${right}]=${arr[right]} → move right pointer left`,
        comparisons,
      })
      right--
    }
  }

  // Final step
  steps.push({
    type: 'window', array: [...arr],
    windowStart: bestLeft, windowEnd: bestRight, activeIndex: null,
    highlightIndices: [bestLeft, bestRight],
    pointerLabels: { [bestLeft]: 'L', [bestRight]: 'R' },
    windowValue: `area = ${maxArea}`, bestValue: `max = ${maxArea}`,
    highlightLines: [10],
    explanation: `Done! Maximum area = ${maxArea} between indices ${bestLeft} and ${bestRight} (heights ${arr[bestLeft]} and ${arr[bestRight]})`,
    comparisons,
  })

  return steps
}

export const containerWithMostWaterMeta: AlgoMeta = {
  id: 'container-with-most-water', name: 'Container With Most Water', category: 'technique', difficulty: 'medium',
  description: 'Find two vertical lines that together with the x-axis form a container holding the most water, using two converging pointers.',
  complexity: { time: { best: 'O(n)', average: 'O(n)', worst: 'O(n)' }, space: 'O(1)' },
  defaultInput: '{"array": [1, 8, 6, 2, 5, 4, 8, 3, 7]}',
  code: {
    python: `def max_area(height):
    left, right = 0, len(height) - 1
    max_area = 0
    while left < right:
        w = right - left
        h = min(height[left], height[right])
        max_area = max(max_area, w * h)
        if height[left] <= height[right]:
            left += 1
        else:
            right -= 1
    return max_area`,
    javascript: `function maxArea(height) {
  let left = 0, right = height.length - 1;
  let maxArea = 0;
  while (left < right) {
    const w = right - left;
    const h = Math.min(height[left], height[right]);
    maxArea = Math.max(maxArea, w * h);
    if (height[left] <= height[right]) {
      left++;
    } else {
      right--;
    }
  }
  return maxArea;
}`,
    java: `int maxArea(int[] height) {
    int left = 0, right = height.length - 1;
    int maxArea = 0;
    while (left < right) {
        int w = right - left;
        int h = Math.min(height[left], height[right]);
        maxArea = Math.max(maxArea, w * h);
        if (height[left] <= height[right])
            left++;
        else
            right--;
    }
    return maxArea;
}`,
    cpp: `int maxArea(vector<int>& height) {
    int left = 0, right = height.size() - 1;
    int maxArea = 0;
    while (left < right) {
        int w = right - left;
        int h = min(height[left], height[right]);
        maxArea = max(maxArea, w * h);
        if (height[left] <= height[right])
            left++;
        else
            right--;
    }
    return maxArea;
}`,
  },
  generate: generateSteps,
}

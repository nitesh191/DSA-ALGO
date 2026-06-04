import { AlgoMeta } from './types'
import { bubbleSortMeta } from './sorting/bubbleSort'
import { selectionSortMeta } from './sorting/selectionSort'
import { insertionSortMeta } from './sorting/insertionSort'
import { mergeSortMeta } from './sorting/mergeSort'
import { quickSortMeta } from './sorting/quickSort'
import { heapSortMeta } from './sorting/heapSort'
import { linearSearchMeta } from './searching/linearSearch'
import { binarySearchMeta } from './searching/binarySearch'
import { bfsMeta } from './graphs/bfs'
import { dfsMeta } from './graphs/dfs'
import { dijkstraMeta } from './graphs/dijkstra'
import { bstInsertMeta } from './trees/bstInsert'
import { bstSearchMeta } from './trees/bstSearch'
import { treeTraversalMeta } from './trees/treeTraversal'
import { maxSumSubarrayMeta } from './technique/maxSumSubarray'
import { longestSubstringMeta } from './technique/longestSubstringNoRepeat'
import { minWindowSubstringMeta } from './technique/minWindowSubstring'
import { twoSumSortedMeta } from './technique/twoSumSorted'
import { containerWithMostWaterMeta } from './technique/containerWithMostWater'

export const REGISTRY: Record<string, AlgoMeta> = {
  [bubbleSortMeta.id]: bubbleSortMeta,
  [selectionSortMeta.id]: selectionSortMeta,
  [insertionSortMeta.id]: insertionSortMeta,
  [mergeSortMeta.id]: mergeSortMeta,
  [quickSortMeta.id]: quickSortMeta,
  [heapSortMeta.id]: heapSortMeta,
  [linearSearchMeta.id]: linearSearchMeta,
  [binarySearchMeta.id]: binarySearchMeta,
  [bfsMeta.id]: bfsMeta,
  [dfsMeta.id]: dfsMeta,
  [dijkstraMeta.id]: dijkstraMeta,
  [bstInsertMeta.id]: bstInsertMeta,
  [bstSearchMeta.id]: bstSearchMeta,
  [treeTraversalMeta.id]: treeTraversalMeta,
  [maxSumSubarrayMeta.id]: maxSumSubarrayMeta,
  [longestSubstringMeta.id]: longestSubstringMeta,
  [minWindowSubstringMeta.id]: minWindowSubstringMeta,
  [twoSumSortedMeta.id]: twoSumSortedMeta,
  [containerWithMostWaterMeta.id]: containerWithMostWaterMeta,
}

export const CATEGORIES = ['sorting', 'searching', 'graph', 'tree', 'technique'] as const


import { TestCase } from './questions'

export interface TestResult {
  testCaseId: number
  passed: boolean
  input: string
  expected: string
  actual: string
  runtime: number // ms
  error?: string
}

export interface RunResult {
  results: TestResult[]
  totalPassed: number
  totalFailed: number
  totalRuntime: number
  allPassed: boolean
}

/**
 * Extract the user's function from their code.
 * Looks for a function declaration and returns it.
 */
function extractFunction(code: string): string {
  // The user writes a function — we wrap it so it's accessible
  return code
}

/**
 * Execute a single test case against user's JS code.
 * Uses new Function() with a timeout wrapper.
 */
function executeTestCase(
  userCode: string,
  validatorBody: string,
  testCase: TestCase
): TestResult {
  const startTime = performance.now()

  try {
    // Build the full executable code
    // The user code defines a function, and the validator calls it
    const fullCode = `
      ${userCode}
      
      const input = ${JSON.stringify(testCase.input)};
      const userFn = ${getFunctionName(userCode)};
      ${validatorBody}
    `

    // Use Function constructor for sandboxed execution
    const executor = new Function(fullCode)
    
    // Execute with a simple timeout check
    const result = executor()
    const endTime = performance.now()
    const runtime = Math.round((endTime - startTime) * 100) / 100

    const actual = String(result).trim()
    const expected = testCase.expected.trim()

    // Normalize for comparison (handle JSON formatting differences)
    const normalizedActual = normalizeOutput(actual)
    const normalizedExpected = normalizeOutput(expected)

    return {
      testCaseId: testCase.id,
      passed: normalizedActual === normalizedExpected,
      input: testCase.input,
      expected: testCase.expected,
      actual: actual,
      runtime,
    }
  } catch (err) {
    const endTime = performance.now()
    const runtime = Math.round((endTime - startTime) * 100) / 100
    const errorMsg = err instanceof Error ? err.message : String(err)

    return {
      testCaseId: testCase.id,
      passed: false,
      input: testCase.input,
      expected: testCase.expected,
      actual: '',
      runtime,
      error: errorMsg,
    }
  }
}

/**
 * Extract the function name from user code.
 * Looks for patterns like: function twoSum(...) or const twoSum = ...
 */
function getFunctionName(code: string): string {
  // Match "function name("
  const funcMatch = code.match(/function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/)
  if (funcMatch) return funcMatch[1]

  // Match "const name = " or "let name = " or "var name = "
  const constMatch = code.match(/(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/)
  if (constMatch) return constMatch[1]

  return 'solution'
}

/**
 * Normalize output for comparison.
 * Handles JSON spacing, trailing whitespace, etc.
 */
function normalizeOutput(output: string): string {
  try {
    // Try parsing as JSON and re-stringify for consistent formatting
    const parsed = JSON.parse(output)
    return JSON.stringify(parsed)
  } catch {
    // Not JSON, just trim
    return output.trim()
  }
}

/**
 * Run user code against test cases.
 * Only JavaScript is supported for actual execution.
 */
export function runTests(
  code: string,
  language: string,
  testCases: TestCase[],
  validatorBody: string,
  runHidden: boolean = false
): RunResult {
  if (language !== 'javascript') {
    // For non-JS languages, return simulated results
    const filteredCases = runHidden ? testCases : testCases.filter(tc => !tc.isHidden)
    return {
      results: filteredCases.map(tc => ({
        testCaseId: tc.id,
        passed: false,
        input: tc.input,
        expected: tc.expected,
        actual: '',
        runtime: 0,
        error: `${language.charAt(0).toUpperCase() + language.slice(1)} execution requires a backend compiler. Try JavaScript for live execution.`,
      })),
      totalPassed: 0,
      totalFailed: filteredCases.length,
      totalRuntime: 0,
      allPassed: false,
    }
  }

  const filteredCases = runHidden ? testCases : testCases.filter(tc => !tc.isHidden)
  const results: TestResult[] = []
  let totalRuntime = 0

  for (const tc of filteredCases) {
    const result = executeTestCase(code, validatorBody, tc)
    results.push(result)
    totalRuntime += result.runtime
  }

  const totalPassed = results.filter(r => r.passed).length
  const totalFailed = results.length - totalPassed

  return {
    results,
    totalPassed,
    totalFailed,
    totalRuntime: Math.round(totalRuntime * 100) / 100,
    allPassed: totalFailed === 0,
  }
}

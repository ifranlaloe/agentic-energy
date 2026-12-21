import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve, sep } from 'node:path'

const FIELDS = ['criterion', 'file', 'find', 'replace', 'test']
const EXCLUDED = new Set(['node_modules', 'dist', '.git', '.claude', 'docs'])
const ANSI = /\u001b\[[0-9;]*m/g
const FAILED_TESTS = /^\s*Tests\s+\d+ failed/m
const root = process.cwd()
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs')

const fail = (message) => {
  console.error(message)
  console.error('usage: node mutate.mjs [mutations.json], or pipe a JSON array on stdin')
  console.error(`each entry needs: ${FIELDS.join(', ')}`)
  process.exit(2)
}

const parseJson = (text) => {
  try {
    return JSON.parse(text)
  } catch {
    return fail('the mutation list is not valid JSON')
  }
}

const readMutations = () => {
  const mutations = parseJson(readFileSync(process.argv[2] ?? 0, 'utf8'))
  const valid =
    Array.isArray(mutations) &&
    mutations.length > 0 &&
    mutations.every((mutation) => FIELDS.every((field) => typeof mutation?.[field] === 'string'))
  return valid ? mutations : fail('the mutation list must be a non-empty array of complete entries')
}

const createScratchCopy = () => {
  const scratch = mkdtempSync(join(tmpdir(), 'northwind-mutate-'))
  cpSync(root, scratch, { recursive: true, filter: (source) => !EXCLUDED.has(basename(source)) })
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir')
  return scratch
}

const runTests = (scratch, testFiles) => {
  const run = spawnSync(process.execPath, [vitest, 'run', ...testFiles.split(/\s+/)], {
    cwd: scratch,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' },
  })
  const output = `${run.stdout ?? ''}${run.stderr ?? ''}`.replace(ANSI, '')
  return { passed: run.status === 0, output }
}

const evidenceOf = ({ passed, output }) => {
  const lines = output.split('\n').map((line) => line.trim())
  if (passed) return lines.find((line) => line.startsWith('Tests')) ?? ''
  const failure = lines.findIndex((line) => line.startsWith('FAIL'))
  if (failure === -1)
    return lines.find((line) => /^\w*Error:/.test(line)) ?? 'the test run did not finish'
  return `${lines[failure].replace(/^FAIL\s+/, '')}: ${lines[failure + 1]}`
}

const resultOf = (run) => {
  if (run.passed) return 'NOT CAUGHT'
  return FAILED_TESTS.test(run.output) ? 'caught' : 'ERROR'
}

const insideScratch = (scratch, file) =>
  resolve(scratch, file).startsWith(`${resolve(scratch)}${sep}`)

const applyMutation = (scratch, { file, find, replace }) => {
  if (!insideScratch(scratch, file)) return { error: `${file} is outside the project` }
  const target = join(scratch, file)
  const original = readFileSync(target, 'utf8')
  const occurrences = original.split(find).length - 1
  if (occurrences !== 1)
    return { error: `find string occurs ${occurrences} times in ${file}, need exactly 1` }
  writeFileSync(
    target,
    original.replace(find, () => replace)
  )
  return { restore: () => writeFileSync(target, original) }
}

const runMutation = (scratch, mutation) => {
  const { error, restore } = applyMutation(scratch, mutation)
  if (error) return { ...mutation, result: 'ERROR', evidence: error }
  const run = runTests(scratch, mutation.test)
  restore()
  return { ...mutation, result: resultOf(run), evidence: evidenceOf(run) }
}

const failingBaselines = (scratch, mutations) =>
  [...new Set(mutations.map(({ test }) => test))].filter((test) => !runTests(scratch, test).passed)

const cell = (text) => text.replaceAll('|', '\\|').replaceAll('\n', ' ')

const printRow = ({ criterion, file, find, replace, test, result, evidence }) =>
  console.log(
    `| ${criterion} | ${cell(`${file}: ${find} -> ${replace}`)} | ${test} | ${result} | ${cell(evidence)} |`
  )

const report = (outcomes) => {
  console.log('| Criterion | Mutation | Test file | Result | Evidence |')
  console.log('|---|---|---|---|---|')
  outcomes.forEach(printRow)
  const count = (result) => outcomes.filter((outcome) => outcome.result === result).length
  console.log(
    `${outcomes.length} mutations: ${count('caught')} caught, ${count('NOT CAUGHT')} not caught, ${count('ERROR')} errors`
  )
  return count('caught') === outcomes.length ? 0 : 1
}

const main = () => {
  const mutations = readMutations()
  const scratch = createScratchCopy()
  try {
    const failing = failingBaselines(scratch, mutations)
    if (failing.length === 0)
      return report(mutations.map((mutation) => runMutation(scratch, mutation)))
    console.error(
      `these test files fail before any mutation, fix them first: ${failing.join(', ')}`
    )
    return 2
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
}

process.exitCode = main()

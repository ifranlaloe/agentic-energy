import { spawn } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { basename, join, resolve, sep } from 'node:path'

const FIELDS = ['criterion', 'file', 'find', 'replace', 'test']
const EXCLUDED = new Set(['node_modules', 'dist', '.git', '.claude', 'docs'])
const CACHE_DIRS = new Set(['.vite', '.vitest', '.cache'])
const MAX_WORKERS = 4
const ANSI = /\u001b\[[0-9;]*m/g
const FAILED_TESTS = /^\s*Tests\s+\d+ failed/m
const FAILED_FILE = /^\s*FAIL\s+(\S+)/gm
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

const linkDependencies = (scratch) => {
  const modules = join(scratch, 'node_modules')
  mkdirSync(modules)
  readdirSync(join(root, 'node_modules'))
    .filter((entry) => !CACHE_DIRS.has(entry))
    .forEach((entry) => symlinkSync(join(root, 'node_modules', entry), join(modules, entry)))
}

const createScratchCopy = () => {
  const scratch = mkdtempSync(join(tmpdir(), 'northwind-mutate-'))
  cpSync(root, scratch, { recursive: true, filter: (source) => !EXCLUDED.has(basename(source)) })
  linkDependencies(scratch)
  return scratch
}

const runTests = (scratch, testFiles) =>
  new Promise((finish) => {
    const child = spawn(process.execPath, [vitest, 'run', ...testFiles], {
      cwd: scratch,
      env: { ...process.env, NO_COLOR: '1', VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' },
    })
    let output = ''
    const collect = (chunk) => {
      output += chunk
    }
    child.stdout.on('data', collect)
    child.stderr.on('data', collect)
    child.on('error', (error) => finish({ passed: false, output: `Error: ${error.message}` }))
    child.on('close', (status) =>
      finish({ passed: status === 0, output: output.replace(ANSI, '') })
    )
  })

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

const runMutation = async (scratch, mutation) => {
  const { error, restore } = applyMutation(scratch, mutation)
  if (error) return { ...mutation, result: 'ERROR', evidence: error }
  const run = await runTests(scratch, mutation.test.split(/\s+/))
  restore()
  return { ...mutation, result: resultOf(run), evidence: evidenceOf(run) }
}

const failingBaseline = async (scratch, mutations) => {
  const files = [...new Set(mutations.flatMap(({ test }) => test.split(/\s+/)))]
  const run = await runTests(scratch, files)
  if (run.passed) return []
  const failed = [...new Set([...run.output.matchAll(FAILED_FILE)].map((match) => match[1]))]
  return failed.length > 0 ? failed : [evidenceOf(run)]
}

const runAll = async (scratches, mutations) => {
  const outcomes = new Array(mutations.length)
  let next = 0
  const work = async (scratch) => {
    while (next < mutations.length) {
      const index = next++
      outcomes[index] = await runMutation(scratch, mutations[index])
    }
  }
  await Promise.all(scratches.map(work))
  return outcomes
}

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

const main = async () => {
  const mutations = readMutations()
  const workers = Math.min(MAX_WORKERS, availableParallelism(), mutations.length)
  const scratches = Array.from({ length: workers }, createScratchCopy)
  try {
    const failing = await failingBaseline(scratches[0], mutations)
    if (failing.length === 0) return report(await runAll(scratches, mutations))
    console.error(
      `these test files fail before any mutation, fix them first: ${failing.join(', ')}`
    )
    return 2
  } finally {
    scratches.forEach((scratch) => rmSync(scratch, { recursive: true, force: true }))
  }
}

process.exitCode = await main()

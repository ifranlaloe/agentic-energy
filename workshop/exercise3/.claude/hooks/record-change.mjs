import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const STATE_DIR = join('.claude', 'state')
const ACTIVE_PLAN = join(STATE_DIR, 'active-plan')
const GATES_STALE = join(STATE_DIR, 'gates-stale')
const PLAN_FILE = /^docs\/plans\/([a-z0-9-]+)\.md$/
const HARNESS_FILE = /^docs\/plans\/[a-z0-9-]+\.(changed-files|gates)\.txt$/

const { tool_input: toolInput } = JSON.parse(readFileSync(0, 'utf8'))
const path = relative(process.cwd(), toolInput?.file_path ?? '').split(sep).join('/')

const changedFilesPath = (slug) => join('docs', 'plans', `${slug}.changed-files.txt`)

const recordChange = (slug) => {
  const log = changedFilesPath(slug)
  const recorded = existsSync(log) ? readFileSync(log, 'utf8').split('\n') : []
  if (!recorded.includes(path)) appendFileSync(log, `${path}\n`)
  writeFileSync(GATES_STALE, slug)
}

if (!path || path.startsWith('..') || HARNESS_FILE.test(path)) process.exit(0)

mkdirSync(STATE_DIR, { recursive: true })

const planSlug = path.match(PLAN_FILE)?.[1]
if (planSlug) {
  writeFileSync(ACTIVE_PLAN, planSlug)
  process.exit(0)
}

if (path.startsWith('docs/plans/')) process.exit(0)

recordChange(existsSync(ACTIVE_PLAN) ? readFileSync(ACTIVE_PLAN, 'utf8').trim() : 'unplanned')

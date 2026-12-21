import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const GATES_STALE = join('.claude', 'state', 'gates-stale')

const { stop_hook_active: alreadyBlocked } = JSON.parse(readFileSync(0, 'utf8'))

if (!existsSync(GATES_STALE)) process.exit(0)

const slug = readFileSync(GATES_STALE, 'utf8').trim()
rmSync(GATES_STALE)

if (slug === 'unplanned') process.exit(0)

const { status, stdout, stderr } = spawnSync(
  `node .claude/skills/8-release-readiness/scripts/gates.mjs ${slug}`,
  { shell: true, encoding: 'utf8' }
)
const output = `${stdout}${stderr}`.trim()
const verdict = status === 0 ? 'PASS' : 'FAIL'

writeFileSync(
  join('docs', 'plans', `${slug}.gates.txt`),
  `Written by the Stop hook at ${new Date().toISOString()}. Verdict: ${verdict}\n\n${output}\n`
)

if (status === 0 || alreadyBlocked) process.exit(0)

console.error(
  `${output}\n\nThe harness ran the gates for ${slug} and they failed. Fix the cause. ` +
    'If the fix rounds are used up, make sure the plan lists these blockers, then stop.'
)
process.exit(2)

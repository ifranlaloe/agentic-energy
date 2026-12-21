import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const TEST_FILE = /\.(test|spec)\.[jt]sx?$/
const DISABLED_TEST = /\.(only|skip|todo|fails|skipIf|runIf)\s*\(|\bx(it|test|describe)\s*\(/
const slug = process.argv[2]

if (!slug) {
  console.error('usage: node trace.mjs <slug>')
  process.exit(2)
}

const planPath = join('docs', 'plans', `${slug}.md`)

if (!existsSync(planPath)) {
  console.error(`missing ${planPath}`)
  process.exit(2)
}

const REQUIREMENTS_SECTION = /^## Requirements\b[^\n]*\n[\s\S]*?(?=^#{1,2} |$(?![\s\S]))/gm

const requirements = (readFileSync(planPath, 'utf8').match(REQUIREMENTS_SECTION) ?? []).join('\n')

const criteriaIds = [...requirements.matchAll(/^#### (AC-\d+)/gm)].map((match) => match[1])

const testFiles = ['src', 'tests']
  .filter(existsSync)
  .flatMap((dir) => readdirSync(dir, { recursive: true }).map((file) => join(dir, file)))
  .filter((file) => TEST_FILE.test(file))

const testSources = testFiles.map((file) => ({ file, source: readFileSync(file, 'utf8') }))

const titledTest = (id) => new RegExp(`\\b(it|test|describe)\\s*\\(\\s*['"\`][^'"\`\\n]*\\[${id}\\]`)

const disabledTests = testSources.flatMap(({ file, source }) =>
  source
    .split('\n')
    .flatMap((line, index) => (DISABLED_TEST.test(line) ? [`${file}:${index + 1}`] : []))
)

const rows = criteriaIds.map((id) => ({
  id,
  files: testSources.filter(({ source }) => titledTest(id).test(source)).map(({ file }) => file),
}))

rows.forEach(({ id, files }) => console.log(`${id} | ${files.length ? files.join(', ') : 'UNTRACED'}`))
disabledTests.forEach((location) => console.log(`DISABLED ${location} skipped, focused or expected-to-fail test`))

const untraced = rows.filter(({ files }) => files.length === 0)
console.log(`${rows.length - untraced.length}/${rows.length} criteria traced to a test title`)
process.exit(rows.length > 0 && untraced.length === 0 && disabledTests.length === 0 ? 0 : 1)

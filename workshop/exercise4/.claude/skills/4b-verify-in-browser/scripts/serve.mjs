import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const PORT = 5199
const URL = `http://localhost:${PORT}`
const PID_FILE = '.claude/state/serve.pid'
const VITE = 'node_modules/vite/bin/vite.js'
const READY_TIMEOUT_MS = 30_000
const POLL_INTERVAL_MS = 250

const isUp = () =>
  fetch(URL).then(
    () => true,
    () => false
  )

const waitUntilUp = async () => {
  const deadline = Date.now() + READY_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (await isUp()) return true
    await sleep(POLL_INTERVAL_MS)
  }
  return false
}

const start = async () => {
  if (await isUp()) return console.log(URL)
  const server = spawn(process.execPath, [VITE, '--port', String(PORT), '--strictPort'], {
    detached: true,
    stdio: 'ignore',
  })
  server.unref()
  mkdirSync(dirname(PID_FILE), { recursive: true })
  writeFileSync(PID_FILE, String(server.pid))
  if (await waitUntilUp()) return console.log(URL)
  console.error(`the dev server did not answer on ${URL} within ${READY_TIMEOUT_MS / 1000} s`)
  process.exitCode = 1
}

const stop = () => {
  if (!existsSync(PID_FILE)) return console.log('no server of ours to stop')
  try {
    process.kill(Number(readFileSync(PID_FILE, 'utf8')))
    console.log('stopped')
  } catch {
    console.log('the server had already stopped')
  }
  rmSync(PID_FILE)
}

const commands = { start, stop }
const command = commands[process.argv[2] ?? 'start']
if (!command) {
  console.error('usage: node serve.mjs [start|stop]')
  process.exit(2)
}
await command()

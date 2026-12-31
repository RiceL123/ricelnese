import { START, clips } from '@ricelnese/clips'
import { today } from '@ricelnese/core'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

const main = fileURLToPath(new URL('../src/main.ts', import.meta.url))
const clip = clips[0]!

function run(args: string[], input = '') {
  const { stdout, stderr, status } = spawnSync(process.execPath, [main, ...args], { input, encoding: 'utf8' })
  return { stdout, stderr, status }
}

test('wins, with a hint after a miss', () => {
  const { stdout, stderr, status } = run([START], `s\nqqq\n...\n${clip.translation}\n`)
  expect({ stderr, status }).toEqual({ stderr: '', status: 0 })
  expect(stdout).toContain('Slow replay unlocks after a miss.')
  expect(stdout).toContain('Hint: type s to play it slowly')
  expect(stdout).toContain('Type at least one English word.')
  expect(stdout).toContain('Correct.')
  expect(stdout).toContain(clip.source.title)
  expect(stdout).toContain(`ricelnese ${START} 2/5`)
})

test('loses after five misses', () => {
  const { stdout } = run([START], 'q1\nq2\nq3\nq4\nq5\nq6\n')
  expect(stdout).toContain('Out of guesses.')
  expect(stdout).toContain(`Hint: characters: ${clip.hanzi}`)
  expect(stdout).toContain(`ricelnese ${START} X/5`)
})

test('ends cleanly when the input does', () => {
  const { stdout, stderr, status } = run([START], 'qqq\n')
  expect({ stderr, status }).toEqual({ stderr: '', status: 0 })
  expect(stdout).toContain('Bye.')
  expect(stdout).not.toContain(clip.source.title)
})

test('--print shows the links and exits', () => {
  const { stdout, status } = run(['--print'])
  expect(status).toBe(0)
  expect(stdout).toContain(`/${today()}/`)
  expect(stdout).toContain('.mp4')
})

test('refuses bad dates and options', () => {
  expect(run(['2020-01-01'])).toMatchObject({ status: 1, stdout: '' })
  expect(run(['--nope'])).toMatchObject({ status: 1, stdout: '' })
})

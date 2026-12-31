import { clips } from '@ricelnese/clips'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { gradingErrors } from '../server/drafts.ts'
import { edgeWarnings } from '../server/media.ts'

const client = new Client({ name: 'test', version: '1.0.0' })
beforeAll(() => client.connect(new StdioClientTransport({ command: process.execPath, args: [`${import.meta.dirname}/../server/mcp.ts`] })))
afterAll(() => client.close())

async function call(name: string, args: Record<string, unknown> = {}) {
  const { content, isError = false } = await client.callTool({ name, arguments: args })
  return { isError, text: (content as { text: string }[])[0]!.text }
}

test('an agent can read the guide and what exists', async () => {
  expect((await call('guide')).text).toContain('Reviewing a clip')
  expect((await call('list_clips')).text).toContain(clips[0]!.hanzi)
})

test('only files of the project can be opened', async () => {
  for (const file of ['../../../../etc/passwd', '/etc/passwd', '../x.mp4', 'nothing']) {
    expect((await call('look', { file })).isError).toBe(true)
  }
})

test('grading is tried without the translation passing by itself', () => {
  const chunks = [{ meaning: 'hello', accept: ['hi'] }]
  expect(gradingErrors({ translation: 'Hello', chunks }, ['hi there'], ['bye'])).toEqual(['"Hello" should win, but misses: hello.'])
  expect(gradingErrors({ translation: 'Hi', chunks }, [], ['hi you'])).toEqual(['"hi you" should not win, but does.'])
})

test('a clip that is loud at an edge is probably cut into', () => {
  const quiet = Array(4).fill(-45)
  const voice = Array(20).fill(-15)
  expect(edgeWarnings([...quiet, ...voice, ...quiet])).toEqual([])
  expect(edgeWarnings([...voice, ...quiet])).toHaveLength(1)
  expect(edgeWarnings([...quiet, ...voice])).toHaveLength(1)
})

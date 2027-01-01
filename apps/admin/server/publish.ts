import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)
const ROOT = `${import.meta.dirname}/../../..`
const git = async (...args: string[]) => (await run('git', args, { cwd: ROOT })).stdout.trim()

/** Tests, commits and pushes packages/clips and nothing else. The website redeploys itself after the push. */
export async function publish(): Promise<string> {
  const branch = await git('branch', '--show-current')
  if (branch !== 'main') throw new Error(`The repo is on ${branch}, not main.`)
  const changes = await git('status', '--porcelain', '--', 'packages/clips')
  if (!changes) return 'There is nothing to publish.'
  await git('fetch', '-q', 'origin', 'main')
  if (await git('log', 'origin/main..HEAD', '--oneline')) throw new Error('There are commits that are not pushed. Push or review those first.')
  if (await git('log', 'HEAD..origin/main', '--oneline')) throw new Error('GitHub has newer commits. Pull them first.')
  await run(process.execPath, [`${ROOT}/node_modules/vitest/vitest.mjs`, 'run'], { cwd: ROOT, maxBuffer: 1 << 26 }).catch((e) => {
    throw new Error(`The tests fail, so nothing was published.\n${String(e.stdout).slice(-2000)}`)
  })
  const added = [...changes.matchAll(/^\?\? .*data\/([a-z0-9-]+)\.json$/gm)].map((m) => m[1]).join(', ')
  await git('add', '--', 'packages/clips')
  await git('commit', '-q', '-m', added ? `Add clips: ${added}` : 'Update clips', '--', 'packages/clips')
  await git('push', '-q', 'origin', 'main')
  return `Published ${added || 'the changes'} in ${await git('rev-parse', '--short', 'HEAD')}. The site updates in about a minute.`
}

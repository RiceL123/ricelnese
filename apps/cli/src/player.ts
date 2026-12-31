import { spawn, type ChildProcess } from 'node:child_process'
import { once } from 'node:events'

let running: ChildProcess | undefined

/** Plays in the background with the first player there is. Calls `onFail` when none works. */
export async function play(file: string, rate: number, onFail: () => void): Promise<void> {
  stop()
  const ffplayRate = rate === 1 ? [] : ['-vf', `setpts=PTS/${rate}`, '-af', `atempo=${rate}`]
  const players: [string, string[]][] = [
    ['mpv', ['--really-quiet', '--title=ricelnese', `--speed=${rate}`, file]],
    ['ffplay', ['-loglevel', 'quiet', '-autoexit', '-window_title', 'ricelnese', ...ffplayRate, file]],
  ]
  for (const [command, args] of players) {
    const child = spawn(command, args, { stdio: 'ignore' })
    try {
      await once(child, 'spawn') // Rejects when the command does not exist.
      running = child
      child.on('exit', (code) => code && child === running && onFail()) // No display, for example.
      return
    } catch {}
  }
  onFail()
}

export function stop() {
  const child = running
  running = undefined
  child?.kill()
}

// Cuts a clip out of a longer video file into packages/clips/media/<id>.mp4.
// node scripts/cut.ts <id> <video> <start s> <end s> [crop, as ffmpeg's w:h:x:y, to lose burned-in subtitles]
import { spawnSync } from 'node:child_process'

const [id, video, start, end, crop] = process.argv.slice(2)
if (!id || !video || !start || !end) {
  console.error('usage: node scripts/cut.ts <id> <video> <start> <end> [w:h:x:y]')
  process.exit(1)
}
const out = `${import.meta.dirname}/../packages/clips/media/${id}.mp4`
const filters = [crop && `crop=${crop}`, "scale='min(854,iw)':-2", 'format=yuv420p'].filter(Boolean).join(',')
const { status } = spawnSync(
  'ffmpeg',
  ['-v', 'error', '-y', '-ss', start, '-to', end, '-i', video, '-map', '0:v:0', '-map', '0:a:0', '-map_metadata', '-1',
    '-vf', filters, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '48000', '-ac', '2', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow',
    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out],
  { stdio: 'inherit' },
)
process.exit(status ?? 1)

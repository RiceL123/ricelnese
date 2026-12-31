// Cuts a clip out of a longer video file. The admin page uses it, and it also runs on its own:
// node scripts/cut.ts <id> <video> <start s> <end s> [crop, as ffmpeg's w:h:x:y, to lose burned-in subtitles]
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

export const MEDIA = `${import.meta.dirname}/../packages/clips/media`

export async function cut(video: string, out: string, start: number, end: number, crop?: string) {
  const filters = [crop && `crop=${crop}`, "scale='min(854,iw)':-2", 'format=yuv420p'].filter(Boolean).join(',')
  await promisify(execFile)('ffmpeg', [
    '-v', 'error', '-y', '-ss', `${start}`, '-to', `${end}`, '-i', video,
    '-map', '0:v:0', '-map', '0:a:0', '-map_metadata', '-1',
    '-vf', filters, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '48000', '-ac', '2',
    '-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out,
  ])
}

/** The picture for link previews, <id>.jpg, from the middle of the clip. */
export async function poster(id: string) {
  const video = `${MEDIA}/${id}.mp4`
  const { stdout } = await promisify(execFile)('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video])
  await promisify(execFile)('ffmpeg', [
    '-v', 'error', '-y', '-ss', `${Number(stdout) / 2}`, '-i', video, '-frames:v', '1',
    '-vf', 'scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630', '-q:v', '4', `${MEDIA}/${id}.jpg`,
  ])
}

if (import.meta.main) {
  const [id, video, start, end, crop] = process.argv.slice(2)
  if (!id || !video || !start || !end) {
    console.error('usage: node scripts/cut.ts <id> <video> <start> <end> [w:h:x:y]')
    process.exit(1)
  }
  await cut(video, `${MEDIA}/${id}.mp4`, Number(start), Number(end), crop)
  await poster(id)
}

<script lang="ts">
  import { resolve } from '$app/paths'
  import Feedback from '#lib/Feedback.svelte'
  import Preview from '#lib/Preview.svelte'
  import { MAX_GUESSES, grade } from '@ricelnese/core'

  // Made up for this page, so it gives no real clip away.
  const example = {
    hanzi: '他不喜欢猫。',
    translation: "He doesn't like cats.",
    chunks: [
      { meaning: 'he', accept: ['he', 'that guy', 'that man'] },
      { meaning: "doesn't like", accept: ['not like', 'dislikes', 'hates', 'not fond of', 'not fan of', 'not into'] },
      { meaning: 'cats', accept: ['cat', 'cats', 'kitties'] },
    ],
  }
  let attempt = $state('He hates dogs')
  const hits = $derived(grade(example, attempt))

  const groups = [
    {
      title: 'The website',
      projects: [
        { name: 'Svelte', url: 'https://svelte.dev', use: 'the interface' },
        { name: 'SvelteKit', url: 'https://svelte.dev/docs/kit', use: 'pages, routing and building the site ahead of time' },
        { name: 'Vite', url: 'https://vite.dev', use: 'development and bundling' },
      ],
    },
    {
      title: 'Everything',
      projects: [
        { name: 'TypeScript', url: 'https://www.typescriptlang.org', use: 'the language it is all written in' },
        { name: 'Node.js', url: 'https://nodejs.org', use: 'the terminal version and the tools' },
        { name: 'Vitest', url: 'https://vitest.dev', use: 'tests' },
        { name: 'Wrangler', url: 'https://github.com/cloudflare/workers-sdk', use: 'deploying the Discord bot' },
      ],
    },
    {
      title: 'Making clips',
      projects: [
        { name: 'yt-dlp', url: 'https://github.com/yt-dlp/yt-dlp', use: 'getting the videos' },
        { name: 'FFmpeg', url: 'https://ffmpeg.org', use: 'cutting them' },
        { name: 'Whisper', url: 'https://github.com/openai/whisper', use: 'checking what is said' },
        { name: 'faster-whisper', url: 'https://github.com/SYSTRAN/faster-whisper', use: 'running Whisper quickly' },
        { name: 'MCP TypeScript SDK', url: 'https://github.com/modelcontextprotocol/typescript-sdk', use: 'letting AI agents add and review clips' },
        { name: 'Zod', url: 'https://zod.dev', use: 'checking what the agents send' },
      ],
    },
  ]
</script>

<Preview
  title="About ricelnese: how the Mandarin listening game works"
  description="How to play ricelnese, a free daily Mandarin listening game: the rules, the hints, how answers are checked, and the open source projects behind it."
/>

<main>
  <h1>About <a href={resolve('/(game)')}>ricelnese</a></h1>
  <p>
    A daily Mandarin listening game: watch a short clip from a show, game or song, hear one line, and type what it means in English.
  </p>
  <p><a href={resolve('/(game)')}>Play today's clip</a></p>

  <h2>How to play</h2>
  <ul>
    <li>There is one clip a day, and it changes at midnight where you are. You can go back to days you missed.</li>
    <li>You have {MAX_GUESSES} guesses to say in English what the line means. Replay the clip as often as you like.</li>
    <li>After each guess you see which parts of the meaning you have, in the order of the line: ✅ is right, ❌ is missing or wrong. A guess wins when it has all of them at once.</li>
    <li>After a miss the clip plays again, and your guess stays in the box so you can change it.</li>
    <li>If you are stuck, you can give up and see the answer. It counts as a loss.</li>
    <li>At the end you see the answer and where the clip is from.</li>
    <li>When a game is over you can practise the same clip again as often as you like. Only the first game counts.</li>
    <li>The list of days says where each past clip is from, and you can sort it or show only some. "Random day" picks from the days shown, so you can practise only the ones you lost, for example.</li>
    <li>Your streak counts days in a row that you won on the day itself. Playing old days does not change it.</li>
    <li>Games are saved in this browser only, so another device starts from zero.</li>
  </ul>

  <h2>Hints</h2>
  <p>Each wrong guess unlocks one more:</p>
  <ol>
    <li>Slow playback, at 0.6 times the speed</li>
    <li>The line in pinyin</li>
    <li>The line in Chinese characters</li>
    <li>The meaning of its hardest word</li>
  </ol>
  <p>When the game is over you can see all of them.</p>

  <h2>How answers are checked</h2>
  <p>
    No AI reads your guess. Each line is split into two to four ideas, and each idea has a list of English words and phrases that
    count for it. You have an idea when your guess contains any one of its phrases.
  </p>
  <p>
    Try it with <span lang="zh-CN">{example.hanzi}</span> ("{example.translation}"):
  </p>
  <label for="attempt">Your guess</label>
  <input id="attempt" bind:value={attempt} autocomplete="off" />
  <div role="status">
    <Feedback clip={example} {hits} />
    <p>{hits.every(Boolean) ? 'This wins.' : 'Not yet.'}</p>
  </div>
  <ul>
    {#each example.chunks as chunk (chunk)}
      <li>{chunk.meaning}: {chunk.accept.join(', ')}</li>
    {/each}
  </ul>
  <ul>
    <li>The ideas can come in any order, and extra words are fine.</li>
    <li>The words of a phrase must be next to each other.</li>
    <li>Capitals, punctuation and a, an, the do not matter. Short forms are spelled out, so "doesn't" is "does not".</li>
    <li>One typo is forgiven in words of six letters or more.</li>
  </ul>
  <p>
    So it matches words and does not understand them. A good translation can miss if nobody thought of your wording, and an odd one
    can slip through. If a fair answer was refused,
    <a href="https://github.com/RiceL123/ricelnese/issues">report it on GitHub</a> and it can be added.
  </p>

  <h2>Source code</h2>
  <p>The code is on GitHub: <a href="https://github.com/RiceL123/ricelnese">RiceL123/ricelnese</a>.</p>

  <h2>Made with open source</h2>
  {#each groups as group (group.title)}
    <h3>{group.title}</h3>
    <ul>
      {#each group.projects as project (project.name)}
        <li><a href={project.url}>{project.name}</a>: {project.use}</li>
      {/each}
    </ul>
  {/each}

  <h2>The clips</h2>
  <p>
    This is a fan project. The clips belong to the people who made the shows, games and songs. After each game there is a link to
    the original video.
  </p>
</main>

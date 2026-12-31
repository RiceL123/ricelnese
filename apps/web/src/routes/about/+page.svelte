<script lang="ts">
  import { resolve } from '$app/paths'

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

<svelte:head>
  <title>About ricelnese</title>
  <meta name="description" content="What ricelnese is, and the open source projects it is made with." />
</svelte:head>

<h1>About ricelnese</h1>
<p>
  A daily Mandarin listening game: watch a short clip from a show, game or song, hear one line, and type what it means in English.
</p>
<p><a href={resolve('/(game)')}>Play today's clip</a></p>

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

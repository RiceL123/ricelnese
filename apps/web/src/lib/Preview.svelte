<script lang="ts">
  import { page } from '$app/state'

  interface Props {
    /** In the browser's tab and in search results. */
    title: string
    /** In a link's preview, if it is not the same. */
    headline?: string
    description?: string
    image?: string
    /** The page that search engines should show for this one. */
    canonical?: string
    video?: { src: string; width: number; height: number }
  }
  let {
    title,
    headline = title,
    description = 'Watch a short clip, hear one line of Mandarin, and type what it means. A new one every day.',
    image,
    canonical = page.url.href,
    video,
  }: Props = $props()

  const absolute = (path: string) => new URL(path, page.url.href).href
</script>

<!-- What search engines show, and what Discord, Twitter and others build a link's preview from. It must not name the show. -->
<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
  <meta property="og:site_name" content="ricelnese" />
  <meta property="og:type" content={video ? 'video.other' : 'website'} />
  <meta property="og:title" content={headline} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={page.url.href} />
  {#if image}
    <meta property="og:image" content={absolute(image)} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="A frame from the clip" />
  {/if}
  {#if video}
    <meta property="og:video" content={absolute(video.src)} />
    <meta property="og:video:type" content="video/mp4" />
    <meta property="og:video:width" content={String(video.width)} />
    <meta property="og:video:height" content={String(video.height)} />
  {/if}
</svelte:head>

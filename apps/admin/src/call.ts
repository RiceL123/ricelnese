/** Posts to the admin server, passing on its progress lines. */
export async function call<T>(name: string, body: unknown, log: (line: string) => void = () => {}): Promise<T> {
  const file = body instanceof File ? body : undefined
  const res = await fetch(`/api/${name}`, {
    method: 'POST',
    headers: { 'x-admin': '1', ...(file && { 'x-name': encodeURIComponent(file.name) }) },
    body: file ?? JSON.stringify(body),
  })
  if (!res.ok || !res.body) throw new Error(`The admin server answered ${res.status}.`)
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) throw new Error('The admin server stopped answering.')
    const lines = (rest + value).split('\n')
    rest = lines.pop()!
    for (const line of lines) {
      const message = JSON.parse(line)
      if ('error' in message) throw new Error(message.error)
      if ('result' in message) return message.result
      log(message.log)
    }
  }
}

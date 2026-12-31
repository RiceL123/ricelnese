/** Whether Discord signed this request body. */
export async function verify(publicKey: string, headers: Headers, body: string): Promise<boolean> {
  const signature = headers.get('x-signature-ed25519')
  const timestamp = headers.get('x-signature-timestamp')
  if (!signature || !timestamp) return false
  try {
    const key = await crypto.subtle.importKey('raw', Uint8Array.fromHex(publicKey), 'Ed25519', false, ['verify'])
    const data = new TextEncoder().encode(timestamp + body)
    return await crypto.subtle.verify('Ed25519', key, Uint8Array.fromHex(signature), data)
  } catch {
    return false // Not valid hex, or the wrong length.
  }
}

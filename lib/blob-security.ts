export function isOwnedPublicBlobUrl(value: string, userId: string, folder: string) {
  try {
    const url = new URL(value)
    const path = decodeURIComponent(url.pathname)
    return (
      url.protocol === 'https:' &&
      url.hostname.endsWith('.public.blob.vercel-storage.com') &&
      path.startsWith(`/${userId}/${folder}/`)
    )
  } catch {
    return false
  }
}

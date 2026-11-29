import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'

const videoTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg']
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const allowedFolders = new Set(['videos', 'profile', 'channels', 'thumbnails'])

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 })

  try {
    const body = (await request.json()) as HandleUploadBody
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const normalizedPath = decodeURIComponent(pathname).replace(/^\/+/, '')
        const [ownerId, folder] = normalizedPath.split('/')
        if (ownerId !== session.user.id || !folder || !allowedFolders.has(folder)) {
          throw new Error('Upload path is not allowed.')
        }

        return {
          allowedContentTypes: folder === 'videos' ? videoTypes : imageTypes,
          maximumSizeInBytes: folder === 'videos' ? 1024 * 1024 * 1024 : 5 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId: session.user.id, folder }),
        }
      },
    })
    return NextResponse.json(response)
  } catch {
    return NextResponse.json({ error: 'Upload could not be authorized. Check the file type and size.' }, { status: 400 })
  }
}

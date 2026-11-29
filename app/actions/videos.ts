'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { streamtubeChannels, streamtubeVideos } from '@/lib/db/schema'
import { getSession } from '@/lib/auth-utils'
import { isOwnedPublicBlobUrl } from '@/lib/blob-security'
import { categories } from '@/lib/data'

export async function publishVideoAction(input: {
  title: string
  description: string
  category: string
  videoUrl: string
  thumbnailUrl: string
}) {
  const session = await getSession()
  if (!session?.user) return { error: 'Please sign in before uploading a video.' }

  const title = input.title.trim()
  const description = input.description.trim()
  const category = input.category.trim()
  const videoUrl = input.videoUrl.trim()
  const thumbnailUrl = input.thumbnailUrl.trim()
  if (title.length < 3 || title.length > 120) return { error: 'Video titles must be between 3 and 120 characters.' }
  if (description.length > 5000) return { error: 'Descriptions can be up to 5,000 characters.' }
  if (!categories.some((item) => item.slug === category)) return { error: 'Choose a valid video category.' }
  if (!isOwnedPublicBlobUrl(videoUrl, session.user.id, 'videos')) {
    return { error: 'Upload a video file before publishing.' }
  }
  if (thumbnailUrl && !isOwnedPublicBlobUrl(thumbnailUrl, session.user.id, 'thumbnails')) {
    return { error: 'The thumbnail must be uploaded to your account.' }
  }

  const [channel] = await db.select({ id: streamtubeChannels.id })
    .from(streamtubeChannels)
    .where(eq(streamtubeChannels.userId, session.user.id))
    .limit(1)
  if (!channel) return { error: 'Create a channel before uploading a video.' }

  const id = `st_${randomUUID()}`
  await db.insert(streamtubeVideos).values({
    id,
    userId: session.user.id,
    channelId: channel.id,
    title,
    description,
    category,
    videoUrl,
    thumbnailUrl: thumbnailUrl || null,
    visibility: 'public',
    updatedAt: new Date(),
  })

  revalidatePath('/')
  revalidatePath('/videos')
  revalidatePath(`/channel/${channel.id}`)
  return { videoId: id }
}

import 'server-only'

import { randomUUID } from 'node:crypto'
import { and, desc, eq, ilike, ne, or } from 'drizzle-orm'
import { db } from '@/lib/db'
import { streamtubeChannels, streamtubeVideos, streamtubeWatchHistory } from '@/lib/db/schema'
import type { Channel, Video } from '@/lib/data'

export type WatchHistoryEntry = {
  id: string
  videoId: string
  videoType: string
  title: string
  thumbnailUrl: string | null
  watchedAt: Date
}

function relativeDate(date: Date) {
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000))
  if (days === 0) return 'today'
  if (days === 1) return '1 day ago'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`
  if (days < 365) return `${Math.floor(days / 30)} months ago`
  return `${Math.floor(days / 365)} years ago`
}

function toVideo(row: {
  video: typeof streamtubeVideos.$inferSelect
  channel: typeof streamtubeChannels.$inferSelect
}): Video {
  return {
    id: row.video.id,
    youtubeId: row.video.id,
    source: 'uploaded',
    title: row.video.title,
    description: row.video.description,
    thumbnail: row.video.thumbnailUrl ?? '',
    src: row.video.videoUrl,
    duration: 'Video',
    views: row.video.views,
    postedAt: relativeDate(row.video.createdAt),
    likes: 0,
    channelId: row.channel.id,
    channelInfo: {
      id: row.channel.id,
      name: row.channel.name,
      avatarColor: 'bg-brand',
      image: row.channel.image ?? undefined,
    },
    category: row.video.category,
    comments: [],
  }
}

export async function getPublicVideos({
  q,
  category,
  limit = 12,
  channelId,
  excludeId,
}: {
  q?: string
  category?: string
  limit?: number
  channelId?: string
  excludeId?: string
} = {}): Promise<Video[]> {
  const conditions = [eq(streamtubeVideos.visibility, 'public')]
  if (q?.trim()) {
    const term = q.trim().slice(0, 100).replace(/[\\%_]/g, '\\$&')
    conditions.push(or(ilike(streamtubeVideos.title, `%${term}%`), ilike(streamtubeVideos.description, `%${term}%`))!)
  }
  if (category) conditions.push(eq(streamtubeVideos.category, category))
  if (channelId) conditions.push(eq(streamtubeVideos.channelId, channelId))
  if (excludeId) conditions.push(ne(streamtubeVideos.id, excludeId))

  const rows = await db
    .select({ video: streamtubeVideos, channel: streamtubeChannels })
    .from(streamtubeVideos)
    .innerJoin(streamtubeChannels, eq(streamtubeVideos.channelId, streamtubeChannels.id))
    .where(and(...conditions))
    .orderBy(desc(streamtubeVideos.createdAt))
    .limit(Math.min(Math.max(limit, 1), 48))

  return rows.map(toVideo)
}

export async function getUploadedVideo(id: string) {
  const [row] = await db
    .select({ video: streamtubeVideos, channel: streamtubeChannels })
    .from(streamtubeVideos)
    .innerJoin(streamtubeChannels, eq(streamtubeVideos.channelId, streamtubeChannels.id))
    .where(and(eq(streamtubeVideos.id, id), eq(streamtubeVideos.visibility, 'public')))
    .limit(1)
  return row ? toVideo(row) : undefined
}

export async function getChannelByUserId(userId: string) {
  const [channel] = await db
    .select()
    .from(streamtubeChannels)
    .where(eq(streamtubeChannels.userId, userId))
    .limit(1)
  return channel
}

export async function getChannelById(id: string) {
  const [channel] = await db
    .select()
    .from(streamtubeChannels)
    .where(eq(streamtubeChannels.id, id))
    .limit(1)
  return channel
}

export async function getUserVideos(userId: string) {
  const rows = await db
    .select({ video: streamtubeVideos, channel: streamtubeChannels })
    .from(streamtubeVideos)
    .innerJoin(streamtubeChannels, eq(streamtubeVideos.channelId, streamtubeChannels.id))
    .where(eq(streamtubeVideos.userId, userId))
    .orderBy(desc(streamtubeVideos.createdAt))
    .limit(100)
  return rows.map(toVideo)
}

export async function getWatchHistory(userId: string): Promise<WatchHistoryEntry[]> {
  return db
    .select({
      id: streamtubeWatchHistory.id,
      videoId: streamtubeWatchHistory.videoId,
      videoType: streamtubeWatchHistory.videoType,
      title: streamtubeWatchHistory.title,
      thumbnailUrl: streamtubeWatchHistory.thumbnailUrl,
      watchedAt: streamtubeWatchHistory.watchedAt,
    })
    .from(streamtubeWatchHistory)
    .where(eq(streamtubeWatchHistory.userId, userId))
    .orderBy(desc(streamtubeWatchHistory.watchedAt))
    .limit(100)
}

export async function recordWatchHistory(userId: string, video: Video) {
  await db.insert(streamtubeWatchHistory).values({
    id: randomUUID(),
    userId,
    videoId: video.id,
    videoType: video.source === 'uploaded' ? 'uploaded' : 'youtube',
    title: video.title,
    thumbnailUrl: video.thumbnail || null,
  })
}

export function toChannelAvatar(channel: { id: string; name: string; image: string | null }): Channel {
  return {
    id: channel.id,
    name: channel.name,
    avatarColor: 'bg-brand',
    image: channel.image ?? undefined,
  }
}

import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { VideoGrid } from '@/components/video-grid'
import { ChannelAvatar } from '@/components/channel-avatar'
import { getChannelById, getPublicVideos, toChannelAvatar } from '@/lib/videos'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const channel = await getChannelById(id)
  return { title: channel ? `${channel.name} — StreamTube` : 'Channel — StreamTube' }
}

export default async function ChannelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const channel = await getChannelById(id)
  if (!channel) notFound()
  const videos = await getPublicVideos({ channelId: channel.id, limit: 48 })
  const avatar = toChannelAvatar(channel)

  return (
    <div className="px-4 py-6">
      <section className="mx-auto mb-8 flex max-w-5xl flex-col items-center gap-5 rounded-2xl border border-border bg-card px-5 py-8 text-center sm:flex-row sm:text-left">
        {channel.image ? (
          <Image src={channel.image} alt={`${channel.name} channel photo`} width={112} height={112} className="size-24 rounded-full object-cover sm:size-28" />
        ) : (
          <ChannelAvatar channel={avatar} className="size-24 text-3xl sm:size-28" />
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">StreamTube channel</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{channel.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{videos.length} {videos.length === 1 ? 'video' : 'videos'}</p>
        </div>
      </section>
      {videos.length ? <VideoGrid videos={videos} /> : <p className="py-12 text-center text-muted-foreground">This channel has not published any videos yet.</p>}
    </div>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { VideoGrid } from '@/components/video-grid'
import { getSession } from '@/lib/auth-utils'
import { getUserVideos } from '@/lib/videos'

export const metadata: Metadata = { title: 'Your videos — StreamTube' }

export default async function YourVideosPage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in')
  const videos = await getUserVideos(session.user.id)

  return (
    <div className="px-4 py-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Creator studio</p>
          <h1 className="mt-2 text-2xl font-bold">Your videos</h1>
        </div>
        <Link href="/upload" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:opacity-90">Upload a video</Link>
      </div>
      {videos.length ? (
        <VideoGrid videos={videos} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">Your channel starts here</h2>
          <p className="mt-2 text-sm text-muted-foreground">Upload your first video and it will appear in this library.</p>
          <Link href="/upload" className="mt-5 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:opacity-90">Upload video</Link>
        </div>
      )}
    </div>
  )
}

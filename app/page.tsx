import Link from 'next/link'
import { SearchX } from 'lucide-react'
import { categories, type Video } from '@/lib/data'
import { getPublicVideos } from '@/lib/videos'
import { searchYouTubeVideos, YouTubeApiError } from '@/lib/youtube'
import { CategoryChips } from '@/components/category-chips'
import { FeaturedVideo } from '@/components/featured-video'
import { VideoGrid } from '@/components/video-grid'
import { YouTubeError } from '@/components/youtube-error'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>
}) {
  const { q, category } = await searchParams
  const categoryLabel = categories.find((c) => c.slug === category)?.label
  const [youtubeResult, uploadsResult] = await Promise.allSettled([
    searchYouTubeVideos({ q, category }),
    getPublicVideos({ q, category, limit: 24 }),
  ])
  const youtubeVideos = youtubeResult.status === 'fulfilled' ? youtubeResult.value : []
  const uploadedVideos = uploadsResult.status === 'fulfilled' ? uploadsResult.value : []
  const errorMessage = youtubeResult.status === 'rejected'
    ? youtubeResult.reason instanceof YouTubeApiError
      ? youtubeResult.reason.message
      : 'Videos could not load right now. Please try again later.'
    : undefined

  const isLandingPage = !q?.trim() && !category
  const featuredVideo = isLandingPage ? youtubeVideos[0] : undefined
  const videos: Video[] = [
    ...uploadedVideos,
    ...(featuredVideo ? youtubeVideos.slice(1) : youtubeVideos),
  ]

  return (
    <div className="px-4 pb-8">
      <CategoryChips active={category} />
      <h1 className="sr-only">{q ? `Search results for ${q}` : categoryLabel ?? 'Home'}</h1>
      {errorMessage && videos.length === 0 ? (
        <YouTubeError message={errorMessage} />
      ) : (
        <>
          {featuredVideo && <FeaturedVideo video={featuredVideo} />}
          {q && (
            <p className="mb-4 text-sm text-muted-foreground">
              {videos.length} {videos.length === 1 ? 'result' : 'results'} for{' '}
              <span className="font-medium text-foreground">{`"${q}"`}</span>
            </p>
          )}
          {videos.length > 0 ? (
            <div className="pt-2">
              <VideoGrid videos={videos} />
            </div>
          ) : featuredVideo ? null : (
            <div className="flex flex-col items-center gap-3 py-24 text-center">
              <SearchX className="size-12 text-muted-foreground" aria-hidden="true" />
              <p className="text-lg font-semibold">No videos found</p>
              <p className="text-sm text-muted-foreground">Try different keywords or browse another category.</p>
              <Link href="/" className="mt-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium hover:bg-accent">
                Back to Home
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  )
}

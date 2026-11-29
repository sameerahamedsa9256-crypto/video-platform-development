import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Film } from 'lucide-react'
import { getSession } from '@/lib/auth-utils'
import { getWatchHistory } from '@/lib/videos'

export const metadata: Metadata = { title: 'History — StreamTube' }

export default async function HistoryPage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in')
  const history = await getWatchHistory(session.user.id)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Your library</p>
      <h1 className="mt-2 text-2xl font-bold">Watch history</h1>
      <p className="mt-2 text-sm text-muted-foreground">Videos you have recently watched.</p>
      {history.length ? (
        <ul className="mt-6 flex flex-col gap-4">
          {history.map((item) => (
            <li key={item.id}>
              <Link href={`/watch/${item.videoId}`} className="group flex gap-4 rounded-xl p-2 transition-colors hover:bg-accent">
                <span className="relative flex aspect-video w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted sm:w-56">
                  {item.thumbnailUrl ? (
                    <Image src={item.thumbnailUrl} alt="" fill sizes="(min-width: 640px) 224px, 160px" className="object-cover" />
                  ) : (
                    <Film className="size-8 text-muted-foreground" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 self-center">
                  <span className="line-clamp-2 font-semibold group-hover:underline">{item.title}</span>
                  <span className="mt-2 block text-sm text-muted-foreground">Watched {item.watchedAt.toLocaleDateString()}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">Your history is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">Videos you watch while signed in will appear here.</p>
          <Link href="/" className="mt-5 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:opacity-90">Explore videos</Link>
        </div>
      )}
    </div>
  )
}

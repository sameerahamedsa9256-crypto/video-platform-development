import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { UploadForm } from '@/components/upload-form'
import { getSession } from '@/lib/auth-utils'
import { getChannelByUserId } from '@/lib/videos'

export const metadata: Metadata = { title: 'Upload a video — StreamTube' }

export default async function UploadPage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in')

  const channel = await getChannelByUserId(session.user.id)
  if (!channel) redirect('/channel/create')

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Creator studio</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Upload a video</h1>
      <p className="mt-2 text-muted-foreground">Your video will be published publicly on your channel.</p>
      <section className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-8">
        <UploadForm userId={session.user.id} />
      </section>
    </div>
  )
}

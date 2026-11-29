import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ChannelForm } from '@/components/channel-form'
import { getSession } from '@/lib/auth-utils'
import { getChannelByUserId } from '@/lib/videos'

export const metadata: Metadata = { title: 'Create your channel — StreamTube' }

export default async function CreateChannelPage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in')

  const channel = await getChannelByUserId(session.user.id)
  if (channel) redirect(`/channel/${channel.id}`)

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Creator setup</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Create your channel</h1>
      <p className="mt-2 text-muted-foreground">Choose a name and optional photo before sharing your first video.</p>
      <section className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-8">
        <ChannelForm userId={session.user.id} />
      </section>
    </div>
  )
}

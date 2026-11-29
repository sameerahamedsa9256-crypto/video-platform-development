import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/profile-form'
import { getSession } from '@/lib/auth-utils'

export const metadata: Metadata = { title: 'Your profile — StreamTube' }

export default async function ProfilePage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in')

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">Account</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Your profile</h1>
      <p className="mt-2 text-muted-foreground">Manage your StreamTube identity and profile photo.</p>
      <section className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-8" aria-label="Profile details">
        <ProfileForm userId={session.user.id} initialName={session.user.name} initialImage={session.user.image ?? null} />
      </section>
    </div>
  )
}

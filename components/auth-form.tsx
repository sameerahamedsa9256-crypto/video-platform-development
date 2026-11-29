'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const isSignUp = mode === 'sign-up'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        setError('We could not complete that request. Check your details and try again.')
        return
      }

      router.replace('/')
      router.refresh()
    } catch {
      setError('We could not complete that request. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-lg items-center justify-center px-4 py-4 sm:py-12">
      <section className="w-full rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-8" aria-labelledby="auth-title">
        <div className="mb-4 flex flex-col items-center gap-3 text-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand">StreamTube 2.0</p>
            <h1 id="auth-title" className="text-2xl font-bold tracking-tight">
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-2 hidden text-sm text-muted-foreground sm:block">
              {isSignUp ? 'Join the community and start your channel.' : 'Sign in to continue watching.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:gap-3">
          {isSignUp && (
            <label className="grid gap-2 text-sm font-medium">
              Name
              <input
                autoComplete="name"
                className="h-10 rounded-lg border border-input bg-background px-3 font-normal outline-none ring-brand focus-visible:ring-2 sm:h-11"
                maxLength={60}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
          )}
          <label className="grid gap-2 text-sm font-medium">
            Email
            <input
              autoComplete="email"
              className="h-10 rounded-lg border border-input bg-background px-3 font-normal outline-none ring-brand focus-visible:ring-2 sm:h-11"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Password
            <input
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              className="h-10 rounded-lg border border-input bg-background px-3 font-normal outline-none ring-brand focus-visible:ring-2 sm:h-11"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          <button
            className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={pending}
            type="submit"
          >
            {pending ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {isSignUp ? 'Already have an account?' : 'New to StreamTube?'}{' '}
          <Link className="font-semibold text-foreground underline-offset-4 hover:underline" href={isSignUp ? '/sign-in' : '/sign-up'}>
            {isSignUp ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </div>
  )
}

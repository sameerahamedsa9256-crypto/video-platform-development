'use client'

import { useState, type FormEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Menu, Mic, Search, Video } from 'lucide-react'
import { authClient, useSession } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { useApp } from '@/components/app-provider'

export function Header() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { toggleSidebarExpanded, setDrawerOpen } = useApp()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [mobileSearch, setMobileSearch] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const { data: session } = useSession()
  const user = session?.user

  function onMenu() {
    if (!pathname.startsWith('/watch') && window.matchMedia('(min-width: 1024px)').matches) toggleSidebarExpanded()
    else setDrawerOpen(true)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const q = query.trim()
    setMobileSearch(false)
    router.push(q ? `/?q=${encodeURIComponent(q)}` : '/')
  }

  const searchForm = (
    <form onSubmit={onSubmit} role="search" className="flex w-full max-w-xl items-center">
      <label htmlFor="search" className="sr-only">
        Search videos
      </label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search"
        autoFocus={mobileSearch}
        className="h-10 w-full min-w-0 rounded-l-full border border-border bg-background px-4 text-sm outline-none focus:border-brand"
      />
      <button
        type="submit"
        aria-label="Search"
        className="flex h-10 w-16 shrink-0 items-center justify-center rounded-r-full border border-l-0 border-border bg-secondary hover:bg-accent"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
    </form>
  )

  if (mobileSearch) {
    return (
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 bg-background px-2 md:hidden">
        <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setMobileSearch(false)} aria-label="Close search">
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Button>
        {searchForm}
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-1 bg-background px-2 sm:gap-4 sm:px-4">
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="ghost" size="icon" className="rounded-full" onClick={onMenu} aria-label="Toggle navigation menu">
          <Menu className="size-5" aria-hidden="true" />
        </Button>
        <Logo />
      </div>

      <div className="hidden flex-1 items-center justify-center gap-2 md:flex">
        {searchForm}
        <Button variant="secondary" size="icon" className="size-10 rounded-full" aria-label="Search with your voice">
          <Mic className="size-5" aria-hidden="true" />
        </Button>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="icon" className="rounded-full md:hidden" onClick={() => setMobileSearch(true)} aria-label="Open search">
          <Search className="size-5" aria-hidden="true" />
        </Button>
        <Link href="/upload" aria-label="Upload a video" className="flex size-9 items-center justify-center rounded-full hover:bg-accent sm:hidden">
          <Video className="size-5" aria-hidden="true" />
        </Link>
        <Link href="/upload" className="hidden h-9 items-center gap-2 rounded-full bg-secondary px-3 text-sm font-medium hover:bg-accent sm:inline-flex">
          <Video className="size-4" aria-hidden="true" />
          Upload
        </Link>
        <ThemeToggle />
        {user ? (
          <div className="relative ml-1">
            <button
              type="button"
              aria-label="Open account menu"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((open) => !open)}
              className="relative flex size-8 items-center justify-center overflow-hidden rounded-full bg-brand text-sm font-semibold text-white"
            >
              {user.image ? (
                <Image src={user.image} alt="" fill sizes="32px" className="object-cover" />
              ) : (
                user.name.slice(0, 1).toUpperCase()
              )}
            </button>
            {accountOpen && (
              <div className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
                <div className="border-b border-border px-3 py-2">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <Link href="/profile" onClick={() => setAccountOpen(false)} className="mt-1 block rounded-lg px-3 py-2 text-sm hover:bg-accent">Your profile</Link>
                <Link href="/channel/create" onClick={() => setAccountOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-accent">Your channel</Link>
                <Link href="/videos" onClick={() => setAccountOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-accent">Your videos</Link>
                <button
                  type="button"
                  onClick={async () => {
                    await authClient.signOut()
                    setAccountOpen(false)
                    router.replace('/sign-in')
                    router.refresh()
                  }}
                  className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-accent"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link href="/sign-in" aria-label="Sign in" className="ml-1 flex size-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white sm:hidden">
              S
            </Link>
            <Link href="/sign-in" className="ml-1 hidden rounded-full bg-brand px-3 py-2 text-xs font-semibold text-white hover:opacity-90 sm:inline-flex sm:text-sm">
              Sign in
            </Link>
          </>
        )}
      </div>
    </header>
  )
}

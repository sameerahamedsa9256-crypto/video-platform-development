'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { upload } from '@vercel/blob/client'
import { createChannelAction } from '@/app/actions/account'

function safeFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
}

export function ChannelForm({ userId }: { userId: string }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    try {
      let image = ''
      if (file) {
        const blob = await upload(`${userId}/channels/${safeFileName(file.name)}`, file, {
          access: 'public',
          handleUploadUrl: '/api/blob/upload',
        })
        image = blob.url
      }

      const result = await createChannelAction({ name, image })
      if (result.error) {
        setMessage(result.error)
        return
      }
      if (result.channelId) {
        router.push(`/channel/${result.channelId}`)
        router.refresh()
      }
    } catch {
      setMessage('Your channel could not be created. Check the photo and try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <label className="grid gap-2 text-sm font-medium">
        Channel name
        <input
          className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-brand"
          maxLength={50}
          minLength={2}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Channel photo <span className="font-normal text-muted-foreground">Optional · square image recommended</span>
        <input
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-foreground"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          type="file"
        />
      </label>
      <p className="text-sm text-muted-foreground">Your channel is where your videos and profile are collected.</p>
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
      <button className="h-11 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">
        {pending ? 'Creating…' : 'Create channel'}
      </button>
    </form>
  )
}

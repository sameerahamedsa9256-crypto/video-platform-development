'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { upload } from '@vercel/blob/client'
import { updateProfileAction } from '@/app/actions/account'

function safeFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
}

export function ProfileForm({ userId, initialName, initialImage }: { userId: string; initialName: string; initialImage: string | null }) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [image, setImage] = useState(initialImage ?? '')
  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    try {
      let imageUrl = image
      if (file) {
        const blob = await upload(`${userId}/profile/${safeFileName(file.name)}`, file, {
          access: 'public',
          handleUploadUrl: '/api/blob/upload',
        })
        imageUrl = blob.url
        setImage(blob.url)
        setFile(null)
      }

      const result = await updateProfileAction({ name, image: imageUrl })
      if (result.error) {
        setMessage(result.error)
        return
      }
      setMessage('Profile saved.')
      router.refresh()
    } catch {
      setMessage('Your profile could not be saved. Check the photo and try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <div className="flex items-center gap-4">
        {image ? (
          <Image src={image} alt="Current profile photo" width={64} height={64} className="size-16 rounded-full border border-border object-cover" />
        ) : (
          <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-brand text-xl font-semibold text-white">
            {name.slice(0, 1).toUpperCase() || 'S'}
          </span>
        )}
        <label className="grid gap-1 text-sm font-medium">
          Profile photo
          <input
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="max-w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-foreground"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            type="file"
          />
        </label>
      </div>

      <label className="grid gap-2 text-sm font-medium">
        Display name
        <input
          className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-brand"
          maxLength={60}
          minLength={2}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </label>

      {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
      <button className="h-11 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">
        {pending ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  )
}

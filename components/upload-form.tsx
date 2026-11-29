'use client'

import { upload } from '@vercel/blob/client'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { categories } from '@/lib/data'
import { publishVideoAction } from '@/app/actions/videos'

function safeFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
}

export function UploadForm({ userId }: { userId: string }) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<string>(categories[0]?.slug ?? 'music')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    if (!videoFile) {
      setMessage('Choose a video file to upload.')
      return
    }
    if (videoFile.size > 1024 * 1024 * 1024) {
      setMessage('Videos must be 1 GB or smaller.')
      return
    }
    if (!videoFile.type.startsWith('video/')) {
      setMessage('Choose an MP4, WebM, MOV, or Ogg video.')
      return
    }
    if (thumbnailFile && thumbnailFile.size > 5 * 1024 * 1024) {
      setMessage('Thumbnails must be 5 MB or smaller.')
      return
    }

    setPending(true)
    try {
      setMessage('Uploading video… keep this page open until the upload finishes.')
      const videoBlob = await upload(`${userId}/videos/${safeFileName(videoFile.name)}`, videoFile, {
        access: 'public',
        handleUploadUrl: '/api/blob/upload',
      })

      let thumbnailUrl = ''
      if (thumbnailFile) {
        setMessage('Uploading thumbnail…')
        const thumbnailBlob = await upload(`${userId}/thumbnails/${safeFileName(thumbnailFile.name)}`, thumbnailFile, {
          access: 'public',
          handleUploadUrl: '/api/blob/upload',
        })
        thumbnailUrl = thumbnailBlob.url
      }

      setMessage('Publishing video…')
      const result = await publishVideoAction({
        title,
        description,
        category,
        videoUrl: videoBlob.url,
        thumbnailUrl,
      })
      if (result.error) {
        setMessage(result.error)
        return
      }
      if (result.videoId) {
        router.push(`/watch/${result.videoId}`)
        router.refresh()
      }
    } catch {
      setMessage('The upload did not finish. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <label className="grid gap-2 text-sm font-medium">
        Video title
        <input
          className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-brand"
          maxLength={120}
          minLength={3}
          onChange={(event) => setTitle(event.target.value)}
          required
          value={title}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Description <span className="font-normal text-muted-foreground">Optional · up to 5,000 characters</span>
        <textarea
          className="min-h-28 resize-y rounded-lg border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-brand"
          maxLength={5000}
          onChange={(event) => setDescription(event.target.value)}
          value={description}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Category
        <select
          className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-brand"
          onChange={(event) => setCategory(event.target.value)}
          value={category}
        >
          {categories.map((item) => <option key={item.slug} value={item.slug}>{item.label}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Video file <span className="font-normal text-muted-foreground">MP4, WebM, MOV, or Ogg · max 1 GB</span>
        <input
          accept="video/mp4,video/webm,video/quicktime,video/ogg"
          className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-foreground"
          onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)}
          required
          type="file"
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Thumbnail <span className="font-normal text-muted-foreground">Optional · JPEG, PNG, WebP, or AVIF · max 5 MB</span>
        <input
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-foreground"
          onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)}
          type="file"
        />
      </label>
      {message && <p aria-live="polite" className="text-sm text-muted-foreground">{message}</p>}
      <button className="h-11 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" disabled={pending} type="submit">
        {pending ? 'Working…' : 'Publish video'}
      </button>
    </form>
  )
}

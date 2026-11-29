'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { streamtubeChannels, user } from '@/lib/db/schema'
import { getSession } from '@/lib/auth-utils'
import { isOwnedPublicBlobUrl } from '@/lib/blob-security'

export async function updateProfileAction(input: { name: string; image: string }) {
  const session = await getSession()
  if (!session?.user) return { error: 'Please sign in to update your profile.' }

  const name = input.name.trim()
  const image = input.image.trim()
  if (name.length < 2 || name.length > 60) return { error: 'Enter a name between 2 and 60 characters.' }
  const [currentUser] = await db.select({ image: user.image }).from(user).where(eq(user.id, session.user.id)).limit(1)
  if (image && image !== currentUser?.image && !isOwnedPublicBlobUrl(image, session.user.id, 'profile')) {
    return { error: 'Choose a profile image uploaded to your account.' }
  }

  await db.update(user)
    .set({ name, image: image || null, updatedAt: new Date() })
    .where(eq(user.id, session.user.id))
  revalidatePath('/', 'layout')
  return { success: true }
}

export async function createChannelAction(input: { name: string; image: string }) {
  const session = await getSession()
  if (!session?.user) return { error: 'Please sign in to create a channel.' }

  const name = input.name.trim()
  const image = input.image.trim()
  if (name.length < 2 || name.length > 50) return { error: 'Enter a channel name between 2 and 50 characters.' }
  if (image && !isOwnedPublicBlobUrl(image, session.user.id, 'channels')) {
    return { error: 'Choose a channel photo uploaded to your account.' }
  }

  const [existing] = await db.select({ id: streamtubeChannels.id })
    .from(streamtubeChannels)
    .where(eq(streamtubeChannels.userId, session.user.id))
    .limit(1)
  if (existing) return { channelId: existing.id }

  const channelId = randomUUID()
  try {
    await db.insert(streamtubeChannels).values({
      id: channelId,
      userId: session.user.id,
      name,
      image: image || null,
      updatedAt: new Date(),
    })
  } catch {
    const [created] = await db.select({ id: streamtubeChannels.id })
      .from(streamtubeChannels)
      .where(eq(streamtubeChannels.userId, session.user.id))
      .limit(1)
    if (created) return { channelId: created.id }
    return { error: 'Your channel could not be created. Please try again.' }
  }

  revalidatePath('/')
  return { channelId }
}

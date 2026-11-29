import { boolean, index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
}, (table) => [index('session_user_id_idx').on(table.userId)])

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (table) => [index('account_user_id_idx').on(table.userId)])

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
}, (table) => [index('verification_identifier_idx').on(table.identifier)])

export const streamtubeChannels = pgTable('streamtube_channels', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().unique(),
  name: text('name').notNull(),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const streamtubeVideos = pgTable('streamtube_videos', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  channelId: text('channelId').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  videoUrl: text('videoUrl').notNull(),
  thumbnailUrl: text('thumbnailUrl'),
  category: text('category').notNull().default('music'),
  visibility: text('visibility').notNull().default('public'),
  views: integer('views').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
}, (table) => [
  index('streamtube_videos_created_at_idx').on(table.createdAt),
  index('streamtube_videos_user_id_idx').on(table.userId),
  index('streamtube_videos_channel_id_idx').on(table.channelId),
])

export const streamtubeWatchHistory = pgTable('streamtube_watch_history', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  videoId: text('videoId').notNull(),
  videoType: text('videoType').notNull(),
  title: text('title').notNull(),
  thumbnailUrl: text('thumbnailUrl'),
  watchedAt: timestamp('watchedAt').notNull().defaultNow(),
}, (table) => [index('streamtube_watch_history_user_id_idx').on(table.userId, table.watchedAt)])

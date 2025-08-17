import { sql } from 'drizzle-orm';
import { text, integer, sqliteTable } from 'drizzle-orm/sqlite-core';

export const messages = sqliteTable('messages', {
  id: integer('id').primaryKey(),
  content: text('content').notNull(),
  chatId: text('chatId').notNull(),
  messageId: text('messageId').notNull(),
  role: text('type', { enum: ['assistant', 'user'] }),
  metadata: text('metadata', {
    mode: 'json',
  }),
});

interface File {
  name: string;
  fileId: string;
}

export const chats = sqliteTable('chats', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  createdAt: text('createdAt').notNull(),
  focusMode: text('focusMode').notNull(),
  files: text('files', { mode: 'json' })
    .$type<File[]>()
    .default(sql`'[]'`),
});

// Job search tracking
export const jobSearches = sqliteTable('job_searches', {
  id: integer('id').primaryKey(),
  searchId: text('searchId').notNull(),
  query: text('query').notNull(),
  filters: text('filters', { mode: 'json' }),
  resultsCount: integer('resultsCount').notNull(),
  createdAt: text('createdAt').notNull(),
  focusMode: text('focusMode').notNull(),
  userId: text('userId'), // optional user tracking
});

export const jobApplications = sqliteTable('job_applications', {
  id: integer('id').primaryKey(),
  jobId: text('jobId').notNull(),
  userId: text('userId').notNull(),
  status: text('status', { enum: ['applied', 'saved', 'viewed'] }),
  appliedAt: text('appliedAt').notNull(),
  metadata: text('metadata', { mode: 'json' }),
});

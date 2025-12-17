import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
import { users } from "./models/auth";

export const skillCategories = [
  "design",
  "development", 
  "video-editing",
  "freelancing",
  "marketing",
  "business",
  "photography",
  "music",
  "writing",
  "data-science"
] as const;

export const skillLevels = ["beginner", "intermediate", "advanced"] as const;

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url"),
  videoUrl: text("video_url"),
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  category: text("category").notNull(),
  skillLevel: text("skill_level").notNull().default("beginner"),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  pricePerMinute: real("price_per_minute").notNull().default(0.05),
  freePreviewMinutes: integer("free_preview_minutes").default(3),
  chapters: text("chapters"), // JSON string of chapter timestamps
  notes: text("notes"),
  isVerified: boolean("is_verified").default(false),
  totalViews: integer("total_views").default(0),
  totalWatchMinutes: integer("total_watch_minutes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_videos_creator").on(table.creatorId),
  index("idx_videos_category").on(table.category),
]);

export const videosRelations = relations(videos, ({ one, many }) => ({
  creator: one(users, {
    fields: [videos.creatorId],
    references: [users.id],
  }),
  comments: many(comments),
  watchHistory: many(watchHistory),
}));

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  rating: integer("rating"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_comments_video").on(table.videoId),
  index("idx_comments_user").on(table.userId),
]);

export const commentsRelations = relations(comments, ({ one }) => ({
  video: one(videos, {
    fields: [comments.videoId],
    references: [videos.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
}));

export const playlists = pgTable("playlists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_playlists_user").on(table.userId),
]);

export const playlistsRelations = relations(playlists, ({ one, many }) => ({
  user: one(users, {
    fields: [playlists.userId],
    references: [users.id],
  }),
  videos: many(playlistVideos),
}));

export const playlistVideos = pgTable("playlist_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playlistId: varchar("playlist_id").notNull().references(() => playlists.id),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  order: integer("order").default(0),
  addedAt: timestamp("added_at").defaultNow(),
});

export const playlistVideosRelations = relations(playlistVideos, ({ one }) => ({
  playlist: one(playlists, {
    fields: [playlistVideos.playlistId],
    references: [playlists.id],
  }),
  video: one(videos, {
    fields: [playlistVideos.videoId],
    references: [videos.id],
  }),
}));

export const watchHistory = pgTable("watch_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  watchedMinutes: integer("watched_minutes").default(0),
  totalCost: real("total_cost").default(0),
  isCompleted: boolean("is_completed").default(false),
  lastWatchedAt: timestamp("last_watched_at").defaultNow(),
  bookmarks: text("bookmarks"),
}, (table) => [
  index("idx_watch_history_user").on(table.userId),
  index("idx_watch_history_video").on(table.videoId),
  index("idx_watch_history_user_video").on(table.userId, table.videoId),
]);

export const watchHistoryRelations = relations(watchHistory, ({ one }) => ({
  user: one(users, {
    fields: [watchHistory.userId],
    references: [users.id],
  }),
  video: one(videos, {
    fields: [watchHistory.videoId],
    references: [videos.id],
  }),
}));

export const savedVideos = pgTable("saved_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  videoId: varchar("video_id").notNull().references(() => videos.id),
  savedAt: timestamp("saved_at").defaultNow(),
}, (table) => [
  index("idx_saved_videos_user").on(table.userId),
  index("idx_saved_videos_user_video").on(table.userId, table.videoId),
]);

export const savedVideosRelations = relations(savedVideos, ({ one }) => ({
  user: one(users, {
    fields: [savedVideos.userId],
    references: [users.id],
  }),
  video: one(videos, {
    fields: [savedVideos.videoId],
    references: [videos.id],
  }),
}));

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  role: text("role").notNull().default("viewer"), // "viewer" or "creator"
  bio: text("bio"),
  skillInterests: text("skill_interests"), // JSON array of categories
  portfolioUrl: text("portfolio_url"),
  isVerifiedCreator: boolean("is_verified_creator").default(false),
  totalEarnings: real("total_earnings").default(0),
  walletBalance: real("wallet_balance").default(0),
  language: text("language").default("en"),
});

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertVideoSchema = createInsertSchema(videos).omit({
  id: true,
  createdAt: true,
  totalViews: true,
  totalWatchMinutes: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertPlaylistSchema = createInsertSchema(playlists).omit({
  id: true,
  createdAt: true,
});

export const insertPlaylistVideoSchema = createInsertSchema(playlistVideos).omit({
  id: true,
  addedAt: true,
});

export const insertWatchHistorySchema = createInsertSchema(watchHistory).omit({
  id: true,
  lastWatchedAt: true,
});

export const insertSavedVideoSchema = createInsertSchema(savedVideos).omit({
  id: true,
  savedAt: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
});

// Types
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videos.$inferSelect;

export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;
export type Playlist = typeof playlists.$inferSelect;

export type InsertPlaylistVideo = z.infer<typeof insertPlaylistVideoSchema>;
export type PlaylistVideo = typeof playlistVideos.$inferSelect;

export type InsertWatchHistory = z.infer<typeof insertWatchHistorySchema>;
export type WatchHistory = typeof watchHistory.$inferSelect;

export type InsertSavedVideo = z.infer<typeof insertSavedVideoSchema>;
export type SavedVideo = typeof savedVideos.$inferSelect;

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;

// Video with creator info
export type VideoWithCreator = Video & {
  creator: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
};

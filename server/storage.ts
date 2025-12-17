import { 
  users, 
  videos, 
  comments, 
  playlists, 
  playlistVideos,
  watchHistory,
  savedVideos,
  userProfiles,
  type User, 
  type Video,
  type Comment,
  type Playlist,
  type PlaylistVideo,
  type WatchHistory,
  type SavedVideo,
  type UserProfile,
  type InsertVideo,
  type InsertComment,
  type InsertPlaylist,
  type InsertPlaylistVideo,
  type InsertWatchHistory,
  type InsertSavedVideo,
  type InsertUserProfile,
  type VideoWithCreator,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, ilike, gte, lte, sql, type SQL } from "drizzle-orm";

export interface IStorage {
  // Videos
  getVideos(filters?: {
    category?: string;
    skillLevel?: string;
    minDuration?: number;
    maxDuration?: number;
    search?: string;
    creatorId?: string;
  }): Promise<VideoWithCreator[]>;
  getVideo(id: string): Promise<VideoWithCreator | undefined>;
  getVideosByCreator(creatorId: string): Promise<VideoWithCreator[]>;
  createVideo(video: InsertVideo): Promise<Video>;
  updateVideo(id: string, data: Partial<InsertVideo>): Promise<Video | undefined>;
  deleteVideo(id: string): Promise<void>;
  incrementVideoViews(id: string): Promise<void>;
  incrementVideoWatchMinutes(id: string, minutes: number): Promise<void>;

  // Comments
  getCommentsByVideo(videoId: string): Promise<(Comment & { user: Pick<User, 'id' | 'firstName' | 'lastName' | 'profileImageUrl'> })[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<void>;

  // Playlists
  getPlaylistsByUser(userId: string): Promise<Playlist[]>;
  getPlaylist(id: string): Promise<Playlist | undefined>;
  createPlaylist(playlist: InsertPlaylist): Promise<Playlist>;
  deletePlaylist(id: string): Promise<void>;
  addVideoToPlaylist(data: InsertPlaylistVideo): Promise<PlaylistVideo>;
  removeVideoFromPlaylist(playlistId: string, videoId: string): Promise<void>;

  // Watch History
  getWatchHistoryByUser(userId: string): Promise<(WatchHistory & { video: VideoWithCreator })[]>;
  getWatchHistory(userId: string, videoId: string): Promise<WatchHistory | undefined>;
  upsertWatchHistory(data: InsertWatchHistory): Promise<WatchHistory>;

  // Saved Videos
  getSavedVideosByUser(userId: string): Promise<(SavedVideo & { video: VideoWithCreator })[]>;
  isVideoSaved(userId: string, videoId: string): Promise<boolean>;
  saveVideo(data: InsertSavedVideo): Promise<SavedVideo>;
  unsaveVideo(userId: string, videoId: string): Promise<void>;

  // User Profiles
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, data: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;

  // Creator Stats
  getCreatorStats(creatorId: string): Promise<{ totalEarnings: number; totalViews: number; totalWatchMinutes: number }>;
}

export class DatabaseStorage implements IStorage {
  // Videos
  async getVideos(filters?: {
    category?: string;
    skillLevel?: string;
    minDuration?: number;
    maxDuration?: number;
    search?: string;
    creatorId?: string;
  }): Promise<VideoWithCreator[]> {
    const conditions: SQL[] = [];
    
    if (filters?.category) {
      conditions.push(eq(videos.category, filters.category));
    }
    if (filters?.skillLevel) {
      conditions.push(eq(videos.skillLevel, filters.skillLevel));
    }
    if (filters?.minDuration) {
      conditions.push(sql`${videos.durationMinutes} >= ${filters.minDuration}`);
    }
    if (filters?.maxDuration) {
      conditions.push(sql`${videos.durationMinutes} <= ${filters.maxDuration}`);
    }
    if (filters?.search) {
      const searchPattern = `%${filters.search.toLowerCase()}%`;
      conditions.push(
        sql`(LOWER(${videos.title}) LIKE ${searchPattern} OR LOWER(${videos.description}) LIKE ${searchPattern})`
      );
    }
    if (filters?.creatorId) {
      conditions.push(eq(videos.creatorId, filters.creatorId));
    }

    const query = db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        thumbnailUrl: videos.thumbnailUrl,
        videoUrl: videos.videoUrl,
        creatorId: videos.creatorId,
        category: videos.category,
        skillLevel: videos.skillLevel,
        durationMinutes: videos.durationMinutes,
        pricePerMinute: videos.pricePerMinute,
        freePreviewMinutes: videos.freePreviewMinutes,
        chapters: videos.chapters,
        notes: videos.notes,
        isVerified: videos.isVerified,
        totalViews: videos.totalViews,
        totalWatchMinutes: videos.totalWatchMinutes,
        createdAt: videos.createdAt,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(videos)
      .leftJoin(users, eq(videos.creatorId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(videos.createdAt));

    const results = await query;
    
    return results.filter(r => r.creator !== null) as VideoWithCreator[];
  }

  async getVideo(id: string): Promise<VideoWithCreator | undefined> {
    const result = await db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        thumbnailUrl: videos.thumbnailUrl,
        videoUrl: videos.videoUrl,
        creatorId: videos.creatorId,
        category: videos.category,
        skillLevel: videos.skillLevel,
        durationMinutes: videos.durationMinutes,
        pricePerMinute: videos.pricePerMinute,
        freePreviewMinutes: videos.freePreviewMinutes,
        chapters: videos.chapters,
        notes: videos.notes,
        isVerified: videos.isVerified,
        totalViews: videos.totalViews,
        totalWatchMinutes: videos.totalWatchMinutes,
        createdAt: videos.createdAt,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(videos)
      .leftJoin(users, eq(videos.creatorId, users.id))
      .where(eq(videos.id, id));

    if (result.length === 0 || !result[0].creator) return undefined;
    return result[0] as VideoWithCreator;
  }

  async getVideosByCreator(creatorId: string): Promise<VideoWithCreator[]> {
    return this.getVideos({ creatorId });
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    const [created] = await db.insert(videos).values(video).returning();
    return created;
  }

  async updateVideo(id: string, data: Partial<InsertVideo>): Promise<Video | undefined> {
    const [updated] = await db.update(videos).set(data).where(eq(videos.id, id)).returning();
    return updated;
  }

  async deleteVideo(id: string): Promise<void> {
    await db.delete(videos).where(eq(videos.id, id));
  }

  async incrementVideoViews(id: string): Promise<void> {
    await db.update(videos)
      .set({ totalViews: sql`COALESCE(${videos.totalViews}, 0) + 1` })
      .where(eq(videos.id, id));
  }

  async incrementVideoWatchMinutes(id: string, minutes: number): Promise<void> {
    await db.update(videos)
      .set({ totalWatchMinutes: sql`COALESCE(${videos.totalWatchMinutes}, 0) + ${minutes}` })
      .where(eq(videos.id, id));
  }

  // Comments
  async getCommentsByVideo(videoId: string): Promise<(Comment & { user: Pick<User, 'id' | 'firstName' | 'lastName' | 'profileImageUrl'> })[]> {
    const result = await db
      .select({
        id: comments.id,
        videoId: comments.videoId,
        userId: comments.userId,
        content: comments.content,
        rating: comments.rating,
        createdAt: comments.createdAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.videoId, videoId))
      .orderBy(desc(comments.createdAt));

    return result.filter(r => r.user !== null) as any;
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [created] = await db.insert(comments).values(comment).returning();
    return created;
  }

  async deleteComment(id: string): Promise<void> {
    await db.delete(comments).where(eq(comments.id, id));
  }

  // Playlists
  async getPlaylistsByUser(userId: string): Promise<Playlist[]> {
    return db.select().from(playlists).where(eq(playlists.userId, userId)).orderBy(desc(playlists.createdAt));
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    const [playlist] = await db.select().from(playlists).where(eq(playlists.id, id));
    return playlist;
  }

  async createPlaylist(playlist: InsertPlaylist): Promise<Playlist> {
    const [created] = await db.insert(playlists).values(playlist).returning();
    return created;
  }

  async deletePlaylist(id: string): Promise<void> {
    await db.delete(playlists).where(eq(playlists.id, id));
  }

  async addVideoToPlaylist(data: InsertPlaylistVideo): Promise<PlaylistVideo> {
    const [created] = await db.insert(playlistVideos).values(data).returning();
    return created;
  }

  async removeVideoFromPlaylist(playlistId: string, videoId: string): Promise<void> {
    await db.delete(playlistVideos).where(
      and(
        eq(playlistVideos.playlistId, playlistId),
        eq(playlistVideos.videoId, videoId)
      )
    );
  }

  // Watch History
  async getWatchHistoryByUser(userId: string): Promise<(WatchHistory & { video: VideoWithCreator })[]> {
    const history = await db
      .select()
      .from(watchHistory)
      .where(eq(watchHistory.userId, userId))
      .orderBy(desc(watchHistory.lastWatchedAt));

    const results = await Promise.all(
      history.map(async (h) => {
        const video = await this.getVideo(h.videoId);
        if (!video) return null;
        return { ...h, video };
      })
    );

    return results.filter(r => r !== null) as any;
  }

  async getWatchHistory(userId: string, videoId: string): Promise<WatchHistory | undefined> {
    const [history] = await db
      .select()
      .from(watchHistory)
      .where(and(eq(watchHistory.userId, userId), eq(watchHistory.videoId, videoId)));
    return history;
  }

  async upsertWatchHistory(data: InsertWatchHistory): Promise<WatchHistory> {
    const existing = await this.getWatchHistory(data.userId, data.videoId);
    
    if (existing) {
      const [updated] = await db
        .update(watchHistory)
        .set({
          watchedMinutes: data.watchedMinutes,
          totalCost: data.totalCost,
          isCompleted: data.isCompleted,
          bookmarks: data.bookmarks,
          lastWatchedAt: new Date(),
        })
        .where(eq(watchHistory.id, existing.id))
        .returning();
      return updated;
    }

    const [created] = await db.insert(watchHistory).values(data).returning();
    return created;
  }

  // Saved Videos
  async getSavedVideosByUser(userId: string): Promise<(SavedVideo & { video: VideoWithCreator })[]> {
    const saved = await db
      .select()
      .from(savedVideos)
      .where(eq(savedVideos.userId, userId))
      .orderBy(desc(savedVideos.savedAt));

    const results = await Promise.all(
      saved.map(async (s) => {
        const video = await this.getVideo(s.videoId);
        if (!video) return null;
        return { ...s, video };
      })
    );

    return results.filter(r => r !== null) as any;
  }

  async isVideoSaved(userId: string, videoId: string): Promise<boolean> {
    const [saved] = await db
      .select()
      .from(savedVideos)
      .where(and(eq(savedVideos.userId, userId), eq(savedVideos.videoId, videoId)));
    return !!saved;
  }

  async saveVideo(data: InsertSavedVideo): Promise<SavedVideo> {
    const existing = await this.isVideoSaved(data.userId, data.videoId);
    if (existing) {
      const [saved] = await db
        .select()
        .from(savedVideos)
        .where(and(eq(savedVideos.userId, data.userId), eq(savedVideos.videoId, data.videoId)));
      return saved;
    }
    const [created] = await db.insert(savedVideos).values(data).returning();
    return created;
  }

  async unsaveVideo(userId: string, videoId: string): Promise<void> {
    await db
      .delete(savedVideos)
      .where(and(eq(savedVideos.userId, userId), eq(savedVideos.videoId, videoId)));
  }

  // User Profiles
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [created] = await db.insert(userProfiles).values(profile).returning();
    return created;
  }

  async updateUserProfile(userId: string, data: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const [updated] = await db
      .update(userProfiles)
      .set(data)
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Creator Stats
  async getCreatorStats(creatorId: string): Promise<{ totalEarnings: number; totalViews: number; totalWatchMinutes: number }> {
    const creatorVideos = await this.getVideosByCreator(creatorId);
    
    const totalViews = creatorVideos.reduce((sum, v) => sum + (v.totalViews || 0), 0);
    const totalWatchMinutes = creatorVideos.reduce((sum, v) => sum + (v.totalWatchMinutes || 0), 0);
    const totalEarnings = creatorVideos.reduce((sum, v) => {
      return sum + ((v.totalWatchMinutes || 0) * v.pricePerMinute);
    }, 0);

    return { totalEarnings, totalViews, totalWatchMinutes };
  }
}

export const storage = new DatabaseStorage();

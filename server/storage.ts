import {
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
import { memDb } from "./mem_db";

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

export class MemStorage implements IStorage {
  // Videos
  async getVideos(filters?: {
    category?: string;
    skillLevel?: string;
    minDuration?: number;
    maxDuration?: number;
    search?: string;
    creatorId?: string;
  }): Promise<VideoWithCreator[]> {
    let videos = Array.from(memDb.videos.values());

    if (filters) {
      if (filters.category) videos = videos.filter(v => v.category === filters.category);
      if (filters.skillLevel) videos = videos.filter(v => v.skillLevel === filters.skillLevel);
      if (filters.minDuration) videos = videos.filter(v => v.durationMinutes >= filters.minDuration!);
      if (filters.maxDuration) videos = videos.filter(v => v.durationMinutes <= filters.maxDuration!);
      if (filters.creatorId) videos = videos.filter(v => v.creatorId === filters.creatorId);
      if (filters.search) {
        const lower = filters.search.toLowerCase();
        videos = videos.filter(v => v.title.toLowerCase().includes(lower) || (v.description && v.description.toLowerCase().includes(lower)));
      }
    }

    // Sort by createdAt desc
    videos.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));

    // Join creator
    const results: VideoWithCreator[] = [];
    for (const v of videos) {
      const user = memDb.users.get(v.creatorId);
      if (user) {
        results.push({ ...v, creator: user });
      }
    }
    return results;
  }

  async getVideo(id: string): Promise<VideoWithCreator | undefined> {
    const video = memDb.videos.get(id);
    if (!video) return undefined;
    const user = memDb.users.get(video.creatorId);
    if (!user) return undefined;
    return { ...video, creator: user };
  }

  async getVideosByCreator(creatorId: string): Promise<VideoWithCreator[]> {
    return this.getVideos({ creatorId });
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    const id = Math.random().toString(36).substring(7);
    const newVideo: Video = {
      ...video,
      id,
      createdAt: new Date(),
      totalViews: 0,
      totalWatchMinutes: 0,
      skillLevel: video.skillLevel || "beginner",
      pricePerMinute: video.pricePerMinute || 0.05,
      durationMinutes: video.durationMinutes || 0,
      description: video.description || null,
      thumbnailUrl: video.thumbnailUrl || null,
      videoUrl: video.videoUrl || null,
      freePreviewMinutes: video.freePreviewMinutes || 3,
      chapters: video.chapters || null,
      notes: video.notes || null,
      isVerified: false,
    };
    memDb.videos.set(id, newVideo);
    return newVideo;
  }

  async updateVideo(id: string, data: Partial<InsertVideo>): Promise<Video | undefined> {
    const video = memDb.videos.get(id);
    if (!video) return undefined;
    const updated = { ...video, ...data };
    memDb.videos.set(id, updated);
    return updated;
  }

  async deleteVideo(id: string): Promise<void> {
    memDb.videos.delete(id);
  }

  async incrementVideoViews(id: string): Promise<void> {
    const video = memDb.videos.get(id);
    if (video) {
      video.totalViews = (video.totalViews || 0) + 1;
      memDb.videos.set(id, video);
    }
  }

  async incrementVideoWatchMinutes(id: string, minutes: number): Promise<void> {
    const video = memDb.videos.get(id);
    if (video) {
      video.totalWatchMinutes = (video.totalWatchMinutes || 0) + minutes;
      memDb.videos.set(id, video);
    }
  }

  // Comments
  async getCommentsByVideo(videoId: string): Promise<(Comment & { user: Pick<User, 'id' | 'firstName' | 'lastName' | 'profileImageUrl'> })[]> {
    const comments = Array.from(memDb.comments.values())
      .filter(c => c.videoId === videoId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));

    const results = [];
    for (const c of comments) {
      const user = memDb.users.get(c.userId);
      if (user) {
        results.push({
          ...c,
          user: { id: user.id, firstName: user.firstName, lastName: user.lastName, profileImageUrl: user.profileImageUrl }
        });
      }
    }
    return results;
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const id = Math.random().toString(36).substring(7);
    const newComment: Comment = {
      ...comment,
      id,
      createdAt: new Date(),
      rating: comment.rating || null
    };
    memDb.comments.set(id, newComment);
    return newComment;
  }

  async deleteComment(id: string): Promise<void> {
    memDb.comments.delete(id);
  }

  // Playlists
  async getPlaylistsByUser(userId: string): Promise<Playlist[]> {
    return Array.from(memDb.playlists.values())
      .filter(p => p.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    return memDb.playlists.get(id);
  }

  async createPlaylist(playlist: InsertPlaylist): Promise<Playlist> {
    const id = Math.random().toString(36).substring(7);
    const newPlaylist: Playlist = {
      ...playlist,
      id,
      createdAt: new Date(),
      description: playlist.description || null,
      isPublic: playlist.isPublic || false
    };
    memDb.playlists.set(id, newPlaylist);
    return newPlaylist;
  }

  async deletePlaylist(id: string): Promise<void> {
    memDb.playlists.delete(id);
  }

  async addVideoToPlaylist(data: InsertPlaylistVideo): Promise<PlaylistVideo> {
    const id = Math.random().toString(36).substring(7);
    const newEntry: PlaylistVideo = {
      ...data,
      id,
      addedAt: new Date(),
      order: data.order || 0
    };
    memDb.playlistVideos.set(id, newEntry);
    return newEntry;
  }

  async removeVideoFromPlaylist(playlistId: string, videoId: string): Promise<void> {
    for (const [key, val] of memDb.playlistVideos) {
      if (val.playlistId === playlistId && val.videoId === videoId) {
        memDb.playlistVideos.delete(key);
      }
    }
  }

  // Watch History
  async getWatchHistoryByUser(userId: string): Promise<(WatchHistory & { video: VideoWithCreator })[]> {
    const history = Array.from(memDb.watchHistory.values())
      .filter(h => h.userId === userId)
      .sort((a, b) => (b.lastWatchedAt?.getTime() || 0) - (a.lastWatchedAt?.getTime() || 0));

    const results = [];
    for (const h of history) {
      const video = await this.getVideo(h.videoId);
      if (video) {
        results.push({ ...h, video });
      }
    }
    return results;
  }

  async getWatchHistory(userId: string, videoId: string): Promise<WatchHistory | undefined> {
    return Array.from(memDb.watchHistory.values()).find(h => h.userId === userId && h.videoId === videoId);
  }

  async upsertWatchHistory(data: InsertWatchHistory): Promise<WatchHistory> {
    const existing = await this.getWatchHistory(data.userId, data.videoId);
    if (existing) {
      const updated = {
        ...existing,
        watchedMinutes: data.watchedMinutes !== undefined ? data.watchedMinutes : existing.watchedMinutes,
        totalCost: data.totalCost !== undefined ? data.totalCost : existing.totalCost,
        isCompleted: data.isCompleted !== undefined ? data.isCompleted : existing.isCompleted,
        bookmarks: data.bookmarks !== undefined ? data.bookmarks : existing.bookmarks,
        lastWatchedAt: new Date()
      };
      memDb.watchHistory.set(existing.id, updated);
      return updated;
    }

    const id = Math.random().toString(36).substring(7);
    const newEntry: WatchHistory = {
      ...data,
      id,
      lastWatchedAt: new Date(),
      watchedMinutes: data.watchedMinutes || 0,
      totalCost: data.totalCost || 0,
      isCompleted: data.isCompleted || false,
      bookmarks: data.bookmarks || null
    };
    memDb.watchHistory.set(id, newEntry);
    return newEntry;
  }

  // Saved Videos
  async getSavedVideosByUser(userId: string): Promise<(SavedVideo & { video: VideoWithCreator })[]> {
    const saved = Array.from(memDb.savedVideos.values())
      .filter(s => s.userId === userId)
      .sort((a, b) => (b.savedAt?.getTime() || 0) - (a.savedAt?.getTime() || 0));

    const results = [];
    for (const s of saved) {
      const video = await this.getVideo(s.videoId);
      if (video) results.push({ ...s, video });
    }
    return results;
  }

  async isVideoSaved(userId: string, videoId: string): Promise<boolean> {
    return Array.from(memDb.savedVideos.values()).some(s => s.userId === userId && s.videoId === videoId);
  }

  async saveVideo(data: InsertSavedVideo): Promise<SavedVideo> {
    if (await this.isVideoSaved(data.userId, data.videoId)) {
      return Array.from(memDb.savedVideos.values()).find(s => s.userId === data.userId && s.videoId === data.videoId)!;
    }
    const id = Math.random().toString(36).substring(7);
    const newSaved: SavedVideo = {
      ...data,
      id,
      savedAt: new Date()
    };
    memDb.savedVideos.set(id, newSaved);
    return newSaved;
  }

  async unsaveVideo(userId: string, videoId: string): Promise<void> {
    for (const [key, val] of memDb.savedVideos) {
      if (val.userId === userId && val.videoId === videoId) {
        memDb.savedVideos.delete(key);
      }
    }
  }

  // User Profiles
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    return Array.from(memDb.userProfiles.values()).find(p => p.userId === userId);
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const id = Math.random().toString(36).substring(7);
    const newProfile: UserProfile = {
      ...profile,
      id,
      role: profile.role || "viewer",
      bio: profile.bio || null,
      skillInterests: profile.skillInterests || null,
      portfolioUrl: profile.portfolioUrl || null,
      isVerifiedCreator: false,
      totalEarnings: 0,
      walletBalance: 0,
      language: profile.language || "en"
    };
    memDb.userProfiles.set(id, newProfile);
    return newProfile;
  }

  async updateUserProfile(userId: string, data: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const existing = await this.getUserProfile(userId);
    if (!existing) return undefined;
    const updated = { ...existing, ...data };
    memDb.userProfiles.set(existing.id, updated);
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

export const storage = new MemStorage();

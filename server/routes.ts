import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { 
  insertVideoSchema, 
  insertCommentSchema, 
  insertPlaylistSchema,
  insertUserProfileSchema 
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // Videos API
  app.get("/api/videos", async (req, res) => {
    try {
      const { category, skillLevel, minDuration, maxDuration, search, creatorId } = req.query;
      
      const videos = await storage.getVideos({
        category: category as string,
        skillLevel: skillLevel as string,
        minDuration: minDuration ? parseInt(minDuration as string) : undefined,
        maxDuration: maxDuration ? parseInt(maxDuration as string) : undefined,
        search: search as string,
        creatorId: creatorId as string,
      });
      
      res.json(videos);
    } catch (error) {
      console.error("Error fetching videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  app.get("/api/videos/:id", async (req, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      if (!video) {
        return res.status(404).json({ message: "Video not found" });
      }
      
      // Increment view count
      await storage.incrementVideoViews(req.params.id);
      
      res.json(video);
    } catch (error) {
      console.error("Error fetching video:", error);
      res.status(500).json({ message: "Failed to fetch video" });
    }
  });

  app.get("/api/my-videos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videos = await storage.getVideosByCreator(userId);
      res.json(videos);
    } catch (error) {
      console.error("Error fetching creator videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  app.post("/api/videos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = { ...req.body, creatorId: userId };
      
      const parsed = insertVideoSchema.safeParse(data);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid video data", errors: parsed.error.errors });
      }

      const video = await storage.createVideo(parsed.data);
      res.status(201).json(video);
    } catch (error) {
      console.error("Error creating video:", error);
      res.status(500).json({ message: "Failed to create video" });
    }
  });

  app.delete("/api/videos/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const video = await storage.getVideo(req.params.id);
      
      if (!video) {
        return res.status(404).json({ message: "Video not found" });
      }
      
      if (video.creatorId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.deleteVideo(req.params.id);
      res.json({ message: "Video deleted" });
    } catch (error) {
      console.error("Error deleting video:", error);
      res.status(500).json({ message: "Failed to delete video" });
    }
  });

  // Comments API
  app.get("/api/videos/:videoId/comments", async (req, res) => {
    try {
      const comments = await storage.getCommentsByVideo(req.params.videoId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/videos/:videoId/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = {
        ...req.body,
        videoId: req.params.videoId,
        userId,
      };

      const parsed = insertCommentSchema.safeParse(data);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid comment data", errors: parsed.error.errors });
      }

      const comment = await storage.createComment(parsed.data);
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Watch History API
  app.get("/api/watch-history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getWatchHistoryByUser(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching watch history:", error);
      res.status(500).json({ message: "Failed to fetch watch history" });
    }
  });

  app.get("/api/watch-history/:videoId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getWatchHistory(userId, req.params.videoId);
      res.json(history || null);
    } catch (error) {
      console.error("Error fetching watch history:", error);
      res.status(500).json({ message: "Failed to fetch watch history" });
    }
  });

  app.post("/api/watch-history/:videoId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videoId = req.params.videoId;
      const { watchedMinutes } = req.body;

      if (typeof watchedMinutes !== 'number' || watchedMinutes < 0) {
        return res.status(400).json({ message: "Invalid watchedMinutes" });
      }

      const video = await storage.getVideo(videoId);
      if (!video) {
        return res.status(404).json({ message: "Video not found" });
      }

      // Get previous watch history to calculate incremental watch time
      const previousHistory = await storage.getWatchHistory(userId, videoId);
      const previousMinutes = previousHistory?.watchedMinutes || 0;
      const incrementalMinutes = Math.max(0, watchedMinutes - previousMinutes);

      // Calculate cost (after free preview)
      const freeMinutes = video.freePreviewMinutes || 0;
      const billableMinutes = Math.max(0, watchedMinutes - freeMinutes);
      const totalCost = billableMinutes * video.pricePerMinute;
      const isCompleted = watchedMinutes >= video.durationMinutes;

      const history = await storage.upsertWatchHistory({
        userId,
        videoId,
        watchedMinutes,
        totalCost,
        isCompleted,
      });

      // Update video stats with the actual incremental minutes watched
      if (incrementalMinutes > 0) {
        await storage.incrementVideoWatchMinutes(videoId, incrementalMinutes);
      }

      res.json(history);
    } catch (error) {
      console.error("Error updating watch history:", error);
      res.status(500).json({ message: "Failed to update watch history" });
    }
  });

  // Saved Videos API
  app.get("/api/saved-videos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const saved = await storage.getSavedVideosByUser(userId);
      res.json(saved);
    } catch (error) {
      console.error("Error fetching saved videos:", error);
      res.status(500).json({ message: "Failed to fetch saved videos" });
    }
  });

  app.get("/api/saved-videos/:videoId/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const saved = await storage.isVideoSaved(userId, req.params.videoId);
      res.json({ saved });
    } catch (error) {
      console.error("Error checking saved status:", error);
      res.status(500).json({ message: "Failed to check saved status" });
    }
  });

  app.post("/api/saved-videos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { videoId } = req.body;

      const saved = await storage.saveVideo({ userId, videoId });
      res.status(201).json(saved);
    } catch (error) {
      console.error("Error saving video:", error);
      res.status(500).json({ message: "Failed to save video" });
    }
  });

  app.delete("/api/saved-videos/:videoId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.unsaveVideo(userId, req.params.videoId);
      res.json({ message: "Video unsaved" });
    } catch (error) {
      console.error("Error unsaving video:", error);
      res.status(500).json({ message: "Failed to unsave video" });
    }
  });

  // Playlists API
  app.get("/api/playlists", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const playlists = await storage.getPlaylistsByUser(userId);
      res.json(playlists);
    } catch (error) {
      console.error("Error fetching playlists:", error);
      res.status(500).json({ message: "Failed to fetch playlists" });
    }
  });

  app.post("/api/playlists", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = { ...req.body, userId };

      const parsed = insertPlaylistSchema.safeParse(data);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid playlist data", errors: parsed.error.errors });
      }

      const playlist = await storage.createPlaylist(parsed.data);
      res.status(201).json(playlist);
    } catch (error) {
      console.error("Error creating playlist:", error);
      res.status(500).json({ message: "Failed to create playlist" });
    }
  });

  app.delete("/api/playlists/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const playlist = await storage.getPlaylist(req.params.id);
      
      if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
      }
      
      if (playlist.userId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.deletePlaylist(req.params.id);
      res.json({ message: "Playlist deleted" });
    } catch (error) {
      console.error("Error deleting playlist:", error);
      res.status(500).json({ message: "Failed to delete playlist" });
    }
  });

  // User Profile API
  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getUserProfile(userId);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = { ...req.body, userId };

      const parsed = insertUserProfileSchema.safeParse(data);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid profile data", errors: parsed.error.errors });
      }

      const profile = await storage.createUserProfile(parsed.data);
      res.status(201).json(profile);
    } catch (error) {
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  app.patch("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.updateUserProfile(userId, req.body);
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Creator Stats API
  app.get("/api/creator/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getCreatorStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching creator stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  return httpServer;
}

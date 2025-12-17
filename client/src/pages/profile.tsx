import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { VideoCard, VideoCardSkeleton } from "@/components/video-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  User, 
  BookOpen, 
  Bookmark, 
  Clock, 
  CheckCircle2,
  Video,
  Settings,
  ListVideo
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import type { VideoWithCreator, UserProfile, WatchHistory, SavedVideo, Playlist } from "@shared/schema";

function getInitials(firstName?: string | null, lastName?: string | null): string {
  const f = firstName?.charAt(0)?.toUpperCase() || "";
  const l = lastName?.charAt(0)?.toUpperCase() || "";
  return f + l || "U";
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins}m`;
}

interface WatchHistoryWithVideo extends WatchHistory {
  video: VideoWithCreator;
}

interface SavedVideoWithDetails extends SavedVideo {
  video: VideoWithCreator;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: userProfile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const { data: watchHistory = [], isLoading: historyLoading } = useQuery<WatchHistoryWithVideo[]>({
    queryKey: ["/api/watch-history"],
    enabled: !!user,
  });

  const { data: savedVideos = [], isLoading: savedLoading } = useQuery<SavedVideoWithDetails[]>({
    queryKey: ["/api/saved-videos"],
    enabled: !!user,
  });

  const { data: playlists = [], isLoading: playlistsLoading } = useQuery<Playlist[]>({
    queryKey: ["/api/playlists"],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation userProfile={null} />
        <div className="max-w-4xl mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold mb-4">Sign in to view your profile</h1>
          <Button asChild>
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </div>
    );
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ") || "User";
  const completedVideos = watchHistory.filter((h) => h.isCompleted).length;
  const totalWatchTime = watchHistory.reduce((sum, h) => sum + (h.watchedMinutes || 0), 0);

  return (
    <div className="min-h-screen bg-background">
      <Navigation userProfile={userProfile} />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-start gap-8 mb-8">
          <Avatar className="h-24 w-24">
            <AvatarImage src={user.profileImageUrl || undefined} />
            <AvatarFallback className="text-2xl">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-3xl font-bold">{fullName}</h1>
              {userProfile?.isVerifiedCreator && (
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified Creator
                </Badge>
              )}
              <Badge variant="outline">{userProfile?.role || "Viewer"}</Badge>
            </div>
            {user.email && (
              <p className="text-muted-foreground">{user.email}</p>
            )}
            {userProfile?.bio && (
              <p className="mt-2 text-foreground/80">{userProfile.bio}</p>
            )}
            <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDuration(totalWatchTime)} watched
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" />
                {completedVideos} completed
              </span>
              <span className="flex items-center gap-1">
                <Bookmark className="h-4 w-4" />
                {savedVideos.length} saved
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            {userProfile?.role === "creator" && (
              <Button variant="outline" onClick={() => setLocation("/dashboard")} data-testid="button-go-dashboard">
                Dashboard
              </Button>
            )}
            <Button variant="ghost" size="icon" data-testid="button-settings">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Tabs defaultValue="history" className="space-y-6">
          <TabsList>
            <TabsTrigger value="history" className="gap-2" data-testid="tab-history">
              <Clock className="h-4 w-4" />
              Watch History
            </TabsTrigger>
            <TabsTrigger value="saved" className="gap-2" data-testid="tab-saved">
              <Bookmark className="h-4 w-4" />
              Saved
            </TabsTrigger>
            <TabsTrigger value="playlists" className="gap-2" data-testid="tab-playlists">
              <ListVideo className="h-4 w-4" />
              Playlists
            </TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            {historyLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <VideoCardSkeleton key={i} />
                ))}
              </div>
            ) : watchHistory.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold text-lg mb-2">No watch history</h3>
                  <p className="text-muted-foreground mb-4">Start watching videos to build your history</p>
                  <Button onClick={() => setLocation("/browse")} data-testid="button-browse-history">
                    Browse Videos
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {watchHistory.map((item) => (
                  <Card key={item.id} className="hover-elevate" data-testid={`history-item-${item.id}`}>
                    <CardContent className="p-4">
                      <Link href={`/video/${item.videoId}`}>
                        <div className="flex items-start gap-4">
                          <div className="h-20 w-32 rounded bg-muted overflow-hidden flex-shrink-0">
                            {item.video.thumbnailUrl ? (
                              <img 
                                src={item.video.thumbnailUrl} 
                                alt="" 
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full bg-gradient-to-br from-muted to-muted-foreground/20" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium truncate">{item.video.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {item.video.creator.firstName} {item.video.creator.lastName}
                            </p>
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                                <span>
                                  {item.watchedMinutes} / {item.video.durationMinutes} min
                                </span>
                                <span>
                                  {Math.round((item.watchedMinutes / item.video.durationMinutes) * 100)}%
                                </span>
                              </div>
                              <Progress 
                                value={(item.watchedMinutes / item.video.durationMinutes) * 100} 
                                className="h-1"
                              />
                            </div>
                          </div>
                          {item.isCompleted && (
                            <Badge variant="secondary" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Completed
                            </Badge>
                          )}
                        </div>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="saved">
            {savedLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <VideoCardSkeleton key={i} />
                ))}
              </div>
            ) : savedVideos.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold text-lg mb-2">No saved videos</h3>
                  <p className="text-muted-foreground mb-4">Save videos to watch later</p>
                  <Button onClick={() => setLocation("/browse")} data-testid="button-browse-saved">
                    Browse Videos
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedVideos.map((item) => (
                  <VideoCard key={item.id} video={item.video} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="playlists">
            {playlistsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-40 bg-muted rounded animate-pulse" />
                ))}
              </div>
            ) : playlists.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <ListVideo className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold text-lg mb-2">No playlists yet</h3>
                  <p className="text-muted-foreground mb-4">Create playlists to organize your learning</p>
                  <Button data-testid="button-create-playlist">
                    Create Playlist
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {playlists.map((playlist) => (
                  <Card key={playlist.id} className="hover-elevate cursor-pointer" data-testid={`playlist-${playlist.id}`}>
                    <CardContent className="p-4">
                      <h4 className="font-semibold">{playlist.title}</h4>
                      {playlist.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {playlist.description}
                        </p>
                      )}
                      <Badge variant="outline" className="mt-3">
                        {playlist.isPublic ? "Public" : "Private"}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

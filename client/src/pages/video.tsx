import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { VideoPlayer } from "@/components/video-player";
import { CreatorInfo } from "@/components/creator-info";
import { CommentsSection } from "@/components/comments-section";
import { VideoCard } from "@/components/video-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Bookmark, 
  Share2, 
  Flag, 
  Clock, 
  DollarSign,
  ChevronRight,
  BookmarkCheck,
  ListPlus
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { VideoWithCreator, UserProfile, WatchHistory } from "@shared/schema";

interface Chapter {
  time: number;
  title: string;
}

function parseChapters(chaptersJson?: string | null): Chapter[] {
  if (!chaptersJson) return [];
  try {
    return JSON.parse(chaptersJson);
  } catch {
    return [];
  }
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins} minutes`;
}

export default function VideoPage() {
  const params = useParams<{ id: string }>();
  const videoId = params.id;
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: userProfile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const { data: video, isLoading: videoLoading } = useQuery<VideoWithCreator>({
    queryKey: ["/api/videos", videoId],
    enabled: !!videoId,
  });

  const { data: watchHistory } = useQuery<WatchHistory>({
    queryKey: ["/api/watch-history", videoId],
    enabled: !!videoId && !!user,
  });

  const { data: creatorVideos = [] } = useQuery<VideoWithCreator[]>({
    queryKey: ["/api/videos", { creatorId: video?.creatorId }],
    enabled: !!video?.creatorId,
  });

  const { data: isSaved } = useQuery<{ saved: boolean }>({
    queryKey: ["/api/saved-videos", videoId, "status"],
    enabled: !!videoId && !!user,
  });

  const saveVideoMutation = useMutation({
    mutationFn: async () => {
      if (isSaved?.saved) {
        return apiRequest("DELETE", `/api/saved-videos/${videoId}`);
      } else {
        return apiRequest("POST", "/api/saved-videos", { videoId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-videos", videoId, "status"] });
      toast({
        title: isSaved?.saved ? "Video removed" : "Video saved",
        description: isSaved?.saved ? "Removed from your saved videos" : "Added to your saved videos",
      });
    },
  });

  const updateWatchTimeMutation = useMutation({
    mutationFn: async (watchedMinutes: number) => {
      return apiRequest("POST", `/api/watch-history/${videoId}`, { watchedMinutes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watch-history", videoId] });
    },
  });

  const handleTimeUpdate = (time: number) => {
    const minutes = Math.floor(time / 60);
    if (minutes > (watchHistory?.watchedMinutes || 0)) {
      updateWatchTimeMutation.mutate(minutes);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied", description: "Video link copied to clipboard" });
    } catch {
      toast({ title: "Error", description: "Failed to copy link", variant: "destructive" });
    }
  };

  if (videoLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation userProfile={userProfile} />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="aspect-video bg-muted rounded-lg animate-pulse mb-6" />
          <div className="h-8 bg-muted rounded w-2/3 animate-pulse mb-4" />
          <div className="h-4 bg-muted rounded w-1/3 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation userProfile={userProfile} />
        <div className="max-w-6xl mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold mb-2">Video not found</h1>
          <p className="text-muted-foreground mb-4">This video doesn't exist or has been removed.</p>
          <Button asChild>
            <Link href="/browse">Browse Videos</Link>
          </Button>
        </div>
      </div>
    );
  }

  const chapters = parseChapters(video.chapters);
  const relatedVideos = creatorVideos.filter((v) => v.id !== video.id).slice(0, 3);
  const estimatedCost = video.durationMinutes * video.pricePerMinute;
  const watchProgress = watchHistory 
    ? Math.min(100, (watchHistory.watchedMinutes / video.durationMinutes) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navigation userProfile={userProfile} />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        <VideoPlayer
          videoUrl={video.videoUrl || undefined}
          thumbnailUrl={video.thumbnailUrl || undefined}
          chapters={chapters}
          currentTime={(watchHistory?.watchedMinutes || 0) * 60}
          pricePerMinute={video.pricePerMinute}
          freePreviewMinutes={video.freePreviewMinutes || 3}
          onTimeUpdate={handleTimeUpdate}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-3">{video.title}</h1>
              <div className="flex items-center gap-3 flex-wrap">
                <Badge variant="outline">{video.category}</Badge>
                <Badge variant="secondary">{video.skillLevel}</Badge>
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {formatDuration(video.durationMinutes)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => saveVideoMutation.mutate()}
                disabled={!user}
                data-testid="button-save-video"
              >
                {isSaved?.saved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    Save
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={handleShare} data-testid="button-share">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" data-testid="button-report">
                <Flag className="h-4 w-4" />
                Report
              </Button>
            </div>

            <Card>
              <CardContent className="py-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Price</p>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                      <span className="text-2xl font-bold">${video.pricePerMinute.toFixed(2)}</span>
                      <span className="text-muted-foreground">/ minute</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground mb-1">Estimated total</p>
                    <p className="text-xl font-semibold">${estimatedCost.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">
                      {video.freePreviewMinutes}min free preview
                    </p>
                  </div>
                </div>
                {watchHistory && watchProgress > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Your progress</span>
                      <span className="text-sm font-medium">{Math.round(watchProgress)}%</span>
                    </div>
                    <Progress value={watchProgress} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {watchHistory.watchedMinutes} of {video.durationMinutes} minutes watched
                      {watchHistory.totalCost > 0 && ` • $${watchHistory.totalCost.toFixed(2)} spent`}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <CreatorInfo creator={video.creator} />

            {video.description && (
              <div>
                <h3 className="font-semibold mb-2">About this video</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{video.description}</p>
              </div>
            )}

            {chapters.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Chapters</h3>
                <div className="space-y-2">
                  {chapters.map((chapter, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-3 p-2 rounded-md hover-elevate cursor-pointer"
                      data-testid={`chapter-item-${i}`}
                    >
                      <span className="text-sm font-mono text-muted-foreground w-12">
                        {Math.floor(chapter.time / 60)}:{String(chapter.time % 60).padStart(2, "0")}
                      </span>
                      <span className="text-sm">{chapter.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {video.notes && (
              <div>
                <h3 className="font-semibold mb-2">Notes & Resources</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{video.notes}</p>
              </div>
            )}

            <CommentsSection videoId={video.id} />
          </div>

          <div className="space-y-6">
            {relatedVideos.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">More from this creator</h3>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/creator/${video.creatorId}`}>
                      View all
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Link>
                  </Button>
                </div>
                <div className="space-y-4">
                  {relatedVideos.map((v) => (
                    <VideoCard key={v.id} video={v} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

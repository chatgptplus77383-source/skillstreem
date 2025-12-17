import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, DollarSign, CheckCircle2 } from "lucide-react";
import type { VideoWithCreator } from "@shared/schema";
import { Link } from "wouter";

interface VideoCardProps {
  video: VideoWithCreator;
}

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

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

const skillLevelColors: Record<string, string> = {
  beginner: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  intermediate: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  advanced: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

export function VideoCard({ video }: VideoCardProps) {
  const estimatedCost = video.durationMinutes * video.pricePerMinute;

  return (
    <Link href={`/video/${video.id}`}>
      <Card 
        className="overflow-visible cursor-pointer group hover-elevate active-elevate-2 transition-transform duration-200"
        data-testid={`card-video-${video.id}`}
      >
        <div className="relative aspect-video bg-muted rounded-t-md overflow-hidden">
          {video.thumbnailUrl ? (
            <img 
              src={video.thumbnailUrl} 
              alt={video.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center">
              <span className="text-4xl font-bold text-muted-foreground/30">
                {video.title.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          
          <div className="absolute bottom-2 left-2">
            <Avatar className="h-8 w-8 border-2 border-background">
              <AvatarImage src={video.creator.profileImageUrl || undefined} />
              <AvatarFallback className="text-xs">
                {getInitials(video.creator.firstName, video.creator.lastName)}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="absolute bottom-2 right-2">
            <Badge variant="secondary" className="text-xs font-mono">
              {formatDuration(video.durationMinutes)}
            </Badge>
          </div>

          {video.freePreviewMinutes && video.freePreviewMinutes > 0 && (
            <div className="absolute top-2 left-2">
              <Badge className="bg-green-600 text-white text-xs">
                {video.freePreviewMinutes}min free
              </Badge>
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-foreground line-clamp-2 leading-snug">
            {video.title}
          </h3>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              {video.creator.firstName} {video.creator.lastName}
            </span>
            {video.isVerified && (
              <CheckCircle2 className="h-4 w-4 text-primary" aria-label="Verified creator" />
            )}
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <DollarSign className="h-3.5 w-3.5" />
                {formatPrice(video.pricePerMinute)}/min
              </span>
              <Badge 
                variant="outline" 
                size="sm"
                className={skillLevelColors[video.skillLevel] || ""}
              >
                {video.skillLevel}
              </Badge>
            </div>
            <span className="text-xs text-muted-foreground">
              ~{formatPrice(estimatedCost)} total
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function VideoCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-video bg-muted animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-muted rounded animate-pulse" />
        <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
        <div className="flex gap-2">
          <div className="h-6 w-16 bg-muted rounded animate-pulse" />
          <div className="h-6 w-20 bg-muted rounded animate-pulse" />
        </div>
      </div>
    </Card>
  );
}

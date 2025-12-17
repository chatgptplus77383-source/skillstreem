import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ExternalLink } from "lucide-react";
import type { User } from "@shared/schema";
import type { UserProfile } from "@shared/schema";

interface CreatorInfoProps {
  creator: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
  profile?: UserProfile | null;
  videoCount?: number;
  totalStudents?: number;
}

function getInitials(firstName?: string | null, lastName?: string | null): string {
  const f = firstName?.charAt(0)?.toUpperCase() || "";
  const l = lastName?.charAt(0)?.toUpperCase() || "";
  return f + l || "U";
}

export function CreatorInfo({ creator, profile, videoCount = 0, totalStudents = 0 }: CreatorInfoProps) {
  const fullName = [creator.firstName, creator.lastName].filter(Boolean).join(" ") || "Creator";
  
  return (
    <div className="flex items-start gap-4 p-4 rounded-lg bg-card border">
      <Avatar className="h-16 w-16">
        <AvatarImage src={creator.profileImageUrl || undefined} />
        <AvatarFallback className="text-lg">
          {getInitials(creator.firstName, creator.lastName)}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-lg">{fullName}</h3>
          {profile?.isVerifiedCreator && (
            <Badge variant="secondary" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Verified
            </Badge>
          )}
        </div>
        
        {profile?.bio && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {profile.bio}
          </p>
        )}
        
        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
          <span>{videoCount} videos</span>
          <span>{totalStudents} students</span>
          {profile?.totalEarnings && profile.totalEarnings > 0 && (
            <span className="text-green-600 dark:text-green-400">
              ${profile.totalEarnings.toFixed(0)} earned
            </span>
          )}
        </div>
        
        {profile?.portfolioUrl && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 gap-1 -ml-2"
            asChild
            data-testid="button-portfolio"
          >
            <a href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
              Portfolio
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

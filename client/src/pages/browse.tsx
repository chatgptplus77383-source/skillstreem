import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { CategoryFilter } from "@/components/category-filter";
import { VideoGrid } from "@/components/video-grid";
import type { VideoWithCreator, UserProfile } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

interface Filters {
  category: string;
  skillLevel: string;
  minDuration: string;
  maxDuration: string;
}

export default function BrowsePage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<Filters>({
    category: "",
    skillLevel: "",
    minDuration: "",
    maxDuration: "",
  });
  const [searchQuery, setSearchQuery] = useState("");

  const { data: userProfile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const queryParams = new URLSearchParams();
  if (filters.category) queryParams.set("category", filters.category);
  if (filters.skillLevel) queryParams.set("skillLevel", filters.skillLevel);
  if (filters.minDuration) queryParams.set("minDuration", filters.minDuration);
  if (filters.maxDuration) queryParams.set("maxDuration", filters.maxDuration);
  if (searchQuery) queryParams.set("search", searchQuery);

  const { data: videos = [], isLoading } = useQuery<VideoWithCreator[]>({
    queryKey: ["/api/videos", queryParams.toString()],
  });

  return (
    <div className="min-h-screen bg-background">
      <Navigation userProfile={userProfile} onSearch={setSearchQuery} />
      <CategoryFilter filters={filters} onFilterChange={setFilters} />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Browse Videos</h1>
          <p className="text-muted-foreground mt-1">
            Discover skill-based content from verified creators
          </p>
        </div>
        
        <VideoGrid 
          videos={videos} 
          isLoading={isLoading}
          emptyMessage="No videos match your filters. Try adjusting your search criteria."
        />
      </main>
    </div>
  );
}

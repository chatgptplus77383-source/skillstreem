import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { X, SlidersHorizontal } from "lucide-react";
import { skillCategories, skillLevels } from "@shared/schema";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Filters {
  category: string;
  skillLevel: string;
  minDuration: string;
  maxDuration: string;
}

interface CategoryFilterProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
}

const categoryLabels: Record<string, string> = {
  "design": "Design",
  "development": "Development",
  "video-editing": "Video Editing",
  "freelancing": "Freelancing",
  "marketing": "Marketing",
  "business": "Business",
  "photography": "Photography",
  "music": "Music",
  "writing": "Writing",
  "data-science": "Data Science",
};

const levelLabels: Record<string, string> = {
  "beginner": "Beginner",
  "intermediate": "Intermediate",
  "advanced": "Advanced",
};

export function CategoryFilter({ filters, onFilterChange }: CategoryFilterProps) {
  const activeFilters = Object.entries(filters).filter(([_, value]) => value !== "");
  const hasActiveFilters = activeFilters.length > 0;

  const updateFilter = (key: keyof Filters, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilter = (key: keyof Filters) => {
    onFilterChange({ ...filters, [key]: "" });
  };

  const clearAllFilters = () => {
    onFilterChange({
      category: "",
      skillLevel: "",
      minDuration: "",
      maxDuration: "",
    });
  };

  return (
    <div className="sticky top-16 z-40 bg-background border-b py-4">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            {skillCategories.map((cat) => (
              <Badge
                key={cat}
                variant={filters.category === cat ? "default" : "outline"}
                className="cursor-pointer rounded-full px-4 py-1.5"
                onClick={() => updateFilter("category", filters.category === cat ? "" : cat)}
                data-testid={`filter-category-${cat}`}
              >
                {categoryLabels[cat] || cat}
              </Badge>
            ))}
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-more-filters">
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <Badge variant="secondary" size="sm" className="ml-1">
                    {activeFilters.length}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Skill Level</label>
                  <Select 
                    value={filters.skillLevel} 
                    onValueChange={(v) => updateFilter("skillLevel", v)}
                  >
                    <SelectTrigger data-testid="select-skill-level">
                      <SelectValue placeholder="Any level" />
                    </SelectTrigger>
                    <SelectContent>
                      {skillLevels.map((level) => (
                        <SelectItem key={level} value={level}>
                          {levelLabels[level] || level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Duration</label>
                  <div className="flex items-center gap-2">
                    <Select 
                      value={filters.minDuration} 
                      onValueChange={(v) => updateFilter("minDuration", v)}
                    >
                      <SelectTrigger data-testid="select-min-duration">
                        <SelectValue placeholder="Min" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10+ min</SelectItem>
                        <SelectItem value="30">30+ min</SelectItem>
                        <SelectItem value="60">1+ hour</SelectItem>
                      </SelectContent>
                    </Select>
                    <span className="text-muted-foreground">to</span>
                    <Select 
                      value={filters.maxDuration} 
                      onValueChange={(v) => updateFilter("maxDuration", v)}
                    >
                      <SelectTrigger data-testid="select-max-duration">
                        <SelectValue placeholder="Max" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 min</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {filters.category && (
              <Badge variant="secondary" className="gap-1">
                {categoryLabels[filters.category] || filters.category}
                <button onClick={() => clearFilter("category")} aria-label="Remove category filter">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {filters.skillLevel && (
              <Badge variant="secondary" className="gap-1">
                {levelLabels[filters.skillLevel] || filters.skillLevel}
                <button onClick={() => clearFilter("skillLevel")} aria-label="Remove skill level filter">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {(filters.minDuration || filters.maxDuration) && (
              <Badge variant="secondary" className="gap-1">
                {filters.minDuration || "0"}–{filters.maxDuration || "∞"} min
                <button onClick={() => { clearFilter("minDuration"); clearFilter("maxDuration"); }} aria-label="Remove duration filter">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={clearAllFilters} data-testid="button-clear-filters">
              Clear all
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Video, 
  Eye, 
  Palette, 
  Code, 
  Film, 
  Briefcase,
  TrendingUp,
  Camera,
  Music,
  PenTool,
  Database,
  ArrowRight,
  Check
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { skillCategories } from "@shared/schema";

const categoryIcons: Record<string, React.ElementType> = {
  "design": Palette,
  "development": Code,
  "video-editing": Film,
  "freelancing": Briefcase,
  "marketing": TrendingUp,
  "business": Briefcase,
  "photography": Camera,
  "music": Music,
  "writing": PenTool,
  "data-science": Database,
};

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

export default function OnboardingPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<"viewer" | "creator">("viewer");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [bio, setBio] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  const createProfileMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/profile", {
        role,
        skillInterests: JSON.stringify(selectedInterests),
        bio: bio || null,
        portfolioUrl: portfolioUrl || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({ title: "Profile created!", description: "Welcome to SkillStream!" });
      setLocation("/browse");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create profile. Please try again.", variant: "destructive" });
    },
  });

  const toggleInterest = (category: string) => {
    if (selectedInterests.includes(category)) {
      setSelectedInterests(selectedInterests.filter((c) => c !== category));
    } else {
      setSelectedInterests([...selectedInterests, category]);
    }
  };

  const canProceed = () => {
    if (step === 1) return !!role;
    if (step === 2) return selectedInterests.length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      createProfileMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
            <BookOpen className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold">Welcome to SkillStream</h1>
          <p className="text-muted-foreground mt-2">
            Let's set up your profile in a few quick steps
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div 
              key={s}
              className={`h-2 w-16 rounded-full transition-colors ${
                s <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>How will you use SkillStream?</CardTitle>
              <CardDescription>Choose your primary role</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={role} onValueChange={(v) => setRole(v as "viewer" | "creator")}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Label
                    htmlFor="viewer"
                    className={`flex flex-col items-center gap-4 p-6 rounded-lg border-2 cursor-pointer transition-colors ${
                      role === "viewer" ? "border-primary bg-primary/5" : "border-border"
                    }`}
                  >
                    <RadioGroupItem value="viewer" id="viewer" className="sr-only" />
                    <Eye className="h-12 w-12 text-primary" />
                    <div className="text-center">
                      <p className="font-semibold text-lg">Viewer</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        I want to learn new skills from expert creators
                      </p>
                    </div>
                    {role === "viewer" && (
                      <Badge variant="default" className="gap-1">
                        <Check className="h-3 w-3" />
                        Selected
                      </Badge>
                    )}
                  </Label>

                  <Label
                    htmlFor="creator"
                    className={`flex flex-col items-center gap-4 p-6 rounded-lg border-2 cursor-pointer transition-colors ${
                      role === "creator" ? "border-primary bg-primary/5" : "border-border"
                    }`}
                  >
                    <RadioGroupItem value="creator" id="creator" className="sr-only" />
                    <Video className="h-12 w-12 text-primary" />
                    <div className="text-center">
                      <p className="font-semibold text-lg">Creator</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        I want to teach and earn from my knowledge
                      </p>
                    </div>
                    {role === "creator" && (
                      <Badge variant="default" className="gap-1">
                        <Check className="h-3 w-3" />
                        Selected
                      </Badge>
                    )}
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>
                {role === "creator" ? "What do you teach?" : "What do you want to learn?"}
              </CardTitle>
              <CardDescription>Select your areas of interest</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {skillCategories.map((category) => {
                  const Icon = categoryIcons[category] || BookOpen;
                  const isSelected = selectedInterests.includes(category);
                  return (
                    <button
                      key={category}
                      onClick={() => toggleInterest(category)}
                      className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                        isSelected ? "border-primary bg-primary/5" : "border-border hover-elevate"
                      }`}
                      data-testid={`interest-${category}`}
                    >
                      <Icon className={`h-6 w-6 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="text-sm font-medium">{categoryLabels[category]}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-sm text-muted-foreground mt-4 text-center">
                {selectedInterests.length} selected
              </p>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Almost done!</CardTitle>
              <CardDescription>Add a bit more about yourself (optional)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder={role === "creator" 
                    ? "Tell viewers about your expertise and experience..." 
                    : "Tell us about yourself and your learning goals..."
                  }
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  data-testid="input-bio"
                />
              </div>

              {role === "creator" && (
                <div className="space-y-2">
                  <Label htmlFor="portfolio">Portfolio URL</Label>
                  <Input
                    id="portfolio"
                    placeholder="https://yourportfolio.com"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    data-testid="input-portfolio"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between mt-6">
          {step > 1 ? (
            <Button variant="outline" onClick={() => setStep(step - 1)} data-testid="button-back">
              Back
            </Button>
          ) : (
            <div />
          )}
          <Button 
            onClick={handleNext}
            disabled={!canProceed() || createProfileMutation.isPending}
            className="gap-2"
            data-testid="button-continue"
          >
            {step === 3 ? (
              createProfileMutation.isPending ? "Creating..." : "Get Started"
            ) : (
              <>
                Continue
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

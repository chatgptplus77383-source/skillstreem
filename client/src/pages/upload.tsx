import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, Plus, X, DollarSign, Clock, BookOpen } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { skillCategories, skillLevels, type UserProfile } from "@shared/schema";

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

const uploadSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200),
  description: z.string().max(5000).optional(),
  category: z.string().min(1, "Please select a category"),
  skillLevel: z.string().min(1, "Please select a skill level"),
  durationMinutes: z.number().min(10, "Minimum video length is 10 minutes"),
  pricePerMinute: z.number().min(0.01, "Price must be at least $0.01").max(10),
  freePreviewMinutes: z.number().min(0).max(10).default(3),
  thumbnailUrl: z.string().url().optional().or(z.literal("")),
  videoUrl: z.string().url().optional().or(z.literal("")),
  notes: z.string().max(5000).optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

interface Chapter {
  time: number;
  title: string;
}

export default function UploadPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [chapters, setChapters] = useState<Chapter[]>([]);

  const { data: userProfile } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      skillLevel: "beginner",
      durationMinutes: 10,
      pricePerMinute: 0.05,
      freePreviewMinutes: 3,
      thumbnailUrl: "",
      videoUrl: "",
      notes: "",
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: UploadFormData) => {
      const payload = {
        ...data,
        chapters: chapters.length > 0 ? JSON.stringify(chapters) : null,
      };
      return apiRequest("POST", "/api/videos", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
      toast({ title: "Video uploaded!", description: "Your video has been published." });
      setLocation("/dashboard");
    },
    onError: () => {
      toast({ title: "Upload failed", description: "Please try again.", variant: "destructive" });
    },
  });

  const addChapter = () => {
    setChapters([...chapters, { time: 0, title: "" }]);
  };

  const updateChapter = (index: number, field: keyof Chapter, value: string | number) => {
    const updated = [...chapters];
    updated[index] = { ...updated[index], [field]: value };
    setChapters(updated);
  };

  const removeChapter = (index: number) => {
    setChapters(chapters.filter((_, i) => i !== index));
  };

  const onSubmit = (data: UploadFormData) => {
    uploadMutation.mutate(data);
  };

  const estimatedEarnings = form.watch("durationMinutes") * form.watch("pricePerMinute");

  return (
    <div className="min-h-screen bg-background">
      <Navigation userProfile={userProfile} />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Upload className="h-8 w-8" />
            Upload Video
          </h1>
          <p className="text-muted-foreground mt-2">
            Share your knowledge and earn from every minute watched
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Video Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g. Complete Guide to UI Design Fundamentals" 
                          {...field} 
                          data-testid="input-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what viewers will learn..."
                          rows={4}
                          {...field}
                          data-testid="input-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {skillCategories.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {categoryLabels[cat] || cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="skillLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Skill Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-level">
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {skillLevels.map((level) => (
                              <SelectItem key={level} value={level}>
                                {levelLabels[level] || level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="thumbnailUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Thumbnail URL (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/thumbnail.jpg" 
                            {...field}
                            data-testid="input-thumbnail"
                          />
                        </FormControl>
                        <FormDescription>Link to your video thumbnail</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="videoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Video URL (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/video.mp4" 
                            {...field}
                            data-testid="input-video-url"
                          />
                        </FormControl>
                        <FormDescription>Link to your hosted video file</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Pricing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="durationMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Duration (minutes)
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min={10}
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 10)}
                            data-testid="input-duration"
                          />
                        </FormControl>
                        <FormDescription>Minimum 10 minutes</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="pricePerMinute"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price per minute ($)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01"
                            min={0.01}
                            max={10}
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0.05)}
                            data-testid="input-price"
                          />
                        </FormControl>
                        <FormDescription>$0.01 - $10.00</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="freePreviewMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Free preview (minutes)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min={0}
                            max={10}
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-free-preview"
                          />
                        </FormControl>
                        <FormDescription>0-10 minutes free</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Estimated earnings per view</p>
                  <p className="text-2xl font-bold">${estimatedEarnings.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    If viewer watches entire video
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Chapters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {chapters.map((chapter, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Input
                      type="number"
                      min={0}
                      placeholder="0"
                      className="w-20"
                      value={chapter.time}
                      onChange={(e) => updateChapter(index, "time", parseInt(e.target.value) || 0)}
                      data-testid={`input-chapter-time-${index}`}
                    />
                    <span className="text-muted-foreground text-sm">sec</span>
                    <Input
                      placeholder="Chapter title"
                      className="flex-1"
                      value={chapter.title}
                      onChange={(e) => updateChapter(index, "title", e.target.value)}
                      data-testid={`input-chapter-title-${index}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeChapter(index)}
                      data-testid={`button-remove-chapter-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" className="gap-2" onClick={addChapter} data-testid="button-add-chapter">
                  <Plus className="h-4 w-4" />
                  Add Chapter
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notes & Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Add links, resources, or additional notes for your viewers..."
                          rows={4}
                          {...field}
                          data-testid="input-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => setLocation("/dashboard")} data-testid="button-cancel">
                Cancel
              </Button>
              <Button type="submit" disabled={uploadMutation.isPending} data-testid="button-publish">
                {uploadMutation.isPending ? "Publishing..." : "Publish Video"}
              </Button>
            </div>
          </form>
        </Form>
      </main>
    </div>
  );
}

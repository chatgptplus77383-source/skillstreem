import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  BookOpen, 
  Zap, 
  DollarSign, 
  Shield, 
  Users, 
  Play,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Video
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "No Algorithm",
    description: "You choose what to learn. No recommendations pushing viral or addictive content.",
  },
  {
    icon: Shield,
    title: "100% Ad-Free",
    description: "Pure learning experience without interruptions. Focus on building skills.",
  },
  {
    icon: DollarSign,
    title: "Fair Monetization",
    description: "Pay only for what you watch. Creators earn transparently per minute.",
  },
  {
    icon: Users,
    title: "Quality Content",
    description: "Verified creators share real skills. No clickbait, no drama, just knowledge.",
  },
];

const comparison = [
  { feature: "Algorithm decides what you see", youtube: true, skillstream: false },
  { feature: "Ads interrupt your learning", youtube: true, skillstream: false },
  { feature: "Clickbait thumbnails", youtube: true, skillstream: false },
  { feature: "Transparent creator earnings", youtube: false, skillstream: true },
  { feature: "Pay only for what you watch", youtube: false, skillstream: true },
  { feature: "Skill-verified content", youtube: false, skillstream: true },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">SkillStream</span>
          </div>
          <Button asChild data-testid="button-signin-header">
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/10" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6">
              The Fair Video Learning Platform
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Learn Skills,<br />
              <span className="text-primary">Not Algorithms</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              A distraction-free video platform where creators are rewarded for quality knowledge. 
              No algorithm, no ads, just pure skill-based learning.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="gap-2 px-8" asChild data-testid="button-start-learning">
                <a href="/api/login">
                  <Play className="h-4 w-4" />
                  Start Learning
                </a>
              </Button>
              <Button size="lg" variant="outline" className="gap-2 px-8" asChild data-testid="button-become-creator">
                <a href="/api/login">
                  <Video className="h-4 w-4" />
                  Become a Creator
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t bg-card/50">
        <div className="max-w-7xl mx-auto px-4 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why SkillStream?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We built the platform we wish existed. One that respects your time, your attention, and rewards real knowledge.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardContent className="pt-6">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t">
        <div className="max-w-7xl mx-auto px-4 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">SkillStream vs YouTube</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              See how SkillStream creates a better experience for both learners and creators.
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-3 gap-4 mb-4 text-center">
              <div />
              <div className="font-semibold text-muted-foreground">YouTube</div>
              <div className="font-semibold text-primary">SkillStream</div>
            </div>
            <div className="space-y-3">
              {comparison.map((item, i) => (
                <div key={i} className="grid grid-cols-3 gap-4 items-center py-3 border-b last:border-0">
                  <div className="text-sm">{item.feature}</div>
                  <div className="flex justify-center">
                    {item.youtube ? (
                      <XCircle className="h-5 w-5 text-destructive" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                  <div className="flex justify-center">
                    {item.skillstream ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="max-w-7xl mx-auto px-4 py-24">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to learn something real?</h2>
            <p className="text-muted-foreground mb-8">
              Join thousands of learners and creators building skills, not follower counts.
            </p>
            <Button size="lg" className="gap-2 px-8" asChild data-testid="button-get-started">
              <a href="/api/login">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">SkillStream</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Learn skills, not algorithms.
          </p>
        </div>
      </footer>
    </div>
  );
}

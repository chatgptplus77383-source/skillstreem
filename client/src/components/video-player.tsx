import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Settings,
  SkipBack,
  SkipForward
} from "lucide-react";

interface Chapter {
  time: number;
  title: string;
}

interface VideoPlayerProps {
  videoUrl?: string;
  thumbnailUrl?: string;
  chapters?: Chapter[];
  currentTime?: number;
  pricePerMinute: number;
  freePreviewMinutes?: number;
  onTimeUpdate?: (time: number) => void;
  onEnded?: () => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function VideoPlayer({
  videoUrl,
  thumbnailUrl,
  chapters = [],
  currentTime = 0,
  pricePerMinute,
  freePreviewMinutes = 3,
  onTimeUpdate,
  onEnded,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [currentCost, setCurrentCost] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();

  const freePreviewSeconds = freePreviewMinutes * 60;
  const isInFreePreview = progress < freePreviewSeconds;

  useEffect(() => {
    if (videoRef.current && currentTime > 0) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  useEffect(() => {
    const cost = Math.max(0, (progress / 60 - freePreviewMinutes) * pricePerMinute);
    setCurrentCost(cost);
  }, [progress, pricePerMinute, freePreviewMinutes]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      setProgress(current);
      onTimeUpdate?.(current);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (value: number[]) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value[0];
      setProgress(value[0]);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(duration, progress + 10);
    }
  };

  const skipBack = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, progress - 10);
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  const goToChapter = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setProgress(time);
    }
  };

  return (
    <div 
      className="relative aspect-video bg-black rounded-lg overflow-hidden group"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {videoUrl ? (
        <video
          ref={videoRef}
          src={videoUrl}
          poster={thumbnailUrl}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={onEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          data-testid="video-player"
        />
      ) : (
        <div 
          className="w-full h-full bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center"
          style={{ backgroundImage: thumbnailUrl ? `url(${thumbnailUrl})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          <div className="absolute inset-0 bg-black/40" />
          <Button 
            size="lg" 
            className="relative z-10 rounded-full h-16 w-16"
            onClick={handlePlayPause}
            data-testid="button-play-main"
          >
            <Play className="h-8 w-8 ml-1" />
          </Button>
        </div>
      )}

      <div className="absolute top-4 right-4 flex items-center gap-2">
        {isInFreePreview ? (
          <Badge className="bg-green-600 text-white font-mono">
            FREE PREVIEW
          </Badge>
        ) : (
          <Badge variant="secondary" className="font-mono bg-background/80 backdrop-blur">
            Cost: ${currentCost.toFixed(2)}
          </Badge>
        )}
      </div>

      <div 
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="relative mb-4">
          <Slider
            value={[progress]}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            className="cursor-pointer"
            data-testid="slider-progress"
          />
          {chapters.length > 0 && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none">
              {chapters.map((chapter, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-3 bg-primary rounded-full -translate-x-1/2"
                  style={{ left: `${(chapter.time / (duration || 1)) * 100}%` }}
                />
              ))}
            </div>
          )}
          {freePreviewSeconds < (duration || 0) && (
            <div
              className="absolute top-0 h-1 bg-green-500/50 rounded-l-full"
              style={{ width: `${(freePreviewSeconds / (duration || 1)) * 100}%` }}
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={skipBack}
              className="text-white"
              data-testid="button-skip-back"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePlayPause}
              className="text-white"
              data-testid="button-play-pause"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={skipForward}
              className="text-white"
              data-testid="button-skip-forward"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
            <span className="text-white text-sm font-mono ml-2">
              {formatTime(progress)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              className="text-white"
              data-testid="button-mute"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <div className="w-20 hidden md:block">
              <Slider
                value={[isMuted ? 0 : volume]}
                max={1}
                step={0.1}
                onValueChange={handleVolumeChange}
                data-testid="slider-volume"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleFullscreen}
              className="text-white"
              data-testid="button-fullscreen"
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {chapters.length > 0 && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-background/90 backdrop-blur rounded-lg p-2 max-h-64 overflow-y-auto">
            <p className="text-xs font-medium text-muted-foreground mb-2 px-2">Chapters</p>
            {chapters.map((chapter, i) => (
              <button
                key={i}
                onClick={() => goToChapter(chapter.time)}
                className="block w-full text-left px-2 py-1 text-sm rounded hover-elevate"
                data-testid={`button-chapter-${i}`}
              >
                <span className="text-muted-foreground font-mono mr-2">
                  {formatTime(chapter.time)}
                </span>
                {chapter.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

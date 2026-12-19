import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Category, Project } from '../types';

interface VideoPlayerModalProps {
  project: Project | null;
  categories: Category[];
  onClose: () => void;
  onStartProject?: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  project,
  categories,
  onClose,
  onStartProject,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerShellRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasError, setHasError] = useState(false);

  const playlist = React.useMemo(() => {
    if (!project) return [];
    const items = [
      {
        id: 'primary',
        label: 'Main Cut',
        video_url: project.video_url,
        thumbnail_url: project.thumbnail_url,
        aspect_ratio: project.aspect_ratio,
      },
      ...(project.videos || []).map((v, i) => ({
        id: v.id || `extra-${i}`,
        label: v.label || `Variation ${i + 2}`,
        video_url: v.video_url,
        thumbnail_url: v.thumbnail_url || project.thumbnail_url,
        aspect_ratio: v.aspect_ratio || project.aspect_ratio,
      })),
    ];
    return items.filter((item) => Boolean(item.video_url));
  }, [project]);

  const activeItem = playlist[activeIndex] || playlist[0];

  useEffect(() => {
    setActiveIndex(0);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setHasError(false);
  }, [project?.id]);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setHasError(false);
  }, [activeIndex]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (!vid) return;
    const nextTime = Number(e.target.value);
    vid.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const toggleFullscreen = async () => {
    const shell = playerShellRef.current;
    if (!shell) return;
    try {
      if (!document.fullscreenElement) {
        await shell.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback for iOS video fullscreen
      const vid = videoRef.current as any;
      if (vid?.webkitEnterFullscreen) vid.webkitEnterFullscreen();
    }
  };

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const isPortrait = activeItem?.aspect_ratio === '9:16';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/90 p-4 backdrop-blur-md sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141414] text-[#F8F8F6] shadow-2xl md:flex-row"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white/90 transition-colors hover:bg-[#6C3BFF] hover:text-white"
              aria-label="Close video player"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Video Stage */}
            <div
              ref={playerShellRef}
              className="relative flex flex-1 items-center justify-center bg-[#0A0A0A] p-4 sm:p-6"
            >
              {activeItem && !hasError ? (
                <div
                  className={`relative overflow-hidden rounded-xl bg-black shadow-2xl ${
                    isPortrait
                      ? 'aspect-[9/16] max-h-[62vh] lg:max-h-[78vh]'
                      : 'aspect-[16/9] w-full max-h-[62vh] lg:max-h-[72vh]'
                  }`}
                >
                  <video
                    ref={videoRef}
                    key={activeItem.video_url}
                    src={activeItem.video_url}
                    poster={activeItem.thumbnail_url}
                    playsInline
                    preload="metadata"
                    onClick={togglePlay}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onError={() => setHasError(true)}
                    className="h-full w-full cursor-pointer object-contain bg-black"
                  />

                  {/* Big click-to-play overlay when paused */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label="Play video"
                      className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/35"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F8F8F6] text-[#111111] shadow-xl transition-transform duration-200 hover:scale-105">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                    </button>
                  )}

                  {/* Minimal Controls Bar */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pb-3 pt-8">
                    <input
                      type="range"
                      min={0}
                      max={duration || 1}
                      step={0.05}
                      value={currentTime}
                      onChange={handleSeek}
                      aria-label="Video progress"
                      style={{
                        background: `linear-gradient(to right, #6C3BFF ${progressPct}%, rgba(255,255,255,0.28) ${progressPct}%)`,
                      }}
                      className="video-scrubber mb-2.5 block h-1 w-full rounded-full"
                    />
                    <div className="flex items-center justify-between gap-3 text-white">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                          className="rounded p-1 transition-colors hover:text-[#B39BFF]"
                        >
                          {isPlaying ? (
                            <Pause className="h-4 w-4 fill-current" />
                          ) : (
                            <Play className="h-4 w-4 fill-current" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={isMuted ? 'Unmute' : 'Mute'}
                          className="rounded p-1 transition-colors hover:text-[#B39BFF]"
                        >
                          {isMuted ? (
                            <VolumeX className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                        <span className="text-[11.5px] font-medium tabular-nums text-white/80">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                        className="rounded p-1 transition-colors hover:text-[#B39BFF]"
                      >
                        {isFullscreen ? (
                          <Minimize2 className="h-4 w-4" />
                        ) : (
                          <Maximize2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#111111] p-10 text-center">
                  <p className="font-display text-lg font-medium text-white">
                    Video preview unavailable
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-white/60">
                    Upload an MP4 or WebM file for this project in the Admin Dashboard to enable playback.
                  </p>
                </div>
              )}
            </div>

            {/* Project Info Sidebar */}
            <div className="flex w-full shrink-0 flex-col justify-between overflow-y-auto border-t border-white/10 p-6 md:w-[340px] md:border-l md:border-t-0 lg:w-[360px] lg:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2 pr-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
                  {project.brand_name && (
                    <span className="text-white">{project.brand_name}</span>
                  )}
                  <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px]">
                    {activeItem?.aspect_ratio || project.aspect_ratio}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-[24px] font-semibold leading-tight text-white">
                  {project.title}
                </h3>

                {project.description && (
                  <p className="mt-3 text-[14px] leading-relaxed text-white/70">
                    {project.description}
                  </p>
                )}

                {project.creative_angle && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/45">
                      Creative Direction
                    </p>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/80">
                      {project.creative_angle}
                    </p>
                  </div>
                )}

                {project.category_slugs?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.category_slugs.map((slug) => {
                      const label =
                        categories.find((c) => c.slug === slug)?.name ||
                        slug.replace(/-/g, ' ');
                      return (
                        <span
                          key={slug}
                          className="rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-medium text-white/80"
                        >
                          {label}
                        </span>
                      );
                    })}
                  </div>
                )}

                {playlist.length > 1 && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-white/45">
                      Project Cuts ({playlist.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {playlist.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                            idx === activeIndex
                              ? 'bg-[#6C3BFF] text-white'
                              : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-col gap-2.5 border-t border-white/10 pt-5">
                {onStartProject && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartProject();
                    }}
                    className="w-full rounded-full bg-[#6C3BFF] px-5 py-3 text-[13.5px] font-medium text-white transition-colors hover:bg-[#5829E8]"
                  >
                    Create Something Similar
                  </button>
                )}
                <Link
                  to={`/project/${project.id}`}
                  onClick={onClose}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 px-5 py-2.5 text-[13px] font-medium text-white/80 transition-colors hover:border-white/40 hover:text-white"
                >
                  Open Project Page
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

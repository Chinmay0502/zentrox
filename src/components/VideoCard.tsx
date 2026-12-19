import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import type { Category, Project } from '../types';

interface VideoCardProps {
  project: Project;
  categories: Category[];
  onPlay: (project: Project) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ project, categories, onPlay }) => {
  const isPortrait = project.aspect_ratio === '9:16';

  const primaryCategoryLabel = React.useMemo(() => {
    const slug = project.category_slugs?.[0];
    if (!slug) return 'Creative';
    const found = categories.find((c) => c.slug === slug);
    return found ? found.name : slug.replace(/-/g, ' ');
  }, [project.category_slugs, categories]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col"
    >
      <button
        type="button"
        onClick={() => onPlay(project)}
        className="relative block w-full overflow-hidden rounded-xl bg-[#EAEAE4] text-left transition-transform duration-500 ease-editorial hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F8F6]"
        aria-label={`Play ${project.title} for ${project.brand_name}`}
      >
        <div
          className={`relative w-full overflow-hidden ${
            isPortrait ? 'aspect-[9/16]' : 'aspect-[16/9]'
          }`}
        >
          {project.thumbnail_url ? (
            <img
              src={project.thumbnail_url}
              alt={`${project.brand_name ? project.brand_name + ' — ' : ''}${project.title}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.035]"
            />
          ) : project.video_url ? (
            <video
              src={project.video_url}
              preload="metadata"
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#E4E4DE] text-xs uppercase tracking-widest text-[#777777]">
              No Preview
            </div>
          )}

          {/* Subtle vignette for control legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

          {/* Format + Duration pill */}
          <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-medium tracking-wider text-white backdrop-blur-sm">
              {project.aspect_ratio}
            </span>
            {project.duration && (
              <span className="rounded-full bg-black/40 px-2.5 py-1 text-[10.5px] font-medium text-white/90 backdrop-blur-sm">
                {project.duration}
              </span>
            )}
          </div>

          {/* Center play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F8F6] text-[#111111] shadow-lg transition-all duration-300 ease-editorial group-hover:scale-110 group-hover:bg-[#6C3BFF] group-hover:text-white">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </div>

          {project.videos && project.videos.length > 0 && (
            <span className="absolute bottom-3.5 right-3.5 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur-sm">
              +{project.videos.length} {project.videos.length === 1 ? 'cut' : 'cuts'}
            </span>
          )}
        </div>
      </button>

      {/* Metadata below card */}
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#777777]">
            {project.brand_name && (
              <span className="text-[#111111]">{project.brand_name}</span>
            )}
            {project.brand_name && <span aria-hidden="true">·</span>}
            <span>{primaryCategoryLabel}</span>
          </div>
          <h3 className="mt-1 font-display text-[19px] font-semibold leading-snug text-[#111111]">
            <button
              type="button"
              onClick={() => onPlay(project)}
              className="text-left transition-colors hover:text-[#6C3BFF]"
            >
              {project.title}
            </button>
          </h3>
          {project.description && (
            <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#777777]">
              {project.description}
            </p>
          )}
        </div>
      </div>
    </motion.article>
  );
};

import React, { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Category, Project } from '../types';
import { Reveal } from './Reveal';
import { VideoCard } from './VideoCard';

interface PortfolioSectionProps {
  projects: Project[];
  categories: Category[];
  loading: boolean;
  onPlayProject: (project: Project) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  projects,
  categories,
  loading,
  onPlayProject,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((p) => (p.category_slugs || []).includes(activeCategory));
  }, [projects, activeCategory]);

  return (
    <section id="work" className="scroll-mt-[72px] border-t border-[#E6E6E1] py-24 sm:py-28 lg:py-32">
      <div className="container-editorial">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[600px]">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
                Selected Work
              </p>
              <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111] sm:text-[46px] lg:text-[52px]">
                Creative That Makes People Stop.
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-[#777777]">
                Explore our collection of UGC-style ads, AI commercials, and
                product-focused creative work.
              </p>
            </div>

            <div className="text-[13px] font-medium text-[#777777]">
              Showing <span className="text-[#111111]">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'project' : 'projects'}
            </div>
          </div>
        </Reveal>

        {/* Minimal Category Filter Bar */}
        <div
          className="mt-10 flex flex-wrap items-center gap-2 border-b border-[#E6E6E1] pb-6"
          role="tablist"
          aria-label="Filter portfolio by category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`rounded-full px-4 py-2 text-[13.5px] font-medium transition-all duration-200 ${
              activeCategory === 'all'
                ? 'bg-[#111111] text-[#F8F8F6]'
                : 'border border-[#E6E6E1] bg-transparent text-[#555555] hover:border-[#111111] hover:text-[#111111]'
            }`}
          >
            All Work
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={`rounded-full px-4 py-2 text-[13.5px] font-medium transition-all duration-200 ${
                activeCategory === cat.slug
                  ? 'bg-[#111111] text-[#F8F8F6]'
                  : 'border border-[#E6E6E1] bg-transparent text-[#555555] hover:border-[#111111] hover:text-[#111111]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Intelligent mixed-ratio editorial masonry layout */}
        {loading ? (
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[9/14] w-full animate-pulse rounded-xl bg-[#E6E6E1]" />
                <div className="h-4 w-24 animate-pulse rounded bg-[#E6E6E1]" />
                <div className="h-6 w-48 animate-pulse rounded bg-[#E6E6E1]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-14 rounded-2xl border border-[#E6E6E1] bg-[#FFFFFF] px-6 py-16 text-center">
            <p className="font-display text-xl font-semibold text-[#111111]">
              No projects in this category yet.
            </p>
            <p className="mt-2 text-[14.5px] text-[#777777]">
              Try another filter or publish new work from the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="mt-6 rounded-full bg-[#111111] px-6 py-2.5 text-[13.5px] font-medium text-[#F8F8F6] transition-colors hover:bg-[#6C3BFF]"
            >
              View All Work
            </button>
          </div>
        ) : (
          <div className="mt-12 columns-1 gap-x-7 gap-y-12 sm:columns-2 lg:columns-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <div key={project.id} className="mb-12 break-inside-avoid">
                  <VideoCard
                    project={project}
                    categories={categories}
                    onPlay={onPlayProject}
                  />
                </div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
};

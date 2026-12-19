import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Play } from 'lucide-react';
import type { Project } from '../types';

interface HeroProps {
  projects: Project[];
  onPlayProject: (project: Project) => void;
  onScrollTo: (sectionId: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ projects, onPlayProject, onScrollTo }) => {
  const featured = projects.filter((p) => p.is_featured);
  const pool = featured.length >= 3 ? featured : projects;

  const portraitOne = pool.find((p) => p.aspect_ratio === '9:16') || pool[0];
  const landscapeOne = pool.find((p) => p.aspect_ratio === '16:9') || pool[1];
  const landscapeTwo =
    pool.find((p) => p.aspect_ratio === '16:9' && p.id !== landscapeOne?.id) ||
    projects.find((p) => p.aspect_ratio === '16:9' && p.id !== landscapeOne?.id) ||
    pool[2];

  return (
    <section
      id="home"
      className="relative scroll-mt-[72px] pt-[108px] pb-16 sm:pt-[124px] sm:pb-24 lg:pt-[136px] lg:pb-28"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Editorial Copy */}
          <div className="lg:col-span-6 xl:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 inline-flex items-center gap-2.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#777777]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#6C3BFF]" aria-hidden="true" />
              AI-Powered Creative Studio
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[42px] font-bold leading-[1.03] tracking-[-0.035em] text-[#111111] sm:text-[58px] lg:text-[64px] xl:text-[72px]"
            >
              Scroll-Stopping Creatives.{' '}
              <span className="text-[#777777]">Built to Convert.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-[500px] text-[16px] leading-[1.65] text-[#5A5A56] sm:text-[17.5px]"
            >
              We create premium UGC-style video ads and AI-powered product commercials
              that help brands capture attention, tell better stories, and drive action.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => onScrollTo('work')}
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-7 py-3.5 text-[14.5px] font-medium text-[#F8F8F6] transition-all duration-200 hover:bg-[#6C3BFF]"
              >
                View Our Work
                <ArrowDownRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onScrollTo('contact')}
                className="inline-flex items-center justify-center rounded-full border border-[#D4D4CE] bg-transparent px-7 py-3.5 text-[14.5px] font-medium text-[#111111] transition-all duration-200 hover:border-[#111111] hover:bg-[#FFFFFF]"
              >
                Let&apos;s Create Together
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.36 }}
              className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#E6E6E1] pt-6 text-[13px] text-[#777777]"
            >
              <span>Human-Level Creativity.</span>
              <span>AI-Powered Production.</span>
              <span className="text-[#111111] font-medium">9:16 &amp; 16:9 Ready</span>
            </motion.div>
          </div>

          {/* Curated Mixed-Format Video Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 xl:col-span-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-stretch">
              {/* Left Tall 9:16 Card (native aspect ratio) */}
              <div className="sm:col-span-5">
                {portraitOne ? (
                  <button
                    type="button"
                    onClick={() => onPlayProject(portraitOne)}
                    className="group relative block h-full w-full overflow-hidden rounded-2xl bg-[#EAEAE4] text-left shadow-sm transition-transform duration-500 ease-editorial hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF]"
                    aria-label={`Play ${portraitOne.title}`}
                  >
                    <div className="relative aspect-[9/16] h-full w-full overflow-hidden">
                      <img
                        src={portraitOne.thumbnail_url}
                        alt={portraitOne.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/15" />
                      <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10.5px] font-medium tracking-wide text-white backdrop-blur-sm">
                        9:16
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F8F6] text-[#111111] shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-[#6C3BFF] group-hover:text-white">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                        <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/80">
                          {portraitOne.brand_name}
                        </p>
                        <p className="mt-0.5 font-display text-[14px] font-semibold leading-snug text-white">
                          {portraitOne.title}
                        </p>
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="aspect-[9/16] w-full animate-pulse rounded-2xl bg-[#E6E6E1]" />
                )}
              </div>

              {/* Right Column: Two true 16:9 landscape cards stacked cleanly */}
              <div className="flex flex-col justify-between gap-4 sm:col-span-7">
                {landscapeOne ? (
                  <button
                    type="button"
                    onClick={() => onPlayProject(landscapeOne)}
                    className="group relative block w-full overflow-hidden rounded-2xl bg-[#111111] text-left shadow-sm transition-transform duration-500 ease-editorial hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF]"
                    aria-label={`Play ${landscapeOne.title}`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden">
                      <img
                        src={landscapeOne.thumbnail_url}
                        alt={landscapeOne.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/15" />
                      <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10.5px] font-medium tracking-wide text-white backdrop-blur-sm">
                        16:9
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F8F6] text-[#111111] shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-[#6C3BFF] group-hover:text-white">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/80">
                          {landscapeOne.brand_name}
                        </p>
                        <p className="font-display text-[13.5px] font-semibold text-white">
                          {landscapeOne.title}
                        </p>
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-[#E6E6E1]" />
                )}

                {landscapeTwo ? (
                  <button
                    type="button"
                    onClick={() => onPlayProject(landscapeTwo)}
                    className="group relative block w-full overflow-hidden rounded-2xl bg-[#111111] text-left shadow-sm transition-transform duration-500 ease-editorial hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF]"
                    aria-label={`Play ${landscapeTwo.title}`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden">
                      <img
                        src={landscapeTwo.thumbnail_url}
                        alt={landscapeTwo.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/15" />
                      <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10.5px] font-medium tracking-wide text-white backdrop-blur-sm">
                        {landscapeTwo.aspect_ratio}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F8F6] text-[#111111] shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-[#6C3BFF] group-hover:text-white">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/80">
                          {landscapeTwo.brand_name}
                        </p>
                        <p className="font-display text-[13.5px] font-semibold leading-snug text-white">
                          {landscapeTwo.title}
                        </p>
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-[#E6E6E1]" />
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

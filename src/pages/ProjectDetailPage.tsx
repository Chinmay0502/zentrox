import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  fetchCategories,
  fetchProjectById,
  fetchSiteSettings,
} from '../lib/api';
import type { Category, Project, SiteSettings } from '../types';
import { Logo } from '../components/Logo';
import { Footer } from '../components/Footer';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCut, setActiveCut] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    let mounted = true;
    (async () => {
      if (!id) return;
      try {
        const [proj, cats, setts] = await Promise.all([
          fetchProjectById(id),
          fetchCategories(),
          fetchSiteSettings(),
        ]);
        if (!mounted) return;
        setProject(proj);
        setCategories(cats);
        setSettings(setts);
      } catch (err: any) {
        if (mounted) setError(err?.message || 'Project not found.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  const cuts = React.useMemo(() => {
    if (!project) return [];
    return [
      {
        id: 'primary',
        label: 'Main Cut',
        video_url: project.video_url,
        thumbnail_url: project.thumbnail_url,
        aspect_ratio: project.aspect_ratio,
      },
      ...(project.videos || []).map((v, idx) => ({
        id: v.id || `cut-${idx}`,
        label: v.label || `Variation ${idx + 2}`,
        video_url: v.video_url,
        thumbnail_url: v.thumbnail_url || project.thumbnail_url,
        aspect_ratio: v.aspect_ratio || project.aspect_ratio,
      })),
    ].filter((c) => Boolean(c.video_url));
  }, [project]);

  const currentCut = cuts[activeCut] || cuts[0];

  const handleFooterNav = (sectionId: string) => {
    navigate('/');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111111]">
      <header className="sticky top-0 z-30 border-b border-[#E6E6E1] bg-[#F8F8F6]/95 backdrop-blur-md">
        <div className="container-editorial flex h-[72px] items-center justify-between">
          <Link to="/" aria-label="ZENTROX Home">
            <Logo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#555555] transition-colors hover:text-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>
        </div>
      </header>

      <main className="container-editorial py-14 sm:py-20">
        {loading ? (
          <div className="space-y-6">
            <div className="h-10 w-72 animate-pulse rounded bg-[#E6E6E1]" />
            <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-[#E6E6E1]" />
          </div>
        ) : error || !project ? (
          <div className="rounded-2xl border border-[#E6E6E1] bg-white px-6 py-20 text-center">
            <h1 className="font-display text-2xl font-bold">Project Not Found</h1>
            <p className="mt-2 text-[#777777]">{error || 'This project may have been removed or unpublished.'}</p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#6C3BFF]"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            <div className="lg:col-span-7">
              <div className="flex items-center justify-center rounded-2xl bg-[#111111] p-5 sm:p-8">
                {currentCut ? (
                  <div
                    className={`w-full overflow-hidden rounded-xl bg-black shadow-2xl ${
                      currentCut.aspect_ratio === '9:16'
                        ? 'max-w-[380px] aspect-[9/16]'
                        : 'aspect-[16/9]'
                    }`}
                  >
                    <video
                      key={currentCut.video_url}
                      src={currentCut.video_url}
                      poster={currentCut.thumbnail_url}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="py-20 text-center text-white/60">
                    No video uploaded for this project yet.
                  </div>
                )}
              </div>

              {cuts.length > 1 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {cuts.map((cut, idx) => (
                    <button
                      key={cut.id}
                      type="button"
                      onClick={() => setActiveCut(idx)}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                        idx === activeCut
                          ? 'bg-[#111111] text-white'
                          : 'border border-[#E6E6E1] bg-white text-[#555555] hover:border-[#111111]'
                      }`}
                    >
                      <Play className="h-3 w-3 fill-current" />
                      {cut.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#777777]">
                {project.brand_name && (
                  <span className="text-[#111111]">{project.brand_name}</span>
                )}
                <span className="rounded-full border border-[#D4D4CE] px-2.5 py-0.5 text-[10.5px]">
                  {project.aspect_ratio}
                </span>
                {project.duration && <span>{project.duration}</span>}
              </div>

              <h1 className="mt-4 font-display text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111] sm:text-[44px]">
                {project.title}
              </h1>

              {project.description && (
                <p className="mt-5 text-[16px] leading-[1.7] text-[#5A5A56]">
                  {project.description}
                </p>
              )}

              {project.category_slugs?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.category_slugs.map((slug) => {
                    const label =
                      categories.find((c) => c.slug === slug)?.name ||
                      slug.replace(/-/g, ' ');
                    return (
                      <span
                        key={slug}
                        className="rounded-full border border-[#E6E6E1] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#444440]"
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              )}

              {project.creative_angle && (
                <div className="mt-8 border-t border-[#E6E6E1] pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#777777]">
                    Creative Direction
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#111111]">
                    {project.creative_angle}
                  </p>
                </div>
              )}

              {project.deliverables && project.deliverables.length > 0 && (
                <div className="mt-8 border-t border-[#E6E6E1] pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#777777]">
                    Deliverables
                  </p>
                  <ul className="mt-3 space-y-2 text-[14.5px] text-[#333330]">
                    {project.deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#6C3BFF]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleFooterNav('contact')}
                className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#111111] px-7 py-3.5 text-[14.5px] font-medium text-white transition-colors hover:bg-[#6C3BFF]"
              >
                Start a Similar Project
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer settings={settings} onNavigate={handleFooterNav} />
    </div>
  );
};

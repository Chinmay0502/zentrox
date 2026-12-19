import React, { useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  fetchCategories,
  fetchProjects,
  fetchSiteSettings,
} from '../lib/api';
import type { Category, Project, SiteSettings } from '../types';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { PortfolioSection } from '../components/PortfolioSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { VideoPlayerModal } from '../components/VideoPlayerModal';

export const HomePage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [projData, catData, settingsData] = await Promise.all([
          fetchProjects(false),
          fetchCategories(),
          fetchSiteSettings(),
        ]);
        if (!mounted) return;
        setProjects(projData);
        setCategories(catData);
        setSettings(settingsData);
      } catch (err) {
        console.error('Failed to load portfolio data:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111111]">
      <Navbar onNavigate={scrollTo} />

      <main>
        <Hero
          projects={projects}
          onPlayProject={setActiveProject}
          onScrollTo={scrollTo}
        />

        <PortfolioSection
          projects={projects}
          categories={categories}
          loading={loading}
          onPlayProject={setActiveProject}
        />

        <ContactSection settings={settings} />
      </main>

      <Footer settings={settings} onNavigate={scrollTo} />

      <VideoPlayerModal
        project={activeProject}
        categories={categories}
        onClose={() => setActiveProject(null)}
        onStartProject={() => scrollTo('contact')}
      />
    </div>
  );
};

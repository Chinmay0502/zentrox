import React from 'react';
import { Link } from 'react-router-dom';
import type { SiteSettings } from '../types';
import { Logo } from './Logo';

interface FooterProps {
  settings: SiteSettings;
  onNavigate?: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  const whatsappHref = `https://wa.me/${(settings.whatsapp_number || '').replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    settings.whatsapp_message || 'Hi ZENTROX, I would like to discuss a creative project.'
  )}`;

  const handleLink = (id: string) => {
    if (onNavigate) {
      onNavigate(id);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/10 bg-[#111111] text-[#F8F8F6]">
      <div className="container-editorial py-14 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo inverted />
            <p className="mt-4 text-[14.5px] text-white/55">Creative That Converts.</p>
          </div>

          <div className="flex flex-wrap gap-12 sm:gap-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                Navigation
              </p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/75">
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('work')}
                    className="transition-colors hover:text-white"
                  >
                    Work
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('contact')}
                    className="transition-colors hover:text-white"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                Connect
              </p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/75">
                <li>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition-colors hover:text-white"
                  >
                    Email
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 text-[12.5px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 ZENTROX. All rights reserved.</p>
          <Link
            to="/admin"
            className="transition-colors hover:text-white/80"
          >
            Studio Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};

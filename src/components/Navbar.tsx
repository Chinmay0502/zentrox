import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';

interface NavbarProps {
  onNavigate?: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'Work', id: 'work' },
  { label: 'Contact', id: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    if (onNavigate) {
      onNavigate(id);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#E6E6E1] bg-[#F8F8F6]/95 backdrop-blur-md shadow-[0_1px_12px_rgba(17,17,17,0.04)]'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="container-editorial flex h-[72px] items-center justify-between">
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF] rounded"
            aria-label="ZENTROX Home"
          >
            <Logo />
          </button>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(link.id)}
                className="text-[14px] font-medium text-[#111111]/75 transition-colors hover:text-[#111111]"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleLink('contact')}
              className="inline-flex items-center justify-center rounded-full bg-[#111111] px-5 py-2.5 text-[13.5px] font-medium text-[#F8F8F6] transition-all duration-200 hover:bg-[#6C3BFF]"
            >
              Start a Project
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E6E1] bg-[#F8F8F6] text-[#111111] md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[72px] z-30 border-b border-[#E6E6E1] bg-[#F8F8F6] px-6 py-6 shadow-sm md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLink(link.id)}
                  className="rounded-lg px-2 py-3 text-left text-[17px] font-medium text-[#111111] transition-colors hover:bg-[#EFEFEA]"
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleLink('contact')}
                className="mt-4 w-full rounded-full bg-[#111111] px-6 py-3.5 text-center text-[15px] font-medium text-[#F8F8F6] transition-colors hover:bg-[#6C3BFF]"
              >
                Start a Project
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

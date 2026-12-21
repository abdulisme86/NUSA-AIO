import React, { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { NUSA_BRAND, NUSA_NAV_LINKS } from '../../data/nusaLandingData';

export function NusaNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);

    const hashId = href.replace('#', '');
    if (location.pathname !== '/') {
      navigate(`/${href}`);
      return;
    }

    const target = document.getElementById(hashId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', href);
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-colors duration-200 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-[#E3E8EF]'
            : 'bg-white/90 backdrop-blur-sm border-b border-[#E3E8EF]/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home')}
            className="inline-flex items-center shrink-0 focus-visible:rounded-md"
            aria-label="NUSA Home"
          >
            {!logoError ? (
              <img
                src={NUSA_BRAND.logoOnly}
                alt="NUSA"
                onError={() => setLogoError(true)}
                className="h-11 sm:h-12 w-auto object-contain shrink-0 mix-blend-multiply"
              />
            ) : (
              <span className="font-display font-bold text-lg tracking-[0.06em] text-[#101B2B]">
                {NUSA_BRAND.name}
              </span>
            )}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-7 shrink-0"
          >
            {NUSA_NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="font-display text-[13px] xl:text-[14px] font-medium text-[#3A4859] hover:text-[#1769C2] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center shrink-0">
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, '#contact')}
              className="type-button inline-flex items-center gap-1.5 px-4 xl:px-5 py-2.5 rounded-lg bg-[#1769C2] hover:bg-[#1256A1] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E3E8EF] text-[#101B2B] hover:bg-[#F7F8FA] transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Fullscreen mobile navigation overlay */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-[70] bg-[#101B2B] text-white flex flex-col justify-between px-6 py-5 lg:hidden overflow-y-auto"
        >
          <div className="flex items-center justify-between h-[48px]">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, '#home')}
              className="inline-flex items-center shrink-0 focus-visible:rounded-md"
              aria-label="NUSA Home"
            >
              {!logoError ? (
                <img
                  src={NUSA_BRAND.logoLight}
                  alt="NUSA"
                  className="h-11 w-auto object-contain shrink-0"
                />
              ) : (
                <span className="font-display font-bold text-base tracking-[0.06em] text-white">
                  {NUSA_BRAND.name}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile links" className="my-10 flex flex-col gap-1">
            {NUSA_NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="font-display text-[1.75rem] font-semibold tracking-[-0.02em] py-3 border-b border-white/10 text-white/90 hover:text-[#66C2D9] transition-colors flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-5 h-5 text-white/40" aria-hidden="true" />
              </a>
            ))}
          </nav>

          <div className="space-y-4 pb-4">
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, '#contact')}
              className="type-button w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1769C2] hover:bg-[#1256A1] text-white transition-colors"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <p className="type-meta text-white/60 text-center">{NUSA_BRAND.domain}</p>
          </div>
        </div>
      )}
    </>
  );
}

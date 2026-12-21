import React, { useState } from 'react';
import { ArrowUpRight, Globe, Instagram, Linkedin, Youtube } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NUSA_BRAND, NUSA_NAV_LINKS } from '../../data/nusaLandingData';

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function NusaFooter() {
  const [logoError, setLogoError] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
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
    <footer className="bg-[#101B2B] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Brand column */}
          <div className="lg:col-span-5 space-y-5">
            <a
              href="#home"
              onClick={(e) => handleAnchor(e, '#home')}
              className="inline-flex items-center shrink-0 focus-visible:rounded-md"
              aria-label="NUSA Home"
            >
              {!logoError ? (
                <img
                  src={NUSA_BRAND.logoLight}
                  alt="NUSA"
                  onError={() => setLogoError(true)}
                  className="h-16 sm:h-[72px] w-auto object-contain shrink-0"
                />
              ) : (
                <span className="font-display font-bold text-xl tracking-[0.06em] text-white">
                  {NUSA_BRAND.name}
                </span>
              )}
            </a>

            <div className="space-y-2 max-w-sm">
              <p className="font-display text-[1.125rem] font-medium text-white/95">
                {NUSA_BRAND.tagline}
              </p>
              <p className="type-body-sm text-white/65">{NUSA_BRAND.positioning}.</p>
            </div>

            <div className="inline-flex items-center gap-2 type-meta text-white/65">
              <Globe className="w-4 h-4 text-[#0EA5C6]" aria-hidden="true" />
              <span>{NUSA_BRAND.domain}</span>
            </div>
          </div>

          {/* Navigation column */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="type-eyebrow text-white/50">Navigation</h2>
            <ul className="space-y-2.5">
              {NUSA_NAV_LINKS.slice(0, 4).map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleAnchor(e, item.href)}
                    className="type-body-sm text-white/75 hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore column */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="type-eyebrow text-white/50">Explore</h2>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#products"
                  onClick={(e) => handleAnchor(e, '#products')}
                  className="type-body-sm text-white/75 hover:text-white transition-colors"
                >
                  NUSA Business OS
                </a>
              </li>
              <li>
                <a
                  href="#technology"
                  onClick={(e) => handleAnchor(e, '#technology')}
                  className="type-body-sm text-white/75 hover:text-white transition-colors"
                >
                  Technology
                </a>
              </li>
              <li>
                <a
                  href="#insights"
                  onClick={(e) => handleAnchor(e, '#insights')}
                  className="type-body-sm text-white/75 hover:text-white transition-colors"
                >
                  Insights
                </a>
              </li>
              <li>
                <Link
                  to="/app"
                  className="type-body-sm text-white/75 hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <span>Workspace Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect & Social placeholders */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="type-eyebrow text-white/50">Contact</h2>
            <div className="space-y-2 type-body-sm text-white/75">
              <p>
                <a
                  href="#contact"
                  onClick={(e) => handleAnchor(e, '#contact')}
                  className="hover:text-white transition-colors"
                >
                  {NUSA_BRAND.contactConfig.emailLabel}
                </a>
                <span className="block text-[12px] text-white/45 mt-0.5">
                  Configurable channel placeholder
                </span>
              </p>
              <p className="text-white/65">{NUSA_BRAND.contactConfig.locationLabel}</p>
            </div>

            <div className="pt-2 space-y-2">
              <p className="type-meta text-white/50">Social Channels (Placeholders)</p>
              <div className="flex items-center gap-2.5">
                {[
                  { label: 'LinkedIn (placeholder)', icon: Linkedin },
                  { label: 'X / Twitter (placeholder)', icon: XBrandIcon },
                  { label: 'Instagram (placeholder)', icon: Instagram },
                  { label: 'YouTube (placeholder)', icon: Youtube },
                ].map(({ label, icon: Icon }) => (
                  <a
                    key={label}
                    href="#contact"
                    onClick={(e) => handleAnchor(e, '#contact')}
                    aria-label={label}
                    title={label}
                    className="w-9 h-9 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/10 hover:border-white/30 flex items-center justify-center text-white/75 hover:text-white transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-white/60">
          <p>{NUSA_BRAND.copyright}</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

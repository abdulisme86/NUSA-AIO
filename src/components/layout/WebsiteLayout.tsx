import React, { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, Globe, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { NusaLogo } from '../shared/PalapaLogo';
import { useLanguage } from '../../contexts/LanguageContext';
import { SITE_CONFIG } from '../../data/siteConfig';

const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'NUSA — Powered by Palapa | Uniting Nusantara. Connecting Asia.',
    description:
      'NUSA (PT. PALAPA NUSATECH ASIA) is an Indonesian technology company building one integrated digital business ecosystem for operations, projects, teams, documents, analytics, and AI assistants.',
  },
  '/capabilities': {
    title: 'Platform Capabilities — Unified Business Ecosystem | NUSA',
    description:
      'Explore the 10 unified capabilities inside NUSA: Dashboard, Company, Business Operations, Projects, People & Teams, AI Assistants, Documents, Analytics, Integrations, and Settings.',
  },
  '/solutions': {
    title: 'Solutions — Operations, Supply Chain & Integration | NUSA',
    description:
      'Integrated business solutions built on NUSA and powered by the Palapa Intelligence & Integration Layer.',
  },
  '/ai-assistants': {
    title: 'AI Assistants & Human Governance — Powered by Palapa | NUSA',
    description:
      'Specialized role-scoped AI assistants supporting research, analysis, drafting, and execution under strict permissions and human approvals.',
  },
  '/company': {
    title: 'Company — Vision, Mission & Principles | NUSA',
    description:
      'Learn about NUSA (PT. PALAPA NUSATECH ASIA), born in Indonesia and built for Asia. From the legacy of Palapa to the future of Asia.',
  },
  '/roadmap': {
    title: 'Development Roadmap — Indonesia to Asia | NUSA',
    description:
      'Phased NUSA ecosystem roadmap from Digital Foundation and Business Operations to AI-Assisted Operations and Regional Asian Expansion.',
  },
  '/industries': {
    title: 'Industries We Serve | NUSA',
    description:
      'Connected digital systems serving manufacturing, engineering, distribution, professional services, logistics, and corporate enterprises across Indonesia and Asia.',
  },
  '/resources': {
    title: 'Resources & Insights | NUSA',
    description:
      'Editorial perspectives on connected digital ecosystems, human-AI governance, API-first integration, and regional expansion.',
  },
  '/contact': {
    title: 'Contact NUSA — PT. PALAPA NUSATECH ASIA',
    description:
      'Connect with NUSA to discuss platform demonstrations, integrations, or strategic technology partnerships.',
  },
};

export function WebsiteLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const matchedPrefix =
      Object.keys(ROUTE_SEO)
        .filter((p) => p !== '/')
        .find((prefix) => location.pathname.startsWith(prefix)) ?? '/';
    const meta = ROUTE_SEO[matchedPrefix] ?? ROUTE_SEO['/'];

    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);

    const canonicalUrl = `${window.location.origin}${location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [location.pathname]);

  const toggleLanguage = () => setLang(lang === 'en' ? 'id' : 'en');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#162C3D]">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE7EE]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand Mark Only */}
          <Link to="/" aria-label="NUSA Home" className="shrink-0 flex items-center py-1">
            <NusaLogo size="md" />
          </Link>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {SITE_CONFIG.navigation.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`type-nav transition-colors whitespace-nowrap shrink-0 py-1.5 ${
                    isActive
                      ? 'text-[#0B639F] border-b-2 border-[#0E9AA7]'
                      : 'text-[#162C3D] hover:text-[#0B639F]'
                  }`}
                >
                  {lang === 'id' ? item.labelId : item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={SITE_CONFIG.appCta.path}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 type-button text-white bg-[#062B47] hover:bg-[#0B639F] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{lang === 'id' ? SITE_CONFIG.appCta.labelId : SITE_CONFIG.appCta.label}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2.5 text-[#062B47] hover:bg-[#F4F8FA] rounded-lg transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-white flex flex-col justify-between p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#DCE7EE]">
              <NusaLogo size="md" />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#062B47] bg-[#F4F8FA] border border-[#DCE7EE] rounded-lg cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#0E9AA7]" aria-hidden="true" />
                  <span>{lang === 'en' ? 'EN / ID' : 'ID / EN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#062B47] hover:bg-[#F4F8FA] rounded-lg cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <nav className="mt-5 flex flex-col divide-y divide-[#EDF3F6]" aria-label="Mobile Menu Links">
              <Link
                to="/"
                className="py-4 text-[1.0625rem] font-display font-bold flex items-center justify-between text-[#062B47]"
              >
                <span>{t({ en: 'Home', id: 'Beranda' })}</span>
                <ArrowRight className="w-4 h-4 text-[#0E9AA7]" aria-hidden="true" />
              </Link>
              {SITE_CONFIG.navigation.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="py-4 text-[1.0625rem] font-display font-bold flex items-center justify-between text-[#062B47]"
                >
                  <span>{lang === 'id' ? item.labelId : item.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#0E9AA7]" aria-hidden="true" />
                </Link>
              ))}
              <Link
                to="/industries"
                className="py-4 text-[1.0625rem] font-display font-bold flex items-center justify-between text-[#062B47]"
              >
                <span>{t({ en: 'Industries', id: 'Industri' })}</span>
                <ArrowRight className="w-4 h-4 text-[#0E9AA7]" aria-hidden="true" />
              </Link>
              <Link
                to="/resources"
                className="py-4 text-[1.0625rem] font-display font-bold flex items-center justify-between text-[#062B47]"
              >
                <span>{t({ en: 'Resources', id: 'Wawasan' })}</span>
                <ArrowRight className="w-4 h-4 text-[#0E9AA7]" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="py-4 text-[1.0625rem] font-display font-bold flex items-center justify-between text-[#062B47]"
              >
                <span>{t({ en: 'Contact', id: 'Kontak' })}</span>
                <ArrowRight className="w-4 h-4 text-[#0E9AA7]" aria-hidden="true" />
              </Link>
            </nav>
          </div>

          <div className="pt-6 border-t border-[#DCE7EE] space-y-3">
            <Link
              to={SITE_CONFIG.appCta.path}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 type-button text-white bg-[#062B47] hover:bg-[#0B639F] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Open NUSA Platform', id: 'Buka Platform NUSA' })}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <p className="type-meta text-[#556C7D] text-center">
              {SITE_CONFIG.tagline} · {SITE_CONFIG.legalEntity}
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Official NUSA Corporate Footer */}
      <footer className="bg-[#062B47] text-[#C8DCE4] border-t border-[#103D60]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <NusaLogo variant="lockup" className="bg-white rounded-xl p-3" size="md" />
              <p className="font-display text-sm font-bold text-white pt-1">
                {SITE_CONFIG.tagline}
              </p>
              <p className="text-sm text-[#B6D6DF] max-w-xs leading-relaxed">
                {t({
                  en: 'Born in Indonesia. Built for Asia. One integrated digital business ecosystem powered by Palapa.',
                  id: 'Lahir di Indonesia. Dibangun untuk Asia. Satu ekosistem bisnis digital terpadu yang didukung oleh Palapa.',
                })}
              </p>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="font-display text-sm font-bold text-white">Platform</p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/capabilities" className="hover:text-white transition-colors">
                    {t({ en: 'Capabilities', id: 'Kapabilitas' })}
                  </Link>
                </li>
                <li>
                  <Link to="/solutions" className="hover:text-white transition-colors">
                    {t({ en: 'Solutions', id: 'Solusi' })}
                  </Link>
                </li>
                <li>
                  <Link to="/ai-assistants" className="hover:text-white transition-colors">
                    {t({ en: 'AI Assistants', id: 'Asisten AI' })}
                  </Link>
                </li>
                <li>
                  <Link to="/roadmap" className="hover:text-white transition-colors">
                    {t({ en: 'Roadmap', id: 'Peta Jalan' })}
                  </Link>
                </li>
                <li>
                  <Link to="/app" className="text-[#7ED9E0] hover:text-white transition-colors">
                    {t({ en: 'Open NUSA Platform', id: 'Buka Platform NUSA' })}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="font-display text-sm font-bold text-white">
                {t({ en: 'Company', id: 'Perusahaan' })}
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/company" className="hover:text-white transition-colors">
                    {t({ en: 'About NUSA', id: 'Tentang NUSA' })}
                  </Link>
                </li>
                <li>
                  <Link to="/industries" className="hover:text-white transition-colors">
                    {t({ en: 'Industries', id: 'Industri' })}
                  </Link>
                </li>
                <li>
                  <Link to="/resources" className="hover:text-white transition-colors">
                    {t({ en: 'Resources', id: 'Wawasan' })}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    {t({ en: 'Contact', id: 'Kontak' })}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="font-display text-sm font-bold text-white">
                {t({ en: 'Connect & Language', id: 'Kontak & Bahasa' })}
              </p>
              <p className="text-sm text-[#B6D6DF]">{SITE_CONFIG.contactChannels.emailPlaceholder}</p>
              <p className="text-xs text-[#9AB6C7]">{SITE_CONFIG.legalEntity} · Indonesia</p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-white border border-[#25557B] hover:border-[#7ED9E0] rounded-lg transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#7ED9E0]" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Language: English (Switch to ID)' : 'Bahasa: Indonesia (Ubah ke EN)'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#154063] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9AB6C7]">
            <p>© 2026 {SITE_CONFIG.legalEntity}. All Rights Reserved.</p>
            <div className="flex flex-wrap items-center gap-6">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

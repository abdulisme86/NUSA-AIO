import React from 'react';
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  Building2,
  Compass,
  Landmark,
  Layers,
  Network,
  Rocket,
  Sparkles,
  Store,
  User,
  Users,
} from 'lucide-react';
import {
  ABOUT_PRINCIPLES,
  CAPABILITIES,
  MARKET_SEGMENTS,
  NUSA_BRAND,
} from '../../data/nusaLandingData';
import { Reveal } from '../../components/nusa/Reveal';
import { NusaBusinessOsShowcase } from '../../components/nusa/NusaBusinessOsShowcase';
import { NusaTechEcosystem } from '../../components/nusa/NusaTechEcosystem';
import { NusaInsightsSection } from '../../components/nusa/NusaInsightsSection';
import { NusaContactSection } from '../../components/nusa/NusaContactSection';

const CAPABILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'digital-products': Layers,
  'ai-intelligence': BrainCircuit,
  'business-solutions': Briefcase,
  'technology-integration': Network,
};

const MARKET_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  individuals: User,
  professionals: Compass,
  startups: Rocket,
  smbs: Store,
  enterprises: Building2,
  organizations: Landmark,
};

export function HomePage() {
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  return (
    <main className="bg-white text-[#101B2B] overflow-x-clip">
      {/* Hero Section */}
      <section
        id="home"
        className="relative bg-white pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28 border-b border-[#E3E8EF]"
      >
        <div
          className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#EAF2FC]/55 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="type-eyebrow text-[#1769C2]">
                NUSA <span className="mx-2 text-[#CBD5E1]">|</span> TECHNOLOGY &amp; INNOVATION
              </p>

              <h1 className="type-hero text-[#101B2B] text-balance">
                Beyond Technology, Toward Excellence.
              </h1>

              <div className="space-y-4 max-w-xl">
                <p className="font-display text-[1.25rem] sm:text-[1.375rem] font-medium text-[#1769C2] leading-snug">
                  Building Intelligent Solutions for a Connected World.
                </p>
                <p className="type-lead text-[#3A4859]">
                  We create innovative products, intelligent systems, and digital solutions that
                  empower people and businesses to connect, operate, and grow.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <a
                  href="#about"
                  onClick={(e) => scrollToSection(e, 'about')}
                  className="type-button inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#1769C2] hover:bg-[#1256A1] text-white transition-colors"
                >
                  <span>Explore NUSA</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#products"
                  onClick={(e) => scrollToSection(e, 'products')}
                  className="type-button inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#D4DCE6] bg-white hover:border-[#1769C2] text-[#101B2B] hover:text-[#1769C2] transition-colors"
                >
                  <span>Discover Our Products</span>
                </a>
              </div>

              <p className="pt-3 text-[13px] text-[#5C6B7E]">{NUSA_BRAND.domain}</p>
            </div>

            {/* Hero abstract 3D visual */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#E3E8EF] bg-[#F7F8FA] shadow-[0_28px_60px_-32px_rgba(16,27,43,0.22)]">
                <div className="aspect-[4/3] w-full">
                  <img
                    src={NUSA_BRAND.assets.heroAbstract}
                    alt="Abstract glass and metallic connected geometry representing NUSA technology and innovation"
                    className="w-full h-full object-cover"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About NUSA */}
      <section id="about" className="py-20 sm:py-24 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <div className="rounded-2xl overflow-hidden border border-[#E3E8EF] bg-[#F7F8FA]">
                  <div className="aspect-[4/3] w-full">
                    <img
                      src={NUSA_BRAND.assets.aboutVision}
                      alt="Minimalist architectural interior with sunlit glass and clean navy-blue lines representing purposeful innovation"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
                <div className="space-y-3">
                  <p className="type-eyebrow text-[#1769C2]">ABOUT NUSA</p>
                  <h2 className="type-section-title text-[#101B2B]">
                    Technology With Purpose. Innovation With Impact.
                  </h2>
                </div>

                <div className="space-y-4 type-body text-[#3A4859]">
                  <p>
                    NUSA is a modern technology and innovation company focused on shaping practical,
                    dependable digital solutions.
                  </p>
                  <p>
                    We believe technology should simplify complexity, strengthen human capability,
                    and connect people and organizations inside systems that grow with them.
                  </p>
                </div>

                <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#E3E8EF]">
                  {ABOUT_PRINCIPLES.map((principle) => (
                    <div key={principle.title} className="space-y-2">
                      <h3 className="font-display text-[15px] font-bold text-[#101B2B] leading-snug">
                        {principle.title}
                      </h3>
                      <p className="text-[13.5px] leading-relaxed text-[#5C6B7E]">
                        {principle.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* What We Do */}
      <section
        id="what-we-do"
        className="py-20 sm:py-24 lg:py-28 bg-[#F7F8FA] border-y border-[#E3E8EF]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="type-eyebrow text-[#1769C2]">WHAT WE DO</p>
              <h2 className="type-section-title text-[#101B2B]">
                Turning Ideas Into Intelligent Solutions.
              </h2>
              <p className="type-lead text-[#3A4859]">
                From product conception to full ecosystem integration, NUSA builds focused
                capabilities tailored to real operational goals.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = CAPABILITY_ICONS[cap.id] ?? Sparkles;
              return (
                <Reveal key={cap.id} delayMs={idx * 60}>
                  <div className="nusa-surface-card p-7 h-full flex flex-col gap-5">
                    <span className="w-11 h-11 rounded-xl bg-[#EAF2FC] text-[#1769C2] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-2.5">
                      <p className="text-[11.5px] font-display font-bold tracking-[0.12em] text-[#5C6B7E]">
                        {cap.title}
                      </p>
                      <h3 className="type-card-title text-[#101B2B]">{cap.heading}</h3>
                      <p className="type-body-sm text-[#3A4859]">{cap.description}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Products — Flagship ONLY */}
      <section
        id="products"
        className="py-20 sm:py-24 lg:py-28 bg-[#EAF2FC]/55 border-b border-[#DCE7F4]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="type-eyebrow text-[#1769C2]">OUR PRODUCTS</p>
              <h2 className="type-section-title text-[#101B2B]">
                Innovation You Can Experience.
              </h2>
            </div>
          </Reveal>

          <Reveal delayMs={60}>
            <NusaBusinessOsShowcase />
          </Reveal>
        </div>
      </section>

      {/* Technology & Innovation */}
      <section id="technology" className="py-20 sm:py-24 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="type-eyebrow text-[#1769C2]">TECHNOLOGY &amp; INNOVATION</p>
              <h2 className="type-section-title text-[#101B2B]">
                Technology That Moves Possibilities Forward.
              </h2>
              <p className="type-lead text-[#3A4859]">
                Six interconnected disciplines work together inside our engineering foundation to
                deliver adaptable, maintainable, and scalable systems.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={60}>
            <NusaTechEcosystem />
          </Reveal>
        </div>
      </section>

      {/* Our Markets */}
      <section
        id="markets"
        className="py-20 sm:py-24 lg:py-28 bg-[#F7F8FA] border-y border-[#E3E8EF]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="type-eyebrow text-[#1769C2]">OUR MARKETS</p>
              <h2 className="type-section-title text-[#101B2B]">
                Empowering People. Enabling Businesses.
              </h2>
              <p className="type-lead text-[#3A4859]">
                Flexible digital architecture built to serve individual practitioners, agile
                startups, growing companies, and large institutions.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MARKET_SEGMENTS.map((segment, idx) => {
              const Icon = MARKET_ICONS[segment.id] ?? Users;
              return (
                <Reveal key={segment.id} delayMs={idx * 45}>
                  <div className="nusa-surface-card p-7 h-full space-y-4">
                    <span className="w-10 h-10 rounded-lg bg-[#EAF2FC] text-[#1769C2] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-2">
                      <h3 className="type-card-title text-[#101B2B]">{segment.title}</h3>
                      <p className="type-body-sm text-[#3A4859]">{segment.description}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Insights */}
      <section id="insights" className="py-20 sm:py-24 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="type-eyebrow text-[#1769C2]">INSIGHTS</p>
              <h2 className="type-section-title text-[#101B2B]">
                Ideas, Perspectives &amp; The Future.
              </h2>
              <p className="type-lead text-[#3A4859]">
                Notes and editorial perspectives exploring connected systems, applied intelligence,
                and thoughtful software architecture.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={60}>
            <NusaInsightsSection />
          </Reveal>
        </div>
      </section>

      {/* Let's Connect */}
      <section
        id="contact"
        className="py-20 sm:py-24 lg:py-28 bg-[#F7F8FA] border-t border-[#E3E8EF]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal>
            <NusaContactSection />
          </Reveal>
        </div>
      </section>
    </main>
  );
}

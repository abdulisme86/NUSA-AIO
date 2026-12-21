import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NUSA_BRAND } from '../../data/nusaLandingData';

export function LegalPage({ doc }: { doc: 'privacy' | 'terms' }) {
  const isPrivacy = doc === 'privacy';

  return (
    <main className="bg-[#F7F8FA] min-h-[75vh] py-14 sm:py-20 text-[#101B2B]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 type-body-sm font-medium text-[#5C6B7E] hover:text-[#1769C2] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <article className="rounded-2xl border border-[#E3E8EF] bg-white p-7 sm:p-11 space-y-7">
          <header className="space-y-2.5 border-b border-[#E3E8EF] pb-6">
            <p className="type-eyebrow text-[#1769C2]">
              {NUSA_BRAND.name} <span className="mx-1.5 text-[#CBD5E1]">·</span>{' '}
              {NUSA_BRAND.legalEntity}
            </p>
            <h1 className="type-page-title text-[#101B2B]">
              {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
            </h1>
            <p className="type-meta text-[#5C6B7E]">
              {NUSA_BRAND.domain} <span className="mx-1.5 text-[#CBD5E1]">·</span>{' '}
              {NUSA_BRAND.tagline}
            </p>
          </header>

          {isPrivacy ? (
            <div className="space-y-6 type-body text-[#3A4859]">
              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Information Collected</h2>
                <p>
                  When you submit an inquiry through {NUSA_BRAND.domain},{' '}
                  {NUSA_BRAND.legalEntity} collects only the details you provide: full name,
                  optional company name, email address, subject, and message.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Purpose of Processing</h2>
                <p>
                  Submitted contact details are used solely to respond to inquiries, schedule
                  product walkthroughs for NUSA BUSINESS OS, or discuss potential collaborations. We
                  do not sell personal information to third parties.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Workspace Data Separation</h2>
                <p>
                  Within authenticated NUSA workspace environments, organizational documents,
                  workflows, records, and access permissions are scoped strictly to authorized
                  members and roles.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Contact &amp; Requests</h2>
                <p>
                  For privacy inquiries or requests regarding submitted contact records, please use
                  the contact form on our homepage or reach out once official corporate channels are
                  published.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-6 type-body text-[#3A4859]">
              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Website Scope</h2>
                <p>
                  This corporate website introduces {NUSA_BRAND.name}, along with its flagship
                  product NUSA BUSINESS OS, capabilities, technology disciplines, and markets
                  served.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Product &amp; Editorial Previews</h2>
                <p>
                  Interactive dashboard mockups and illustrative editorial insight entries are
                  provided to demonstrate product structure and reading layout prior to formal
                  deployment or publication.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Intellectual Property</h2>
                <p>
                  All NUSA trademarks, wordmarks, visual designs, software interfaces, and written
                  materials displayed on {NUSA_BRAND.domain} remain the property of{' '}
                  {NUSA_BRAND.legalEntity} unless otherwise agreed in writing.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="type-card-title text-[#101B2B]">Updates to These Terms</h2>
                <p>
                  These terms may be updated periodically as NUSA expands its products, services,
                  and published corporate resources.
                </p>
              </section>
            </div>
          )}
        </article>
      </div>
    </main>
  );
}

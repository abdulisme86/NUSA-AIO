import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { SoftwarePreview } from '../../components/shared/SoftwarePreview';
import { StatusLabel } from '../../components/shared/StatusLabel';
import { PRODUCTS_CATALOG } from '../../data/products';
import { SOLUTIONS_CATALOG } from '../../data/solutions';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = PRODUCTS_CATALOG.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="type-subsection-title text-[#062B47]">Capability Suite Not Found</h1>
        <Link
          to="/capabilities"
          className="inline-flex items-center gap-2 type-body-sm font-semibold text-[#0B639F] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Capabilities</span>
        </Link>
      </div>
    );
  }

  const relatedSolutions = SOLUTIONS_CATALOG.filter((s) =>
    product.relatedSolutionSlugs.includes(s.slug),
  );

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-12 lg:py-16">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <Link
              to="/capabilities"
              className="inline-flex items-center gap-1.5 type-body-sm font-medium text-[#556C7D] hover:text-[#062B47]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Capabilities Overview</span>
            </Link>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 type-meta">
                <span className="font-semibold text-[#0B639F]">{product.category}</span>
                <span className="text-[#556C7D]" aria-hidden="true">·</span>
                <StatusLabel status={product.status} />
              </div>
              <h1 className="type-page-title text-[#062B47] text-balance">{product.name}</h1>
              <p className="type-lead text-[#556C7D]">{product.introduction}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={product.workplaceTarget}
                className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg transition-colors"
              >
                <span>Open in NUSA</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to={`/contact?inquiry=demo&product=${encodeURIComponent(product.name)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-[#062B47] bg-[#E6F5F6] hover:bg-[#d5ecee] border border-[#DCE7EE] rounded-lg transition-colors"
              >
                <span>Request Walkthrough</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <SoftwarePreview module={product.previewModule} />
          </div>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-card-title text-[#062B47]">Challenges Addressed</h2>
            <ul className="space-y-2.5 type-body-sm text-[#556C7D]">
              {product.challenges.map((ch) => (
                <li key={ch} className="leading-relaxed">
                  {ch}
                </li>
              ))}
            </ul>
          </div>

          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-card-title text-[#062B47]">Core Capabilities</h2>
            <ul className="space-y-2.5 type-body-sm text-[#162C3D]">
              {product.keyFeatures.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[#0E9AA7] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-card-title text-[#062B47]">Intended Teams &amp; Users</h2>
            <ul className="space-y-2 type-body-sm text-[#162C3D]">
              {product.targetUsers.map((user) => (
                <li key={user} className="py-1.5 border-b border-[#F4F8FA] last:border-b-0">
                  {user}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="nusa-card p-6 sm:p-8 space-y-4">
          <h2 className="type-subsection-title text-[#062B47]">Operational Integration Steps</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {product.workflow.map((step) => (
              <div
                key={step.stage}
                className="p-4 rounded-xl border border-[#DCE7EE] bg-[#F4F8FA] space-y-1.5"
              >
                <p className="font-mono text-xs font-bold text-[#0E9AA7]">{step.stage}</p>
                <p className="type-body-sm text-[#162C3D]">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {relatedSolutions.length > 0 && (
          <div className="nusa-card p-6 space-y-4">
            <h2 className="type-subsection-title text-[#062B47]">Related Solutions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedSolutions.map((sol) => (
                <Link
                  key={sol.slug}
                  to={`/solutions/${sol.slug}`}
                  className="border border-[#DCE7EE] rounded-xl p-5 hover:border-[#0B639F] transition-colors block space-y-1.5"
                >
                  <p className="type-card-title text-[#062B47]">{sol.title}</p>
                  <p className="type-body-sm text-[#556C7D]">{sol.shortSummary}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

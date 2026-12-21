import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { SITE_CONFIG } from '../../data/siteConfig';

const INQUIRY_CATEGORIES = [
  'Platform Demo Request',
  'Business Operations Solutions',
  'Logistics & Supply Chain Solutions',
  'Digital Transformation Solutions',
  'AI Assistants & Integration',
  'Technology Partnership',
  'Industry Solution Inquiry',
  'General Inquiry',
] as const;

type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number];

interface FormState {
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  inquiryType: InquiryCategory;
  subject: string;
  message: string;
  consent: boolean;
}

export function ContactPage() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState<FormState>({
    fullName: '',
    organization: '',
    email: '',
    phone: '',
    inquiryType: 'Platform Demo Request',
    subject: '',
    message: '',
    consent: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const inquiryParam = searchParams.get('inquiry');
    const productParam = searchParams.get('product');
    const subjectParam = searchParams.get('subject');

    setForm((prev) => ({
      ...prev,
      inquiryType:
        inquiryParam === 'partnership'
          ? 'Technology Partnership'
          : inquiryParam === 'demo' || inquiryParam === 'sales'
            ? 'Platform Demo Request'
            : INQUIRY_CATEGORIES.includes(inquiryParam as InquiryCategory)
              ? (inquiryParam as InquiryCategory)
              : prev.inquiryType,
      subject: productParam
        ? `Inquiry: ${productParam}`
        : subjectParam
          ? subjectParam
          : prev.subject,
    }));
  }, [searchParams]);

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = t({ en: 'Please enter your full name.', id: 'Harap masukkan nama lengkap Anda.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = t({ en: 'Please enter a valid email address.', id: 'Harap masukkan alamat email yang valid.' });
    }
    if (form.subject.trim().length < 3) {
      next.subject = t({ en: 'Please provide a brief inquiry subject.', id: 'Harap isi subjek permintaan secara singkat.' });
    }
    if (form.message.trim().length < 15) {
      next.message = t({
        en: 'Please include at least 15 characters describing your needs.',
        id: 'Harap tuliskan minimal 15 karakter mengenai kebutuhan perusahaan Anda.',
      });
    }
    if (!form.consent) {
      next.consent = t({
        en: 'Please accept the Privacy Policy before submitting.',
        id: 'Harap setujui Kebijakan Privasi sebelum mengirim.',
      });
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      const composedMessage = form.phone.trim()
        ? `Phone: ${form.phone.trim()}\n\n${form.message.trim()}`
        : form.message.trim();

      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          organization: form.organization.trim() || 'Independent / Not specified',
          email: form.email.trim(),
          inquiryType: form.inquiryType,
          subject: form.subject.trim(),
          message: composedMessage,
        }),
      });
      const data = (await res.json()) as { referenceCode?: string; error?: string };
      if (!res.ok || !data.referenceCode) {
        throw new Error(data.error || 'Could not save your inquiry.');
      }
      setSubmittedRef(data.referenceCode);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to send inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-14 lg:py-18">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="type-eyebrow text-[#0B639F]">
            {t({ en: 'CONTACT & PARTNERSHIPS · NUSA', id: 'KONTAK & KEMITRAAN · NUSA' })}
          </p>
          <h1 className="type-page-title text-[#062B47] text-balance">
            {t({
              en: 'Connect With PT. PALAPA NUSATECH ASIA.',
              id: 'Terhubung dengan PT. PALAPA NUSATECH ASIA.',
            })}
          </h1>
          <p className="type-lead text-[#556C7D] max-w-2xl">
            {t({
              en: 'Schedule a platform walkthrough, explore technology partnerships, or discuss how NUSA can support your business operations across Indonesia and Asia.',
              id: 'Jadwalkan pengenalan platform, jajaki kemitraan teknologi, atau diskusikan kebutuhan operasional bisnis Anda di Indonesia dan Asia.',
            })}
          </p>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-6">
          <div className="nusa-card p-6 space-y-4">
            <h2 className="type-card-title text-[#062B47]">
              {t({ en: 'Direct Channels', id: 'Saluran Kontak' })}
            </h2>
            <div className="space-y-3 type-body-sm text-[#556C7D]">
              <div>
                <p className="type-meta font-semibold text-[#0B639F]">Corporate Desk</p>
                <p className="text-[#062B47] font-medium">{SITE_CONFIG.contactChannels.emailPlaceholder}</p>
              </div>
              <div>
                <p className="type-meta font-semibold text-[#0B639F]">WhatsApp</p>
                <p className="text-[#062B47] font-medium">{SITE_CONFIG.contactChannels.whatsappPlaceholder}</p>
              </div>
              <div>
                <p className="type-meta font-semibold text-[#0B639F]">LinkedIn</p>
                <p className="text-[#062B47] font-medium">{SITE_CONFIG.contactChannels.linkedinPlaceholder}</p>
              </div>
            </div>
            <p className="pt-3 border-t border-[#DCE7EE] type-meta text-[#556C7D]">
              {SITE_CONFIG.contactChannels.notice}
            </p>
          </div>

          <div className="nusa-card p-6 space-y-3">
            <h3 className="type-card-title text-[#062B47]">
              {t({ en: 'What Happens Next', id: 'Tahapan Berikutnya' })}
            </h3>
            <ul className="space-y-2 type-body-sm text-[#556C7D]">
              <li className="py-1.5 border-b border-[#F4F8FA]">
                1. {t({ en: 'Review your goals & operational priorities', id: 'Tinjau tujuan & prioritas operasional Anda' })}
              </li>
              <li className="py-1.5 border-b border-[#F4F8FA]">
                2. {t({ en: 'Live walkthrough of the unified NUSA platform', id: 'Pengenalan langsung platform terpadu NUSA' })}
              </li>
              <li className="py-1.5 border-b border-[#F4F8FA]">
                3. {t({ en: 'Preview permission-scoped AI assistants', id: 'Tinjau asisten AI berbasis otorisasi' })}
              </li>
              <li className="py-1.5">
                4. {t({ en: 'Agree on phased onboarding & API scope', id: 'Susun tahapan implementasi & integrasi API' })}
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#DCE7EE] rounded-xl p-6 sm:p-8">
          {submittedRef ? (
            <div className="py-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-[#0E9AA7] font-semibold type-body-sm">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>
                  {t({ en: 'Inquiry Recorded', id: 'Permintaan Tercatat' })} ({submittedRef})
                </span>
              </div>
              <h2 className="type-subsection-title text-[#062B47]">
                {t({ en: `Thank you, ${form.fullName}`, id: `Terima kasih, ${form.fullName}` })}
              </h2>
              <p className="type-body text-[#556C7D] max-w-xl">
                {t({
                  en: `Your ${form.inquiryType} submission regarding "${form.subject}" has been saved with reference ${submittedRef} for follow-up by the NUSA team.`,
                  id: `Permintaan ${form.inquiryType} Anda mengenai "${form.subject}" telah tersimpan dengan kode referensi ${submittedRef}.`,
                })}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setForm({
                    fullName: '',
                    organization: '',
                    email: '',
                    phone: '',
                    inquiryType: 'Platform Demo Request',
                    subject: '',
                    message: '',
                    consent: false,
                  });
                }}
                className="px-5 py-2.5 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg cursor-pointer"
              >
                {t({ en: 'Submit Another Request', id: 'Kirim Permintaan Lain' })}
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5" noValidate>
              <h2 className="type-subsection-title text-[#062B47]">
                {t({ en: 'Send an Inquiry', id: 'Kirim Pertanyaan atau Permintaan' })}
              </h2>

              {submitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-red-800 type-body-sm"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block type-label text-[#162C3D]">
                    {t({ en: 'Full Name *', id: 'Nama Lengkap *' })}
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-[0.9375rem] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
                  />
                  {errors.fullName && (
                    <p className="mt-1 type-meta text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="organization" className="block type-label text-[#162C3D]">
                    {t({ en: 'Company / Organization (optional)', id: 'Perusahaan / Organisasi (opsional)' })}
                  </label>
                  <input
                    id="organization"
                    type="text"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-[0.9375rem] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="block type-label text-[#162C3D]">
                    {t({ en: 'Work Email *', id: 'Email Kerja *' })}
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-[0.9375rem] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
                  />
                  {errors.email && <p className="mt-1 type-meta text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="phone" className="block type-label text-[#162C3D]">
                    {t({ en: 'Phone / WhatsApp (optional)', id: 'Telepon / WhatsApp (opsional)' })}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-[0.9375rem] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inquiryType" className="block type-label text-[#162C3D]">
                    {t({ en: 'Inquiry Category', id: 'Kategori Permintaan' })}
                  </label>
                  <select
                    id="inquiryType"
                    value={form.inquiryType}
                    onChange={(e) =>
                      setForm({ ...form, inquiryType: e.target.value as InquiryCategory })
                    }
                    className="mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-[0.9375rem] border border-[#DCE7EE] rounded-lg bg-white focus:outline-none focus:border-[#0B639F]"
                  >
                    {INQUIRY_CATEGORIES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="subject" className="block type-label text-[#162C3D]">
                    {t({ en: 'Subject / Focus Area *', id: 'Subjek / Area Fokus *' })}
                  </label>
                  <input
                    id="subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder={t({
                      en: 'e.g. Operations, Documents & AI Assistants',
                      id: 'cth. Operasional, Dokumen & Asisten AI',
                    })}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-[0.9375rem] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
                  />
                  {errors.subject && (
                    <p className="mt-1 type-meta text-red-600">{errors.subject}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block type-label text-[#162C3D]">
                  {t({ en: 'Project or Operational Context *', id: 'Konteks Proyek atau Operasional *' })}
                </label>
                <textarea
                  id="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={t({
                    en: 'Tell us about your teams, systems, or goals you want connected inside NUSA...',
                    id: 'Ceritakan tim, sistem, atau kebutuhan yang ingin Anda satukan di dalam NUSA...',
                  })}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-base sm:text-[0.9375rem] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
                />
                {errors.message && <p className="mt-1 type-meta text-red-600">{errors.message}</p>}
              </div>

              <div>
                <label className="flex items-start gap-2.5 type-body-sm text-[#556C7D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                    className="mt-1 accent-[#0B639F]"
                  />
                  <span>
                    {t({
                      en: 'I consent to PT. PALAPA NUSATECH ASIA processing this inquiry in accordance with the ',
                      id: 'Saya menyetujui PT. PALAPA NUSATECH ASIA memproses permintaan ini sesuai dengan ',
                    })}
                    <Link to="/privacy" className="text-[#0B639F] underline">
                      {t({ en: 'Privacy Policy', id: 'Kebijakan Privasi' })}
                    </Link>
                    .
                  </span>
                </label>
                {errors.consent && <p className="mt-1 type-meta text-red-600">{errors.consent}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 type-button text-white bg-[#0B639F] hover:bg-[#062B47] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {submitting
                  ? t({ en: 'Submitting...', id: 'Mengirim...' })
                  : t({ en: 'Submit Inquiry', id: 'Kirim Permintaan' })}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

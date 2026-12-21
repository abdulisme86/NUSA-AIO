import React, { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Globe, Mail, MapPin } from 'lucide-react';
import { NUSA_BRAND } from '../../data/nusaLandingData';

interface FormState {
  fullName: string;
  company: string;
  email: string;
  subject: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  company: '',
  email: '',
  subject: '',
  message: '',
};

export function NusaContactSection() {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [referenceCode, setReferenceCode] = useState('');

  const focusForm = () => {
    nameInputRef.current?.focus();
    nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (!fullName || !email || !subject || !message) {
      setError('Please complete your full name, email address, subject, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          organization: form.company.trim() || 'Not specified',
          email,
          inquiryType: 'General Inquiry',
          subject,
          message,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          typeof payload?.error === 'string'
            ? payload.error
            : 'Unable to send your message right now. Please try again.'
        );
      }

      setReferenceCode(payload?.referenceCode || 'SUBMITTED');
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
      {/* Left narrative & configurable contact info */}
      <div className="lg:col-span-5 space-y-8">
        <div className="space-y-4">
          <p className="type-eyebrow text-[#1769C2]">LET&apos;S CONNECT</p>
          <h2 className="type-section-title text-[#101B2B]">
            Let&apos;s Build What&apos;s Next.
          </h2>
          <p className="type-lead text-[#3A4859]">
            Have an idea, business need, or opportunity for collaboration? Connect with NUSA and
            let&apos;s explore how we can create meaningful solutions together.
          </p>
        </div>

        <button
          type="button"
          onClick={focusForm}
          className="type-button inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1769C2] hover:bg-[#1256A1] text-white transition-colors"
        >
          <span>Get in Touch</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="pt-6 border-t border-[#E3E8EF] space-y-4">
          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-[#1769C2] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <p className="type-label text-[#101B2B]">{NUSA_BRAND.contactConfig.emailLabel}</p>
              <p className="text-[12.5px] text-[#5C6B7E]">Configurable email placeholder</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Globe className="w-4 h-4 text-[#1769C2] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <p className="type-label text-[#101B2B]">{NUSA_BRAND.domain}</p>
              <p className="text-[12.5px] text-[#5C6B7E]">{NUSA_BRAND.legalEntity}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#1769C2] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <p className="type-label text-[#101B2B]">{NUSA_BRAND.contactConfig.locationLabel}</p>
              <p className="text-[12.5px] text-[#5C6B7E]">Regional corporate footprint</p>
            </div>
          </div>

          <p className="text-[12px] text-[#5C6B7E] pt-2 leading-relaxed">
            {NUSA_BRAND.contactConfig.notice}
          </p>
        </div>
      </div>

      {/* Right clean validated form */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-[#E3E8EF] bg-white p-6 sm:p-9 shadow-[0_18px_40px_-28px_rgba(16,27,43,0.16)]">
          {referenceCode ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#EAF2FC] text-[#1769C2] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="type-subsection-title text-[#101B2B]">Message Received</h3>
                <p className="type-body-sm text-[#3A4859]">
                  Thank you for reaching out to NUSA. Your inquiry has been recorded with reference{' '}
                  <span className="font-mono font-semibold text-[#101B2B]">{referenceCode}</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReferenceCode('')}
                className="type-button inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E3E8EF] text-[#101B2B] hover:border-[#1769C2] hover:text-[#1769C2] transition-colors mt-2"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="nusa-full-name" className="block type-label text-[#101B2B]">
                    Full Name <span className="text-[#1769C2]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="nusa-full-name"
                    name="fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DCE6] bg-white text-[#101B2B] placeholder:text-[#8A97A8] text-[15px] focus:border-[#1769C2] focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="nusa-company" className="block type-label text-[#101B2B]">
                    Company
                  </label>
                  <input
                    id="nusa-company"
                    name="company"
                    type="text"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Company or organization"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DCE6] bg-white text-[#101B2B] placeholder:text-[#8A97A8] text-[15px] focus:border-[#1769C2] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="nusa-email" className="block type-label text-[#101B2B]">
                    Email Address <span className="text-[#1769C2]">*</span>
                  </label>
                  <input
                    id="nusa-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DCE6] bg-white text-[#101B2B] placeholder:text-[#8A97A8] text-[15px] focus:border-[#1769C2] focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="nusa-subject" className="block type-label text-[#101B2B]">
                    Subject <span className="text-[#1769C2]">*</span>
                  </label>
                  <input
                    id="nusa-subject"
                    name="subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="How can we collaborate?"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DCE6] bg-white text-[#101B2B] placeholder:text-[#8A97A8] text-[15px] focus:border-[#1769C2] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nusa-message" className="block type-label text-[#101B2B]">
                  Message <span className="text-[#1769C2]">*</span>
                </label>
                <textarea
                  id="nusa-message"
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Share your goals, timeline, or question."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DCE6] bg-white text-[#101B2B] placeholder:text-[#8A97A8] text-[15px] focus:border-[#1769C2] focus:outline-none transition-colors resize-y"
                />
              </div>

              {error && (
                <p role="alert" className="text-[13.5px] font-medium text-[#B42318]">
                  {error}
                </p>
              )}

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[12.5px] text-[#5C6B7E]">
                  Required fields are marked with <span className="text-[#1769C2]">*</span>
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="type-button inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#101B2B] hover:bg-[#1769C2] disabled:opacity-60 text-white transition-colors"
                >
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

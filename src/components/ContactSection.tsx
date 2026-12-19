import React, { useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Send } from 'lucide-react';
import { CREATIVE_TYPE_OPTIONS, type SiteSettings } from '../types';
import { Reveal } from './Reveal';

const TARGET_EMAIL = 'zentrox0205@gmail.com';
const FORMSUBMIT_URL = `https://formsubmit.co/ajax/${TARGET_EMAIL}`;

interface ContactSectionProps {
  settings: SiteSettings;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [websiteOrInstagram, setWebsiteOrInstagram] = useState('');
  const [creativeType, setCreativeType] = useState<string>(CREATIVE_TYPE_OPTIONS[0]);
  const [budget, setBudget] = useState('');
  const [details, setDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const destinationEmail = settings.email || TARGET_EMAIL;

  const whatsappHref = `https://wa.me/${(settings.whatsapp_number || '').replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    settings.whatsapp_message || 'Hi ZENTROX, I would like to discuss a creative project.'
  )}`;

  const buildMailtoFallback = () => {
    const subject = encodeURIComponent(
      `New Project Inquiry — ${brand.trim() || name.trim() || 'ZENTROX'}`
    );
    const body = encodeURIComponent(
      [
        `Name: ${name.trim()}`,
        `Brand / Company: ${brand.trim()}`,
        `Email: ${email.trim()}`,
        whatsapp.trim() ? `WhatsApp: ${whatsapp.trim()}` : '',
        websiteOrInstagram.trim() ? `Website / Instagram: ${websiteOrInstagram.trim()}` : '',
        `Creative Required: ${creativeType}`,
        budget ? `Budget: ${budget}` : '',
        '',
        'Project Details:',
        details.trim(),
      ]
        .filter(Boolean)
        .join('\n')
    );
    return `mailto:${destinationEmail}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !brand.trim() || !email.trim() || !details.trim()) {
      setError('Please fill in your name, brand, email, and project details.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(FORMSUBMIT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `New ZENTROX Inquiry: ${brand.trim()} (${creativeType})`,
          _template: 'table',
          _captcha: 'false',
          _replyto: email.trim(),
          Name: name.trim(),
          'Brand / Company': brand.trim(),
          Email: email.trim(),
          'WhatsApp Number': whatsapp.trim() || 'Not provided',
          'Website / Instagram': websiteOrInstagram.trim() || 'Not provided',
          'Creative Required': creativeType,
          'Project Budget': budget || settings.budget_options[0] || 'Not specified',
          'Project Details': details.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data?.success === 'false' || data?.success === false) {
        throw new Error(
          data?.message ||
            `Could not send directly. You can email us directly at ${destinationEmail}.`
        );
      }

      setSubmitted(true);
      setName('');
      setBrand('');
      setEmail('');
      setWhatsapp('');
      setWebsiteOrInstagram('');
      setDetails('');
    } catch (err: any) {
      setError(
        err?.message ||
          `Unable to send message right now. Please email us directly at ${destinationEmail}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const focusFirstField = () => {
    setSubmitted(false);
    setTimeout(() => {
      document.getElementById('inquiry-name')?.focus();
    }, 50);
  };

  const inputClass =
    'w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-[14.5px] text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#6C3BFF] focus:bg-white/[0.07]';
  const labelClass = 'mb-2 block text-[12px] font-medium uppercase tracking-[0.12em] text-white/60';

  return (
    <section
      id="contact"
      className="scroll-mt-[72px] bg-[#111111] py-24 text-[#F8F8F6] sm:py-28 lg:py-32"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Copy & Direct Actions */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-white/50">
                Start a Project
              </p>
              <h2 className="mt-3 font-display text-[38px] font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-[48px] lg:text-[52px]">
                Let&apos;s Create Something That Stands Out.
              </h2>
              <p className="mt-6 text-[16px] leading-[1.7] text-white/65">
                Tell us about your brand, your product, and the creative content
                you&apos;re looking for. Every inquiry goes straight to our inbox.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={focusFirstField}
                  className="inline-flex items-center justify-center rounded-full bg-[#6C3BFF] px-7 py-3.5 text-[14.5px] font-medium text-white transition-colors hover:bg-[#5829E8]"
                >
                  Start a Project
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-[14.5px] font-medium text-white transition-colors hover:border-white hover:bg-white/10"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </div>

              <div className="mt-12 border-t border-white/10 pt-8 text-[14px] text-white/55">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white/40">
                  Direct Studio Email
                </p>
                <a
                  href={`mailto:${destinationEmail}`}
                  className="mt-2 inline-block font-display text-[19px] font-medium text-white transition-colors hover:text-[#B39BFF]"
                >
                  {destinationEmail}
                </a>
              </div>
            </Reveal>
          </div>

          {/* Right Form — sends straight to zentrox0205@gmail.com */}
          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-9 lg:p-10">
                {submitted ? (
                  <div className="py-12 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#6C3BFF]/20 text-[#9B7CFF]">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h3 className="mt-6 font-display text-[26px] font-semibold text-white">
                      Message Sent
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-white/65">
                      Thanks for reaching out to ZENTROX. Your project brief has been
                      sent directly to <span className="text-white">{destinationEmail}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-8 rounded-full border border-white/20 px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:border-white hover:bg-white/10"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="inquiry-name" className={labelClass}>
                          Name *
                        </label>
                        <input
                          id="inquiry-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="inquiry-brand" className={labelClass}>
                          Brand / Company *
                        </label>
                        <input
                          id="inquiry-brand"
                          type="text"
                          required
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          placeholder="Brand name"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="inquiry-email" className={labelClass}>
                          Email *
                        </label>
                        <input
                          id="inquiry-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@brand.com"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="inquiry-whatsapp" className={labelClass}>
                          WhatsApp Number (Optional)
                        </label>
                        <input
                          id="inquiry-whatsapp"
                          type="tel"
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="+1 555 000 0000"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="inquiry-website" className={labelClass}>
                          Website or Instagram
                        </label>
                        <input
                          id="inquiry-website"
                          type="text"
                          value={websiteOrInstagram}
                          onChange={(e) => setWebsiteOrInstagram(e.target.value)}
                          placeholder="yourbrand.com or @yourbrand"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="inquiry-type" className={labelClass}>
                          Creative Required *
                        </label>
                        <select
                          id="inquiry-type"
                          value={creativeType}
                          onChange={(e) => setCreativeType(e.target.value)}
                          className={`${inputClass} bg-[#1E1E1E]`}
                        >
                          {CREATIVE_TYPE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt} className="bg-[#171717] text-white">
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="inquiry-budget" className={labelClass}>
                        Project Budget
                      </label>
                      <select
                        id="inquiry-budget"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className={`${inputClass} bg-[#1E1E1E]`}
                      >
                        <option value="" className="bg-[#171717] text-white/60">
                          Select an estimated budget range
                        </option>
                        {settings.budget_options.map((tier) => (
                          <option key={tier} value={tier} className="bg-[#171717] text-white">
                            {tier}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="inquiry-details" className={labelClass}>
                        Project Details *
                      </label>
                      <textarea
                        id="inquiry-details"
                        rows={4}
                        required
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                        placeholder="Share a quick overview of your product, target audience, and desired video formats..."
                        className={inputClass}
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-200"
                      >
                        <p>{error}</p>
                        <a
                          href={buildMailtoFallback()}
                          className="mt-2 inline-flex items-center gap-1.5 font-medium text-white underline hover:text-[#B39BFF]"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Open in Email App instead
                        </a>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F8F8F6] px-7 py-4 text-[14.5px] font-semibold text-[#111111] transition-all duration-200 hover:bg-[#6C3BFF] hover:text-white disabled:opacity-60"
                    >
                      {submitting ? 'Sending to ZENTROX...' : 'Send Project Brief'}
                      {!submitting && <Send className="h-4 w-4" />}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

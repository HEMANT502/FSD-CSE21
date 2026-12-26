import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Info,
  Linkedin,
  Loader2,
  Mail,
  RotateCcw,
  Send,
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import { CONTACT_CONFIG, PERSONAL_INFO } from '../data/portfolioData';
import {
  buildMailtoUrl,
  isHoneypotTriggered,
  validateContactForm,
} from '../utils/contact';
import { createFadeUp } from '../utils/motion';
import '../styles/contact.css';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '', // honeypot field for automated bots
};

export default function Contact({ onNotify }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'info' | 'success' | 'error', message, mailtoUrl? }
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    if (touched[name]) {
      const nextErrors = validateContactForm(nextForm, CONTACT_CONFIG.maxMessageLength);
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name] || '' }));
    } else if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (status) setStatus(null);
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name === 'website') return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldErrors = validateContactForm(form, CONTACT_CONFIG.maxMessageLength);
    setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] || '' }));
  };

  const copyTextWithFallback = async (text) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const tempArea = document.createElement('textarea');
    tempArea.value = text;
    tempArea.setAttribute('readonly', '');
    tempArea.style.position = 'fixed';
    tempArea.style.opacity = '0';
    document.body.appendChild(tempArea);
    tempArea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(tempArea);
    return ok;
  };

  const handleCopyEmail = async () => {
    try {
      const ok = await copyTextWithFallback(PERSONAL_INFO.email);
      if (!ok) throw new Error('Copy unavailable');
      setCopied(true);
      onNotify?.({ type: 'success', message: 'Email address copied to clipboard.' });
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      onNotify?.({
        type: 'info',
        message: `Could not copy automatically. Email: ${PERSONAL_INFO.email}`,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isHoneypotTriggered(form.website)) {
      setForm(INITIAL_FORM);
      setTouched({});
      setErrors({});
      return;
    }

    const validationErrors = validateContactForm(form, CONTACT_CONFIG.maxMessageLength);
    if (Object.keys(validationErrors).length > 0) {
      setTouched({ name: true, email: true, subject: true, message: true });
      setErrors(validationErrors);
      setStatus(null);
      return;
    }

    setErrors({});
    const endpoint = CONTACT_CONFIG.endpoint?.trim();

    if (!endpoint) {
      setStatus({
        type: 'info',
        message:
          'Your form looks great! Direct message sending is not configured yet because no backend or email service endpoint is connected. Use the button below to open this pre-filled draft in your email app, or configure VITE_CONTACT_ENDPOINT in portfolioData.js / .env.',
        mailtoUrl: buildMailtoUrl(PERSONAL_INFO.email, form),
      });
      return;
    }

    setSubmitting(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      setForm(INITIAL_FORM);
      setTouched({});
      setStatus({
        type: 'success',
        message: 'Message sent successfully! Thank you for reaching out — I will get back to you soon.',
      });
      onNotify?.({ type: 'success', message: 'Message sent successfully.' });
    } catch (error) {
      const isTimeout = error?.name === 'AbortError';
      setStatus({
        type: 'error',
        message: isTimeout
          ? 'The request timed out. Please try again or use the email draft button below.'
          : 'Could not send your message through the configured endpoint. You can still send it directly via your email app using the button below.',
        mailtoUrl: buildMailtoUrl(PERSONAL_INFO.email, form),
      });
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  const hasFormInput = Boolean(
    form.name.trim() || form.email.trim() || form.subject.trim() || form.message.trim()
  );

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setTouched({});
    setErrors({});
    setStatus(null);
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Get In Touch"
          title={CONTACT_CONFIG.heading}
          subtitle={CONTACT_CONFIG.intro}
          useGradientText
        />

        <div className="contact-grid">
          <motion.div className="contact-info-panel" {...createFadeUp(0, 24)}>
            <div className="glass-card contact-channel-card">
              <div className="contact-channel-left">
                <div className="contact-channel-icon" aria-hidden="true">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="contact-channel-label">Email</p>
                  <a
                    href={`mailto:${PERSONAL_INFO.email}`}
                    className="contact-channel-value"
                  >
                    {PERSONAL_INFO.email}
                  </a>
                </div>
              </div>

              <button
                type="button"
                className={`icon-action-btn ${copied ? 'icon-action-btn--copied' : ''}`}
                onClick={handleCopyEmail}
                aria-label={copied ? 'Email copied to clipboard' : 'Copy email address'}
                title={copied ? 'Copied!' : 'Copy email'}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>

            <div className="glass-card contact-channel-card">
              <div className="contact-channel-left">
                <div className="contact-channel-icon" aria-hidden="true">
                  <Github size={20} />
                </div>
                <div>
                  <p className="contact-channel-label">GitHub</p>
                  <a
                    href={PERSONAL_INFO.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-channel-value"
                  >
                    github.com/HEMANT502
                  </a>
                </div>
              </div>

              <a
                href={PERSONAL_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-action-btn"
                aria-label="Open GitHub profile in a new tab"
                title="Visit GitHub"
              >
                <ExternalLink size={16} />
              </a>
            </div>

            {PERSONAL_INFO.linkedinUrl && (
              <div className="glass-card contact-channel-card">
                <div className="contact-channel-left">
                  <div className="contact-channel-icon" aria-hidden="true">
                    <Linkedin size={20} />
                  </div>
                  <div>
                    <p className="contact-channel-label">LinkedIn</p>
                    <a
                      href={PERSONAL_INFO.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-channel-value"
                    >
                      Connect on LinkedIn
                    </a>
                  </div>
                </div>

                <a
                  href={PERSONAL_INFO.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="icon-action-btn"
                  aria-label="Open LinkedIn profile in a new tab"
                  title="Visit LinkedIn"
                >
                  <ExternalLink size={16} />
                </a>
              </div>
            )}

            <div className="glass-card contact-status-card">
              <h3 className="contact-status-title">
                <span className="status-dot" aria-hidden="true" />
                <span>Open to Collaborations</span>
              </h3>
              <p className="contact-status-text">
                Interested in full-stack projects, C++ problem solving, open-source learning, and
                student developer collaborations. Feel free to drop an email anytime.
              </p>
            </div>
          </motion.div>

          <motion.div className="glass-card contact-form-card" {...createFadeUp(0.08, 24)}>
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              {/* Visually hidden honeypot field to deter automated spam */}
              <div className="form-honeypot" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    className={`form-input ${errors.name ? 'form-input--error' : ''}`}
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="name"
                    maxLength={100}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'error-name' : undefined}
                  />
                  {errors.name && (
                    <span id="error-name" className="form-error" role="alert">
                      <AlertCircle size={13} aria-hidden="true" />
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email" className="form-label">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="email"
                    maxLength={160}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'error-email' : undefined}
                  />
                  {errors.email && (
                    <span id="error-email" className="form-error" role="alert">
                      <AlertCircle size={13} aria-hidden="true" />
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="contact-subject" className="form-label">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  className={`form-input ${errors.subject ? 'form-input--error' : ''}`}
                  placeholder="Project idea, opportunity, or collaboration"
                  value={form.subject}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  maxLength={140}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'error-subject' : undefined}
                />
                {errors.subject && (
                  <span id="error-subject" className="form-error" role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.subject}
                  </span>
                )}
              </div>

              <div className="form-field">
                <div className="form-label-row">
                  <label htmlFor="contact-message" className="form-label">
                    Message
                  </label>
                  <span
                    className={`form-char-count ${
                      form.message.length > CONTACT_CONFIG.maxMessageLength * 0.9
                        ? 'form-char-count--near'
                        : ''
                    }`}
                  >
                    {form.message.length} / {CONTACT_CONFIG.maxMessageLength}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  className={`form-textarea ${errors.message ? 'form-textarea--error' : ''}`}
                  placeholder="Tell me about what you'd like to build or discuss..."
                  value={form.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  maxLength={CONTACT_CONFIG.maxMessageLength}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'error-message' : undefined}
                />
                {errors.message && (
                  <span id="error-message" className="form-error" role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.message}
                  </span>
                )}
              </div>

              {status && (
                <div
                  className={`form-banner form-banner--${status.type}`}
                  role={status.type === 'error' ? 'alert' : 'status'}
                >
                  <div className="form-banner-row">
                    {status.type === 'success' && <CheckCircle2 size={17} aria-hidden="true" />}
                    {status.type === 'info' && <Info size={17} aria-hidden="true" />}
                    {status.type === 'error' && <AlertCircle size={17} aria-hidden="true" />}
                    <span>{status.message}</span>
                  </div>
                  {status.mailtoUrl && (
                    <div>
                      <a href={status.mailtoUrl} className="btn btn-secondary btn-sm">
                        <Mail size={14} aria-hidden="true" />
                        <span>Open Pre-filled Email Draft</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting ? (
                    <Loader2 size={16} className="spin-icon" aria-hidden="true" />
                  ) : (
                    <Send size={16} aria-hidden="true" />
                  )}
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>

                <a href={`mailto:${PERSONAL_INFO.email}`} className="btn btn-ghost">
                  <Mail size={16} aria-hidden="true" />
                  <span>Email Directly</span>
                </a>

                {hasFormInput && !submitting && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {!CONTACT_CONFIG.endpoint && (
                <p className="form-hint">
                  Note: No email backend is connected yet. Submitting validates your message and
                  prepares an email draft instead of pretending to send it.
                </p>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

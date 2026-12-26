import { useState } from 'react';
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
  Send,
} from 'lucide-react';
import { CONTACT_CONFIG, PERSONAL_INFO } from '../data/portfolioData';
import '../styles/contact.css';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.subject.trim() || values.subject.trim().length < 3) {
    errors.subject = 'Please enter a brief subject (at least 3 characters).';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  }
  return errors;
}

export default function Contact() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'info' | 'success' | 'error', message, mailtoUrl? }
  const [copied, setCopied] = useState(false);

  const buildMailtoUrl = (values) => {
    const subject = encodeURIComponent(values.subject.trim() || 'Portfolio Inquiry');
    const body = encodeURIComponent(
      `Hi Hemant,\n\n${values.message.trim()}\n\n— ${values.name.trim()}\n${values.email.trim()}`
    );
    return `mailto:${PERSONAL_INFO.email}?subject=${subject}&body=${body}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (status) setStatus(null);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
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
        mailtoUrl: buildMailtoUrl(form),
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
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
      setStatus({
        type: 'success',
        message: 'Message sent successfully! Thank you for reaching out — I will get back to you soon.',
      });
    } catch {
      setStatus({
        type: 'error',
        message:
          'Could not send your message through the configured endpoint. You can still send it directly via your email app using the button below.',
        mailtoUrl: buildMailtoUrl(form),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Get In Touch</span>
          <h2 className="section-title">
            <span className="gradient-text">{CONTACT_CONFIG.heading}</span>
          </h2>
          <p className="section-subtitle">{CONTACT_CONFIG.intro}</p>
        </motion.div>

        <div className="contact-grid">
          <motion.div
            className="contact-info-panel"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.52 }}
          >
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

          <motion.div
            className="glass-card contact-form-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.56, delay: 0.08 }}
          >
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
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
                    autoComplete="name"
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
                    autoComplete="email"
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
                <label htmlFor="contact-message" className="form-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  className={`form-textarea ${errors.message ? 'form-textarea--error' : ''}`}
                  placeholder="Tell me about what you'd like to build or discuss..."
                  value={form.message}
                  onChange={handleChange}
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
                <button type="submit" className="btn btn-primary" disabled={submitting}>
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

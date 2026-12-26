/**
 * Pure contact form validation and mailto draft helpers.
 * Kept framework-free so they can be exercised directly by unit tests.
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(values, maxMessageLength = 1500) {
  const errors = {};
  const name = (values?.name || '').trim();
  const email = (values?.email || '').trim();
  const subject = (values?.subject || '').trim();
  const message = (values?.message || '').trim();

  if (!name || name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject || subject.length < 3) {
    errors.subject = 'Please enter a brief subject (at least 3 characters).';
  }

  if (!message || message.length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  } else if (message.length > maxMessageLength) {
    errors.message = `Please keep your message under ${maxMessageLength} characters.`;
  }

  return errors;
}

export function buildMailtoUrl(recipientEmail, values) {
  const subjectText = (values?.subject || '').trim() || 'Portfolio Inquiry';
  const messageText = (values?.message || '').trim();
  const senderName = (values?.name || '').trim();
  const senderEmail = (values?.email || '').trim();

  const subject = encodeURIComponent(subjectText);
  const body = encodeURIComponent(
    `Hi Hemant,\n\n${messageText}\n\n— ${senderName}\n${senderEmail}`
  );

  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}

export function isHoneypotTriggered(honeypotValue) {
  return Boolean((honeypotValue || '').trim());
}

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  buildMailtoUrl,
  isHoneypotTriggered,
  validateContactForm,
} from '../src/utils/contact.js';

describe('validateContactForm', () => {
  it('returns errors for empty submission', () => {
    const errors = validateContactForm({});
    assert.ok(errors.name);
    assert.ok(errors.email);
    assert.ok(errors.subject);
    assert.ok(errors.message);
  });

  it('rejects malformed email addresses', () => {
    const errors = validateContactForm({
      name: 'Hemant',
      email: 'not-an-email',
      subject: 'Hello',
      message: 'This is a valid test message.',
    });
    assert.equal(Object.keys(errors).length, 1);
    assert.ok(errors.email);
  });

  it('enforces minimum and maximum message length', () => {
    const tooShort = validateContactForm({
      name: 'Hemant',
      email: 'test@example.com',
      subject: 'Hello',
      message: 'Short',
    });
    assert.ok(tooShort.message);

    const tooLong = validateContactForm(
      {
        name: 'Hemant',
        email: 'test@example.com',
        subject: 'Hello',
        message: 'x'.repeat(120),
      },
      100
    );
    assert.ok(tooLong.message);
  });

  it('accepts valid contact payloads with whitespace trimmed', () => {
    const errors = validateContactForm({
      name: '  Hemant Kumar Thakur  ',
      email: '  hemantkumarthakur1484@gmail.com ',
      subject: ' Project Collaboration ',
      message: '  I would love to collaborate on a full-stack web application.  ',
    });
    assert.deepEqual(errors, {});
  });
});

describe('buildMailtoUrl', () => {
  it('encodes recipient, subject, and message body safely', () => {
    const url = buildMailtoUrl('hemantkumarthakur1484@gmail.com', {
      name: 'Alex',
      email: 'alex@example.com',
      subject: 'Hello & Welcome',
      message: 'Let us build something cool!',
    });

    assert.ok(url.startsWith('mailto:hemantkumarthakur1484@gmail.com?'));
    assert.ok(url.includes('subject=Hello%20%26%20Welcome'));
    assert.ok(url.includes('Let%20us%20build%20something%20cool!'));
    assert.ok(url.includes('alex%40example.com'));
  });

  it('falls back to a default subject when omitted', () => {
    const url = buildMailtoUrl('hemantkumarthakur1484@gmail.com', {
      name: 'Alex',
      email: 'alex@example.com',
      subject: '   ',
      message: 'Checking in regarding a project.',
    });

    assert.ok(url.includes('subject=Portfolio%20Inquiry'));
  });
});

describe('isHoneypotTriggered', () => {
  it('ignores blank or whitespace-only values', () => {
    assert.equal(isHoneypotTriggered(''), false);
    assert.equal(isHoneypotTriggered('   '), false);
    assert.equal(isHoneypotTriggered(undefined), false);
  });

  it('detects non-empty bot input', () => {
    assert.equal(isHoneypotTriggered('https://spam.example'), true);
  });
});

describe('portfolio static asset integrity', () => {
  const publicDir = path.resolve(import.meta.dirname, '../public');
  const requiredAssets = [
    'avatar.png',
    'favicon.svg',
    'manifest.webmanifest',
    'robots.txt',
    'project-tansen.jpg',
    'project-billing.jpg',
    'project-lost-found.jpg',
  ];

  for (const fileName of requiredAssets) {
    it(`includes public/${fileName}`, () => {
      const fullPath = path.join(publicDir, fileName);
      assert.ok(fs.existsSync(fullPath), `Missing expected asset: ${fileName}`);
      assert.ok(fs.statSync(fullPath).size > 0, `Asset is empty: ${fileName}`);
    });
  }
});

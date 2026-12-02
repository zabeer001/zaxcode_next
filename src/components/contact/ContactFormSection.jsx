'use client';

import React, { useState } from 'react';
import { subjectOptions } from './data';

function ContactFormSection() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: subjectOptions[0],
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [website, setWebsite] = useState('');

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    setError('');
    setIsSubmitted(false);
    setSending(true);
    try {
      const params = new URLSearchParams(window.location.search);
      let stored = {};
      try { const value = JSON.parse(sessionStorage.getItem('zaxcode-attribution') || '{}'); if (value && typeof value === 'object') stored = value; } catch {}
      const attribution = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign'].map((key) => [key, (params.get(key) || stored[key] || '').slice(0, 255)]));
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.fullName, email: formData.email, phone: formData.phone, subject: formData.subject, message: formData.message, website, landing_path: stored.landing_path || window.location.pathname, attribution }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(Object.values(data.errors || {}).flat().join(' ') || data.message || 'Unable to send your message.');
      setIsSubmitted(true);
      setFormData({ fullName: '', email: '', phone: '', subject: subjectOptions[0], message: '' });
      let consent = false;
      try { consent = localStorage.getItem('zaxcode-analytics') === 'accepted'; } catch {}
      try { if (consent) {
        // One event for GA4; GTM users configure generate_lead from the same data layer.
        if (window.gtag) window.gtag('event', 'generate_lead', { form_name: 'contact' });
        else if (window.dataLayer) window.dataLayer.push({ event: 'generate_lead', form_name: 'contact' });
      } } catch { /* Tracking failures must not turn a stored inquiry into a form error. */ }
    } catch (err) { setError(err.message || 'Unable to send your message. Please retry.'); }
    finally { setSending(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-[1.75rem] border border-base-300/60 bg-base-100 p-6 shadow-sm md:p-8">
      <h2 className="text-2xl font-bold">Message Form</h2>
      <label className="hidden" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label>
      {error && <p role="alert" className="mt-4 text-error">{error}</p>}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <input
          type="text"
          required
          aria-label="Full name" maxLength={255} placeholder="Full Name"
          value={formData.fullName}
          onChange={(event) => handleChange('fullName', event.target.value)}
          className="input input-bordered w-full rounded-xl"
        />
        <input
          type="email"
          required
          aria-label="Email address" maxLength={255} placeholder="Email Address"
          value={formData.email}
          onChange={(event) => handleChange('email', event.target.value)}
          className="input input-bordered w-full rounded-xl"
        />
        <input
          type="tel"
          aria-label="Phone number" maxLength={50} placeholder="Phone Number"
          value={formData.phone}
          onChange={(event) => handleChange('phone', event.target.value)}
          className="input input-bordered w-full rounded-xl"
        />
        <select aria-label="Subject"
          value={formData.subject}
          onChange={(event) => handleChange('subject', event.target.value)}
          className="select select-bordered w-full rounded-xl"
        >
          {subjectOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>

      <textarea
        required
        rows={6}
        value={formData.message}
        onChange={(event) => handleChange('message', event.target.value)}
        aria-label="Message" minLength={10} maxLength={10000} placeholder="Write your message..."
        className="textarea textarea-bordered mt-4 w-full rounded-xl"
      />

      <button disabled={sending} type="submit" className="btn btn-primary mt-6 rounded-xl px-8">
        {sending ? 'Sending…' : 'Send Message'}
      </button>

      {isSubmitted && (
        <div role="status" className="mt-4 rounded-xl border border-success/35 bg-success/10 px-4 py-3 text-sm text-success">
          Your message has been received. We’ll get back to you soon.
        </div>
      )}
    </form>
  );
}

export default ContactFormSection;

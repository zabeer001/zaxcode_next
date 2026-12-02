'use client';
import { useEffect } from 'react';
export default function Attribution() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem('zaxcode-attribution')) return;
      const params = new URLSearchParams(window.location.search);
      const data = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign'].map((key) => [key, (params.get(key) || '').slice(0, 255)]));
      data.landing_path = window.location.pathname.slice(0, 255);
      sessionStorage.setItem('zaxcode-attribution', JSON.stringify(data));
    } catch { /* Contact submission works even when browser storage is disabled. */ }
  }, []);
  return null;
}

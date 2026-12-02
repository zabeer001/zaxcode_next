'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
export default function NotFoundTracker() {
  const path = usePathname();
  useEffect(() => {
    fetch('/api/not-found', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path }) }).catch(() => {});
  }, [path]);
  return null;
}

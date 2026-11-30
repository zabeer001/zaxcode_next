'use client';
import { useEffect, useState } from 'react';
import Script from 'next/script';

export default function TrackingConsent({ ga, gtm, clarity }) {
  const [choice, setChoice] = useState(null);
  useEffect(() => { try { setChoice(localStorage.getItem('zaxcode-analytics')); } catch { setChoice('declined'); } }, []);
  function choose(value) { try { localStorage.setItem('zaxcode-analytics', value); } catch {} setChoice(value); }
  return <>
    {choice === 'accepted' && <>
      {gtm ? <Script id="zaxcode-gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script> : ga && <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
        <Script id="zaxcode-ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}');`}</Script>
      </>}
      {clarity && <Script id="zaxcode-clarity" strategy="afterInteractive">{`(function(c,l,a,r,i){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};var t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;var y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script','${clarity}');`}</Script>}
    </>}
    {choice === null && <div role="region" aria-label="Analytics preferences" className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-xl"><p className="flex-1 text-sm">Allow analytics to help us improve this website?</p><button className="btn btn-sm" onClick={() => choose('declined')}>Decline</button><button className="btn btn-sm btn-primary" onClick={() => choose('accepted')}>Allow analytics</button></div>}
    {choice && <button className="fixed bottom-2 right-2 z-40 rounded bg-base-100 px-2 py-1 text-xs" onClick={() => { try { localStorage.removeItem('zaxcode-analytics'); } catch {} window.location.reload(); }}>Analytics preferences</button>}
  </>;
}

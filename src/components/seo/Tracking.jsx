import TrackingConsent from './TrackingConsent';

export default function Tracking({ settings }) {
  if (!settings.tracking_enabled) return null;
  const ga = /^G-[A-Z0-9]+$/.test(settings.ga4_id || '') ? settings.ga4_id : null;
  const gtm = /^GTM-[A-Z0-9]+$/.test(settings.gtm_id || '') ? settings.gtm_id : null;
  const clarity = /^[a-zA-Z0-9]+$/.test(settings.clarity_id || '') ? settings.clarity_id : null;
  return <TrackingConsent ga={ga} gtm={gtm} clarity={clarity} />;
}

import { useEffect, useState } from 'react';
import { useSite } from '../site.jsx';

const KEY = 'analytics-consent';

function loadAnalytics(id) {
  if (document.getElementById('ga-script')) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true });
  const s = document.createElement('script');
  s.id = 'ga-script';
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

// Analytics is off unless an ID is configured in Settings AND the visitor accepts.
// Nothing is loaded and no cookie is set before consent.
export function AnalyticsConsent() {
  const { analyticsId } = useSite();
  const [choice, setChoice] = useState('unknown');

  useEffect(() => {
    if (!analyticsId) return;
    let stored = null;
    try {
      stored = window.localStorage.getItem(KEY);
    } catch {
      /* storage unavailable: ask every visit */
    }
    setChoice(stored === 'granted' || stored === 'denied' ? stored : 'ask');
    if (stored === 'granted') loadAnalytics(analyticsId);
  }, [analyticsId]);

  if (!analyticsId || choice !== 'ask') return null;

  const decide = (value) => {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setChoice(value);
    if (value === 'granted') loadAnalytics(analyticsId);
  };

  return (
    <div
      role="region"
      aria-label="Analytics consent"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border border-line bg-white p-4 shadow-[var(--shadow-lift)]"
    >
      <p className="text-sm">This website would like to use analytics to understand how it is used. No analytics run unless you accept.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => decide('granted')}>
          Accept analytics
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => decide('denied')}>
          Decline
        </button>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem('aidd_cookies_accepted')) {
        setShow(true);
      }
    } catch {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  const accept = () => {
    try {
      localStorage.setItem('aidd_cookies_accepted', 'true');
    } catch {
      // ignore storage errors
    }
    setShow(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-0 left-0 right-0 z-[999] p-4"
      style={{
        background: 'var(--panel-elevated)',
        borderTop: '1px solid var(--glass-border)',
        backdropFilter: 'blur(16px)',
        boxShadow: 'var(--shadow-dropdown)',
      }}
    >
      <div className="max-w-3xl mx-auto flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <p className="text-[12px]" style={{ color: 'var(--text-mid)', lineHeight: 1.6 }}>
            We use essential storage to make ABYSS work. We do not use tracking or advertising cookies.
            By continuing, you agree to our{' '}
            <Link to="/privacy" className="underline underline-offset-2" style={{ color: 'var(--glow)' }}>
              Privacy Policy
            </Link>.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={accept}
            className="pressable rounded-lg px-5 py-2 text-[12px] font-medium"
            style={{ background: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            Accept
          </button>
          <button
            type="button"
            onClick={accept}
            className="pressable rounded-lg px-5 py-2 text-[12px] font-medium"
            style={{ background: 'var(--o-08)', border: '1px solid var(--glass-border)', color: 'var(--text-mid)' }}
          >
            Essential Only
          </button>
        </div>
      </div>
    </div>
  );
}

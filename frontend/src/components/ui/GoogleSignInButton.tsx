import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@/store/analysisStore';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/lib/theme';

const GOOGLE_CLIENT_ID = '711859873591-4k2adlaeec1qk9j5bbi9mo2m0jtl3q7a.apps.googleusercontent.com';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, config: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export default function GoogleSignInButton() {
  const googleLogin = useAuthStore((s) => s.googleLogin);
  const navigate = useNavigate();
  const btnRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [gsiReady, setGsiReady] = useState(() => !!window.google?.accounts?.id);
  const initializedRef = useRef(false);
  const theme = useTheme();
  const gsiTheme = theme === 'light' ? 'outline' : 'filled_black';

  useEffect(() => {
    const setup = (): boolean => {
      if (!window.google?.accounts?.id || !btnRef.current) return false;
      setGsiReady(true);
      const el = btnRef.current;

      if (!initializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response: { credential: string }) => {
            setLoading(true);
            setError('');
            try {
              await googleLogin(response.credential);
              const user = useAuthStore.getState().user;
              if (user?.is_verified === false) {
                navigate('/verify-pending');
                return;
              }
              navigate(user?.perspective ? '/projects' : '/role');
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Google sign-in failed');
            } finally {
              setLoading(false);
            }
          },
        });
        initializedRef.current = true;
      }

      el.innerHTML = '';
      const rawWidth = el.offsetWidth;
      const width = rawWidth > 0 ? Math.min(Math.max(rawWidth, 200), 400) : 356;
      window.google.accounts.id.renderButton(el, {
        type: 'standard',
        theme: gsiTheme,
        size: 'large',
        width,
        text: 'continue_with',
        shape: 'pill',
      });
      return true;
    };

    if (setup()) return;
    let attempts = 0;
    const id = setInterval(() => {
      attempts += 1;
      if (setup() || attempts >= 100) {
        clearInterval(id);
      }
    }, 100);
    return () => clearInterval(id);
  }, [googleLogin, navigate, gsiTheme]);

  return (
    <div>
      <div
        ref={btnRef}
        style={{ width: '100%', minHeight: gsiReady ? 44 : 0, display: 'flex', justifyContent: 'center' }}
      />
      {loading && (
        <p className="text-center text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>
          Signing in...
        </p>
      )}
      {error && (
        <p role="alert" className="text-center text-[12px] mt-2" style={{ color: 'var(--status-error)' }}>
          {error}
        </p>
      )}
    </div>
  );
}

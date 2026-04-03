import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@/store/analysisStore';
import { useNavigate } from 'react-router-dom';

const GOOGLE_CLIENT_ID = '811252750460-8droacjqgdbhhgtj8arv0ncj46s83sa3.apps.googleusercontent.com';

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
  const { googleLogin } = useAuthStore();
  const navigate = useNavigate();
  const btnRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initGoogle = () => {
      if (!window.google || !btnRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential: string }) => {
          setLoading(true);
          setError('');
          try {
            await googleLogin(response.credential);
            const user = useAuthStore.getState().user;
            navigate(user?.perspective ? '/projects' : '/role');
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Google sign-in failed');
          } finally {
            setLoading(false);
          }
        },
      });

      window.google.accounts.id.renderButton(btnRef.current, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        width: btnRef.current.offsetWidth,
        text: 'continue_with',
        shape: 'pill',
      });
    };

    // GSI script might not be loaded yet
    if (window.google) {
      initGoogle();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          clearInterval(interval);
          initGoogle();
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [googleLogin, navigate]);

  return (
    <div>
      <div ref={btnRef} style={{ width: '100%', minHeight: 44, display: 'flex', justifyContent: 'center' }} />
      {loading && (
        <p className="text-center text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>
          Signing in...
        </p>
      )}
      {error && (
        <p className="text-center text-[11px] mt-2" style={{ color: '#ff6b6b' }}>
          {error}
        </p>
      )}
    </div>
  );
}

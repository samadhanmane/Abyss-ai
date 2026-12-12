import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/analysisStore';
import { apiResendVerification } from '@/api/client';
import AbyssLogo from '@/components/ui/AbyssLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';

export default function VerifyPendingPage() {
  const navigate = useNavigate();
  const { user, logout, loadUser } = useAuthStore();
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const handleResend = async () => {
    if (!user?.email) return;
    setResending(true);
    setError('');
    try {
      await apiResendVerification(user.email);
      setResent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to resend verification email');
    } finally {
      setResending(false);
    }
  };

  const handleCheckVerified = async () => {
    setChecking(true);
    setError('');
    try {
      await loadUser();
      const updated = useAuthStore.getState().user;
      if (updated?.is_verified) {
        navigate(updated.perspective ? '/projects' : '/role');
      } else {
        setError('Your email is not verified yet. Please click the link in your inbox.');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/signin');
  };

  return (
    <div style={{ position: 'relative', zIndex: 1 }} className="min-h-screen flex flex-col">
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 h-14">
        <AbyssLogo size="sm" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleSignOut}
            className="glass pressable rounded-full px-5 py-2 text-[13px] font-medium text-doc-text-secondary hover:bg-[var(--surface-hover)]"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-16">
        <div className="w-full max-w-[420px]">
          <div className="glass-deep rounded-3xl p-8 text-center" style={{ boxShadow: 'var(--shadow-xl)' }}>
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: 'var(--o-12)', border: '1px solid var(--glass-border-hi)' }}
            >
              <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="1.5" strokeLinecap="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>

            <h1
              className="font-display font-semibold text-[24px] leading-tight mb-2"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
            >
              Verify your email
            </h1>
            <p className="text-[14px] mb-2" style={{ color: 'var(--text-secondary)' }}>
              We sent a verification link to
            </p>
            <p className="text-[15px] font-medium mb-6" style={{ color: 'var(--text-bright)' }}>
              {user?.email || 'your email'}
            </p>
            <p className="text-[13px] mb-6" style={{ color: 'var(--text-muted)' }}>
              Click the link in the email to activate your account. Check your spam folder if you don&apos;t see it.
            </p>

            {error && (
              <div
                role="alert"
                className="rounded-xl px-4 py-2.5 text-[12px] font-medium mb-3"
                style={{
                  background: 'var(--status-error-bg)',
                  color: 'var(--status-error)',
                  border: '1px solid var(--status-error-border)',
                }}
              >
                {error}
              </div>
            )}

            {!resent ? (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || !user?.email}
                className="btn-primary pressable w-full rounded-xl py-2.5 text-sm font-semibold transition-opacity disabled:opacity-60 mb-3"
              >
                {resending ? 'Sending...' : 'Resend Verification Email'}
              </button>
            ) : (
              <div
                className="rounded-xl px-4 py-2.5 text-[13px] font-medium mb-3"
                style={{
                  background: 'var(--status-success-bg)',
                  color: 'var(--status-success)',
                  border: '1px solid var(--status-success)',
                }}
              >
                Verification email resent — check your inbox
              </div>
            )}

            <button
              type="button"
              onClick={handleCheckVerified}
              disabled={checking}
              className="text-[13px] font-medium transition-opacity hover:opacity-75 disabled:opacity-50"
              style={{ color: 'var(--teal)' }}
            >
              {checking ? 'Checking...' : "I've verified my email — Continue"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

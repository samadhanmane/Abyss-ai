import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiForgotPassword } from '@/api/client';
import AbyssLogo from '@/components/ui/AbyssLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError('');
    try {
      await apiForgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ position: 'relative', zIndex: 1 }}>
      <div className="glass-deep rounded-2xl p-8 max-w-[400px] w-full"
        style={{ border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-xl)' }}>
        <div className="flex justify-center mb-6">
          <AbyssLogo size="md" />
        </div>

        {!sent ? (
          <>
            <h2 className="text-[18px] font-display font-semibold text-center mb-2" style={{ color: 'var(--text-bright)' }}>
              Reset Password
            </h2>
            <p className="text-[13px] text-center mb-6" style={{ color: 'var(--text-abyss)' }}>
              Enter your email and we'll send you a reset link.
            </p>

            <form onSubmit={handleSubmit}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all placeholder:text-doc-text-muted mb-3"
                style={{
                  background: 'rgba(0,78,106,0.20)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-primary)',
                }}
                onFocus={e => { e.currentTarget.style.border = '1px solid rgba(0,180,216,0.60)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,180,216,0.12)'; }}
                onBlur={e => { e.currentTarget.style.border = '1px solid var(--glass-border)'; e.currentTarget.style.boxShadow = 'none'; }}
              />
              {error && <p className="text-[12px] mb-2" style={{ color: '#ff6b6b' }}>{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full pressable rounded-xl py-2.5 text-sm font-medium mt-1"
                style={{ background: 'var(--glow)', color: 'var(--abyss)', opacity: loading ? 0.6 : 1 }}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <p className="text-center mt-4 text-[13px]" style={{ color: 'var(--text-abyss)' }}>
              <Link to="/signin" className="font-medium" style={{ color: 'var(--glow)' }}>Back to Sign In</Link>
            </p>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: 'rgba(0,180,216,0.12)', border: '1px solid rgba(0,180,216,0.25)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="2" strokeLinecap="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
              </svg>
            </div>
            <h2 className="text-[18px] font-display font-semibold text-center mb-2" style={{ color: 'var(--text-bright)' }}>
              Check Your Email
            </h2>
            <p className="text-[13px] text-center mb-6" style={{ color: 'var(--text-abyss)' }}>
              If an account exists for <span style={{ color: 'var(--text-mid)' }}>{email}</span>, we've sent a password reset link. Check your inbox.
            </p>
            <Link to="/signin"
              className="block text-center pressable rounded-full px-6 py-2.5 text-[13px] font-medium"
              style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid var(--glass-border)', color: 'var(--text-mid)' }}>
              Back to Sign In
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

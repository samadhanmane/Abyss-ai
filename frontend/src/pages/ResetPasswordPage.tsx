import { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { apiResetPassword } from '@/api/client';
import AbyssLogo from '@/components/ui/AbyssLogo';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { setError('Missing reset token'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (password !== confirm) { setError('Passwords do not match'); return; }

    setLoading(true);
    setError('');
    try {
      await apiResetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/signin'), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ position: 'relative', zIndex: 1 }}>
        <div className="glass-deep rounded-2xl p-8 max-w-[400px] w-full text-center" style={{ border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-xl)' }}>
          <AbyssLogo size="md" />
          <h2 className="text-[18px] font-display font-semibold mt-6 mb-2" style={{ color: 'var(--text-bright)' }}>Invalid Link</h2>
          <p className="text-[13px] mb-4" style={{ color: '#ff6b6b' }}>Missing reset token. Please request a new reset link.</p>
          <Link to="/forgot-password" className="pressable rounded-full px-6 py-2.5 text-[13px] font-medium"
            style={{ background: 'var(--glow)', color: 'var(--abyss)' }}>Request New Link</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ position: 'relative', zIndex: 1 }}>
      <div className="glass-deep rounded-2xl p-8 max-w-[400px] w-full" style={{ border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-xl)' }}>
        <div className="flex justify-center mb-6">
          <AbyssLogo size="md" />
        </div>

        {!success ? (
          <>
            <h2 className="text-[18px] font-display font-semibold text-center mb-2" style={{ color: 'var(--text-bright)' }}>
              Set New Password
            </h2>
            <p className="text-[13px] text-center mb-6" style={{ color: 'var(--text-abyss)' }}>
              Enter your new password below.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="relative mb-3">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="New password"
                  required
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all placeholder:text-doc-text-muted pr-10"
                  style={{ background: 'rgba(0,78,106,0.20)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
                  onFocus={e => { e.currentTarget.style.border = '1px solid rgba(0,180,216,0.60)'; }}
                  onBlur={e => { e.currentTarget.style.border = '1px solid var(--glass-border)'; }}
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-abyss)' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <input
                type={showPw ? 'text' : 'password'}
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Confirm new password"
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all placeholder:text-doc-text-muted mb-3"
                style={{ background: 'rgba(0,78,106,0.20)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
                onFocus={e => { e.currentTarget.style.border = '1px solid rgba(0,180,216,0.60)'; }}
                onBlur={e => { e.currentTarget.style.border = '1px solid var(--glass-border)'; }}
              />
              {error && <p className="text-[12px] mb-2" style={{ color: '#ff6b6b' }}>{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full pressable rounded-xl py-2.5 text-sm font-medium"
                style={{ background: 'var(--glow)', color: 'var(--abyss)', opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: 'rgba(0,180,216,0.12)', border: '1px solid rgba(0,180,216,0.25)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="2" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h2 className="text-[18px] font-display font-semibold text-center mb-2" style={{ color: 'var(--text-bright)' }}>
              Password Reset
            </h2>
            <p className="text-[13px] text-center" style={{ color: 'var(--text-abyss)' }}>
              Your password has been updated. Redirecting to sign in...
            </p>
          </>
        )}
      </div>
    </div>
  );
}

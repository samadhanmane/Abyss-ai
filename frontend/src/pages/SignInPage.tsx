import { useState } from 'react';
import { useAuthStore } from '@/store/analysisStore';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AbyssLogo from '@/components/ui/AbyssLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import GoogleSignInButton from '@/components/ui/GoogleSignInButton';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export default function SignInPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError('');
    try {
      await login(data.email, data.password);
      const user = useAuthStore.getState().user;
      if (user?.is_verified === false) {
        navigate('/verify-pending');
        return;
      }
      navigate(user?.perspective ? '/projects' : '/role');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Sign in failed');
    }
  };

  return (
    <div style={{ position: 'relative', zIndex: 1 }} className="min-h-screen flex flex-col">
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 h-14">
        <Link to="/"><AbyssLogo size="sm" /></Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/signup"
            className="glass pressable rounded-full px-5 py-2 text-[13px] font-medium text-doc-text-secondary hover:bg-[var(--surface-hover)]"
          >
            Create account
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-[420px]"
        >
          <div className="glass-deep rounded-3xl p-8" style={{ boxShadow: 'var(--shadow-xl)' }}>
            <div className="mb-7 text-center">
              <h1
                className="font-display font-semibold text-[26px] leading-tight"
                style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
              >
                Welcome back
              </h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Sign in to continue
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
              {apiError && (
                <div
                  role="alert"
                  className="rounded-xl px-4 py-2.5 text-[13px] font-medium"
                  style={{
                    background: 'var(--status-error-bg)',
                    color: 'var(--status-error)',
                    border: '1px solid var(--status-error-border)',
                  }}
                >
                  {apiError}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signin-email" className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Email
                </label>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  autoCapitalize="none"
                  enterKeyHint="next"
                  placeholder="you@example.com"
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-describedby={errors.email ? 'signin-email-err' : undefined}
                  {...register('email')}
                  className="app-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
                {errors.email && (
                  <p id="signin-email-err" className="text-[12px]" style={{ color: 'var(--status-error)' }}>
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="signin-password" className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[12px] transition-opacity hover:opacity-80"
                    style={{ color: 'var(--teal)' }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    placeholder="Enter your password"
                    aria-invalid={errors.password ? 'true' : 'false'}
                    aria-describedby={errors.password ? 'signin-password-err' : undefined}
                    {...register('password')}
                    className="app-input w-full rounded-xl px-4 py-2.5 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-75 p-1"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p id="signin-password-err" className="text-[12px]" style={{ color: 'var(--status-error)' }}>
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary pressable mt-1 w-full rounded-xl py-2.5 text-sm font-semibold transition-opacity disabled:opacity-60"
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
              <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>or</span>
              <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
            </div>

            <GoogleSignInButton />

            <p className="mt-6 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                className="font-medium transition-opacity hover:opacity-75"
                style={{ color: 'var(--teal)' }}
              >
                Sign up
              </Link>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

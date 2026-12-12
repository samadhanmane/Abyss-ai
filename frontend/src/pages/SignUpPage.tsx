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
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  agree: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms to continue' }) }),
});

type FormData = z.infer<typeof schema>;

function StrengthBar({ password }: { password: string }) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const colors = ['var(--status-error)', 'var(--status-warning)', 'var(--glow)', 'var(--status-success)'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  if (!password) return null;

  return (
    <div className="flex flex-col gap-1.5 mt-1">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex-1 h-1 rounded-full transition-all duration-300"
            style={{
              background: i < score ? colors[score - 1] : 'var(--o-18)',
            }}
          />
        ))}
      </div>
      {score > 0 && (
        <p className="text-[11px] font-medium" style={{ color: colors[score - 1] }}>
          {labels[score - 1]}
        </p>
      )}
    </div>
  );
}

export default function SignUpPage() {
  const navigate = useNavigate();
  const doRegister = useAuthStore((s) => s.register);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const passwordValue = watch('password', '');

  const onSubmit = async (data: FormData) => {
    setApiError('');
    try {
      await doRegister(data.name, data.email, data.password);
      navigate('/verify-pending');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div style={{ position: 'relative', zIndex: 1 }} className="min-h-screen flex flex-col">
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 h-14">
        <Link to="/"><AbyssLogo size="sm" /></Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/signin"
            className="glass pressable rounded-full px-5 py-2 text-[13px] font-medium text-doc-text-secondary hover:bg-[var(--surface-hover)]"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12">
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
                Create your account
              </h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Start analysing documents for free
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
                <label htmlFor="signup-name" className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Full name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  placeholder="Jane Smith"
                  aria-invalid={errors.name ? 'true' : 'false'}
                  aria-describedby={errors.name ? 'signup-name-err' : undefined}
                  {...register('name')}
                  className="app-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
                {errors.name && (
                  <p id="signup-name-err" className="text-[12px]" style={{ color: 'var(--status-error)' }}>
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-email" className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  autoCapitalize="none"
                  enterKeyHint="next"
                  placeholder="you@example.com"
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-describedby={errors.email ? 'signup-email-err' : undefined}
                  {...register('email')}
                  className="app-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
                {errors.email && (
                  <p id="signup-email-err" className="text-[12px]" style={{ color: 'var(--status-error)' }}>
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup-password" className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <div id="signup-password-rules" className="flex flex-wrap gap-x-3 gap-y-1">
                  {[
                    { label: '8+ chars', met: passwordValue.length >= 8 },
                    { label: 'Uppercase', met: /[A-Z]/.test(passwordValue) },
                    { label: 'Number', met: /[0-9]/.test(passwordValue) },
                  ].map((r) => (
                    <span
                      key={r.label}
                      className="flex items-center gap-1 text-[11px] font-medium"
                      style={{ color: r.met ? 'var(--status-success)' : 'var(--text-muted)' }}
                    >
                      {r.met ? '✓' : '○'} {r.label}
                    </span>
                  ))}
                </div>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    placeholder="Min. 8 characters"
                    aria-invalid={errors.password ? 'true' : 'false'}
                    aria-describedby={`signup-password-rules${errors.password ? ' signup-password-err' : ''}`}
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
                <StrengthBar password={passwordValue} />
                {errors.password && (
                  <p id="signup-password-err" className="text-[12px]" style={{ color: 'var(--status-error)' }}>
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-start gap-2.5">
                  <input
                    id="agree"
                    type="checkbox"
                    aria-invalid={errors.agree ? 'true' : 'false'}
                    aria-describedby={errors.agree ? 'signup-agree-err' : undefined}
                    {...register('agree')}
                    className="mt-0.5 h-4 w-4 rounded cursor-pointer shrink-0"
                  />
                  <label htmlFor="agree" className="text-[12px] leading-relaxed cursor-pointer select-none" style={{ color: 'var(--text-secondary)' }}>
                    I agree to the{' '}
                    <Link to="/privacy" className="underline underline-offset-2 hover:opacity-75" style={{ color: 'var(--glow)' }}>
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="underline underline-offset-2 hover:opacity-75" style={{ color: 'var(--glow)' }}>
                      Privacy Policy
                    </Link>
                  </label>
                </div>
                {errors.agree && (
                  <p id="signup-agree-err" className="text-[12px]" style={{ color: 'var(--status-error)' }}>
                    {errors.agree.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary pressable mt-1 w-full rounded-xl py-2.5 text-sm font-semibold transition-opacity disabled:opacity-60"
              >
                {isSubmitting ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
              <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>or</span>
              <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
            </div>

            <GoogleSignInButton />

            <p className="mt-6 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <Link
                to="/signin"
                className="font-medium transition-opacity hover:opacity-75"
                style={{ color: 'var(--glow)' }}
              >
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

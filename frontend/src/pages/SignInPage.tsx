import { useState } from 'react';
import { useAuthStore } from '@/store/analysisStore';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export default function SignInPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (_data: FormData) => {
    setApiError('');
    try {
      await login(_data.email, _data.password);
      navigate('/role');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Sign in failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Floating orbs */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute rounded-full float-anim"
          style={{
            width: 380, height: 380, top: -100, left: -120,
            background: 'radial-gradient(circle, rgba(164,22,26,0.08), transparent 70%)',
            filter: 'blur(48px)', animationDuration: '3.2s',
          }}
        />
        <div
          className="absolute rounded-full float-anim-slow"
          style={{
            width: 300, height: 300, bottom: -80, right: -80,
            background: 'radial-gradient(circle, rgba(164,22,26,0.04), transparent 70%)',
            filter: 'blur(40px)', animationDelay: '1.2s',
          }}
        />
        <div
          className="absolute rounded-full float-anim-xslow"
          style={{
            width: 200, height: 200, top: '42%', left: '62%',
            background: 'radial-gradient(circle, rgba(164,22,26,0.05), transparent 70%)',
            filter: 'blur(32px)', animationDelay: '2.5s',
          }}
        />
      </div>

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-8 h-14">
        <Link
          to="/"
          className="font-display font-semibold text-xl"
          style={{ color: '#E8ECF0', letterSpacing: '0.12em' }}
        >
          ABYSS
        </Link>
        <Link
          to="/signup"
          className="glass pressable rounded-full px-5 py-2 text-[13px] font-medium text-doc-text-secondary
            hover:border-[rgba(128,14,19,0.5)] hover:bg-[rgba(193,70,74,0.30)]"
        >
          Create account
        </Link>
      </header>

      {/* Main */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-[420px]"
        >
          {/* Card */}
          <div
            className="glass-deep rounded-3xl p-8"
            style={{ boxShadow: 'var(--shadow-xl)' }}
          >
            {/* Heading */}
            <div className="mb-7 text-center">
              <h2
                className="font-display font-semibold text-[26px] leading-tight"
                style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
              >
                Welcome back
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Sign in to continue
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              {apiError && (
                <div className="rounded-xl px-4 py-2.5 text-[13px] font-medium"
                  style={{ background: 'rgba(229,115,115,0.12)', color: '#ba181b', border: '1px solid rgba(229,115,115,0.25)' }}>
                  {apiError}
                </div>
              )}
              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="email"
                  className="text-[13px] font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all
                    placeholder:text-doc-text-muted"
                  style={{
                    background: 'rgba(22,28,36,0.80)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-primary)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.border = '1px solid rgba(128,14,19,0.60)';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(128,14,19,0.12)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.border = '1px solid var(--glass-border)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                  }}
                />
                {errors.email && (
                  <p className="text-[12px]" style={{ color: '#ba181b' }}>
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-[13px] font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Password
                  </label>
                  <a
                    href="#"
                    className="text-[12px] transition-colors hover:opacity-80"
                    style={{ color: 'var(--teal)' }}
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    {...register('password')}
                    className="w-full rounded-xl px-4 py-2.5 pr-10 text-sm outline-none transition-all
                      placeholder:text-doc-text-muted"
                    style={{
                      background: 'rgba(22,28,36,0.80)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-primary)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.border = '1px solid rgba(128,14,19,0.60)';
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(128,14,19,0.12)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.border = '1px solid var(--glass-border)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-70"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[12px]" style={{ color: '#ba181b' }}>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="pressable mt-1 w-full rounded-xl py-2.5 text-sm font-semibold text-white
                  transition-opacity disabled:opacity-60"
                style={{
                  background: '#a4161a',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
              <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>or</span>
              <div className="flex-1 h-px" style={{ background: 'var(--glass-border)' }} />
            </div>

            {/* Google */}
            <button
              type="button"
              className="glass pressable w-full rounded-xl py-2.5 flex items-center justify-center gap-2.5
                text-sm font-medium hover:bg-[rgba(193,70,74,0.25)]"
              style={{ color: 'var(--text-primary)' }}
            >
              <svg width="17" height="17" viewBox="0 0 48 48" fill="none">
                <path d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-7.6 20-21 0-1.3-.2-2.7-.5-4z" fill="#FFC107"/>
                <path d="M6.3 14.7l7 5.1C15 16.1 19.1 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6-6C34.6 5.1 29.6 3 24 3 16.3 3 9.7 7.9 6.3 14.7z" fill="#FF3D00"/>
                <path d="M24 45c5.5 0 10.5-1.9 14.4-5.1l-6.6-5.6C29.8 35.9 27 37 24 37c-6.1 0-10.7-3.9-11.8-9.3L5.1 33.2C8.5 40.2 15.6 45 24 45z" fill="#4CAF50"/>
                <path d="M44.5 20H24v8.5h11.8c-.9 3-2.9 5.5-5.4 7.2l6.6 5.6C41.5 37.7 45 31.3 45 24c0-1.3-.2-2.7-.5-4z" fill="#1976D2"/>
              </svg>
              Continue with Google
            </button>

            {/* Footer link */}
            <p className="mt-6 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-medium transition-opacity hover:opacity-70"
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

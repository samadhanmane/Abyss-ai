import { Link } from 'react-router-dom';
import AbyssLogo from '@/components/ui/AbyssLogo';

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center relative z-10 px-4">
      <div className="glass rounded-2xl p-8 text-center max-w-sm w-full" style={{ border: '1px solid var(--glass-border)' }}>
        <div className="flex justify-center mb-4">
          <AbyssLogo size="sm" />
        </div>
        <h1 className="mb-2 font-display text-4xl font-bold" style={{ color: 'var(--text-bright)' }}>404</h1>
        <p className="mb-6 text-sm" style={{ color: 'var(--text-abyss)' }}>Page not found</p>
        <Link to="/" className="btn-primary pressable inline-block rounded-xl px-5 py-2.5 text-sm font-medium">
          Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;

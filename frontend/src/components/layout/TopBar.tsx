import { useAuthStore, useAnalysisStore } from '@/store/analysisStore';
import { useNavigate } from 'react-router-dom';

interface Props {
  className?: string;
}

export default function TopBar({ className = '' }: Props) {
  const { user, logout } = useAuthStore();
  const stats = useAnalysisStore((s) => s.stats);
  const navigate = useNavigate();
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'DA';

  return (
    <header
      className={`glass-deep sticky top-0 z-30 h-14 px-6 flex items-center justify-between ${className}`}
      style={{ borderBottom: '1px solid var(--glass-border-soft)' }}
    >
      <div className="flex items-center gap-3">
        <span
          className="font-display font-medium text-base text-doc-text"
          style={{ fontFamily: 'DM Sans', fontWeight: 400, color: 'var(--text-bright)' }}
        >
          Analysis
        </span>
        {stats && (
          <span className="text-[11px] text-doc-text-muted">
            {stats.documents} docs · {stats.chunks} chunks · {stats.queries} queries
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="glass pressable rounded-full px-5 py-[7px] text-xs font-medium text-doc-text-secondary hover:bg-[rgba(0,180,216,0.10)]"
          onClick={() => navigate('/role')}
        >
          {user?.role?.replace(/_/g, ' ')}
        </button>
        <button
          type="button"
          className="glass pressable rounded-full px-5 py-[7px] text-xs font-medium text-doc-text-secondary hover:bg-[rgba(0,180,216,0.10)]"
        >
          Export
        </button>
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-medium cursor-pointer"
          style={{
            background: 'rgba(0,180,216,0.14)',
            border: '1px solid rgba(0,180,216,0.25)',
            color: 'var(--glow)',
          }}
          onClick={logout}
          title="Logout"
        >
          {initials}
        </div>
      </div>
    </header>
  );
}

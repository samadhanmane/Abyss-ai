import { useNavigate, useLocation } from 'react-router-dom';
import { useAnalysisStore } from '@/store/analysisStore';
import AbyssLogo from '@/components/ui/AbyssLogo';

const NAV_ITEMS = [
  {
    path: '/dashboard', label: 'Dashboard',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>,
  },
  {
    path: '/requests', label: 'Requests',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10"/><path d="M16 17l2 2 4-4"/></svg>,
  },
  {
    path: '/dataroom', label: 'Data Room',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  },
  {
    path: '/team', label: 'Team',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  },
];

export default function NavSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const project = useAnalysisStore(s => s.currentProject);

  return (
    <aside
      className="fixed left-0 top-0 h-full z-20 hidden lg:flex flex-col"
      style={{ width: 220, background: 'var(--glass-bg)', borderRight: '1px solid var(--glass-border)' }}
    >
      {/* Logo */}
      <div className="px-5 pt-5 pb-2 cursor-pointer" onClick={() => navigate('/projects')}>
        <AbyssLogo size="sm" />
      </div>

      {/* Project name */}
      {project && (
        <div className="px-5 pb-4">
          <p className="text-[11px] truncate" style={{ color: 'var(--text-mid)' }}>{project.name}</p>
          <p className="text-[9px] truncate" style={{ color: 'var(--text-abyss)' }}>{project.company_name || ''}</p>
        </div>
      )}

      {/* Nav links */}
      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all"
              style={{
                background: isActive ? 'rgba(0,180,216,0.10)' : 'transparent',
                border: isActive ? '1px solid rgba(0,180,216,0.20)' : '1px solid transparent',
                color: isActive ? 'var(--glow)' : 'var(--text-abyss)',
              }}
            >
              <span style={{ opacity: isActive ? 1 : 0.6 }}>{item.icon}</span>
              <span className="text-[12px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom — back to projects */}
      <div className="px-3 pb-5">
        <button
          onClick={() => navigate('/projects')}
          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] transition-colors"
          style={{ color: 'var(--text-abyss)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          All Projects
        </button>
      </div>
    </aside>
  );
}

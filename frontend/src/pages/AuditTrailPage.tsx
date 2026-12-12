import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGetAuditTrail, type AuditLogEntry } from '@/api/client';
import { useAnalysisStore } from '@/store/analysisStore';

const BADGE_STYLES: Record<string, { bg: string; border: string; color: string }> = {
  create: { bg: 'rgba(74,222,128,0.10)', border: 'rgba(74,222,128,0.24)', color: 'var(--status-success)' },
  update: { bg: 'rgba(230,184,0,0.10)', border: 'rgba(230,184,0,0.24)', color: 'var(--status-warning)' },
  delete: { bg: 'rgba(229,57,53,0.10)', border: 'rgba(229,57,53,0.24)', color: 'var(--status-error)' },
  info:   { bg: 'rgba(0,180,216,0.10)', border: 'rgba(0,180,216,0.24)', color: 'var(--glow)' },
};

export default function AuditTrailPage() {
  const navigate = useNavigate();
  const project = useAnalysisStore(s => s.currentProject);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!project) { navigate('/projects'); return; }
    setLoading(true);
    setError('');
    apiGetAuditTrail(project.id, 100)
      .then(setLogs)
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load activity log'))
      .finally(() => setLoading(false));
  }, [project?.id, navigate]);

  const formatAction = (action: string, resourceType?: string) => {
    const trimmed = action.trim();
    const firstWord = trimmed.split(' ')[0]?.toUpperCase();
    if (firstWord === 'POST' || firstWord === 'PUT' || firstWord === 'DELETE' || firstWord === 'GET') {
      const rest = trimmed.split(' ').slice(1).join(' ').replace('/api/', '');
      const styleKey = firstWord === 'POST' ? 'create' : firstWord === 'PUT' ? 'update' : firstWord === 'DELETE' ? 'delete' : 'info';
      return { badge: firstWord, description: rest || resourceType || trimmed, ...BADGE_STYLES[styleKey] };
    }
    const lower = trimmed.toLowerCase();
    const styleKey =
      lower.includes('delete') || lower.includes('remove') || lower.includes('reject') || lower.includes('decline')
        ? 'delete'
        : lower.includes('update') || lower.includes('rename') || lower.includes('edit') || lower.includes('move')
          ? 'update'
          : lower.includes('create') || lower.includes('upload') || lower.includes('accept') || lower.includes('approve') || lower.includes('register')
            ? 'create'
            : 'info';
    const badge = resourceType ? resourceType.slice(0, 10).toUpperCase() : styleKey.toUpperCase();
    return { badge, description: trimmed, ...BADGE_STYLES[styleKey] };
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="font-display font-semibold text-[20px] mb-1" style={{ color: 'var(--text-bright)' }}>Activity Log</h1>
      <p className="text-[12px] mb-6" style={{ color: 'var(--text-abyss)' }}>
        All actions tracked — who did what, when. {logs.length} entries.
      </p>

      {error && (
        <div role="alert" className="rounded-xl px-4 py-2.5 mb-4 text-[12px]"
          style={{ background: 'rgba(229,57,53,0.12)', border: '1px solid rgba(229,57,53,0.28)', color: 'var(--status-error)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12 gap-2">
          <span className="w-[5px] h-[5px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
        </div>
      ) : (
        <div className="space-y-1">
          {logs.map(log => {
            const info = formatAction(log.action, log.resource_type);
            return (
              <div key={log.id} className="glass rounded-xl px-4 py-2.5 flex items-center gap-3" style={{ border: '1px solid var(--glass-border)' }}>
                <span className="text-[8px] font-bold uppercase rounded px-1.5 py-[2px] shrink-0 font-mono"
                  style={{ background: info.bg, color: info.color, border: `1px solid ${info.border}` }}>
                  {info.badge}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-mono truncate" style={{ color: 'var(--text-mid)' }}>{info.description}</p>
                </div>
                <span className="text-[11px] shrink-0" style={{ color: 'var(--text-bright)' }}>{log.user_name}</span>
                <span className="text-[9px] shrink-0" style={{ color: 'var(--text-abyss)' }}>{formatTime(log.created_at)}</span>
              </div>
            );
          })}
          {logs.length === 0 && (
            <p className="text-center py-8 text-[13px]" style={{ color: 'var(--text-abyss)' }}>No activity recorded yet.</p>
          )}
        </div>
      )}
    </div>
  );
}

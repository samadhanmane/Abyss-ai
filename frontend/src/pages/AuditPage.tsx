import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRunAudit, type AuditResult, type AuditItem } from '@/api/client';
import { useAnalysisStore } from '@/store/analysisStore';

const STATUS_STYLE: Record<string, { bg: string; border: string; color: string; label: string }> = {
  satisfied: { bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.20)', color: '#4ade80', label: 'Satisfied' },
  partial: { bg: 'rgba(230,184,0,0.08)', border: 'rgba(230,184,0,0.20)', color: '#e6b800', label: 'Partial' },
  missing: { bg: 'rgba(255,80,80,0.08)', border: 'rgba(255,80,80,0.20)', color: '#ff6b6b', label: 'Missing' },
};

const WS_COLOR: Record<string, string> = { legal: 'var(--glow)', tax: 'var(--ray)', commercial: '#48CAE4' };

export default function AuditPage() {
  const navigate = useNavigate();
  const project = useAnalysisStore(s => s.currentProject);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [wsFilter, setWsFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!project) navigate('/projects');
  }, [project?.id]);

  const runAudit = async () => {
    if (!project) return;
    setLoading(true); setError('');
    try {
      const r = await apiRunAudit(project.id);
      setResult(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Audit failed');
    } finally {
      setLoading(false);
    }
  };

  const filtered = (result?.items || []).filter(i =>
    (!wsFilter || i.workstream === wsFilter) && (!statusFilter || i.audit_status === statusFilter)
  );

  const s = result?.summary;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-display font-semibold text-[20px]" style={{ color: 'var(--text-bright)' }}>Audit</h2>
          <p className="text-[12px]" style={{ color: 'var(--text-abyss)' }}>
            Cross-check uploaded documents against the request list
          </p>
        </div>
        <button onClick={runAudit} disabled={loading}
          className="pressable flex items-center gap-2 rounded-xl px-4 py-2 text-[12px] font-medium"
          style={{ background: 'var(--glow)', color: 'var(--abyss)', opacity: loading ? 0.6 : 1 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          {loading ? 'Auditing...' : result ? 'Re-run Audit' : 'Run Audit'}
        </button>
      </div>

      {error && <p className="text-[12px] mb-4" style={{ color: '#ff6b6b' }}>{error}</p>}

      {loading && (
        <div className="flex items-center justify-center py-16 gap-2">
          <span className="w-[6px] h-[6px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
          <span className="w-[6px] h-[6px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
          <span className="w-[6px] h-[6px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
        </div>
      )}

      {!loading && result && s && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="glass rounded-xl p-4 text-center" style={{ border: '1px solid var(--glass-border)' }}>
              <p className="text-[28px] font-bold" style={{ color: 'var(--text-bright)' }}>{s.score}%</p>
              <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-abyss)' }}>Completeness</p>
              <div className="h-[4px] rounded-full mt-2" style={{ background: 'rgba(0,180,216,0.10)' }}>
                <div className="h-full rounded-full" style={{ width: `${s.score}%`, background: s.score > 70 ? '#4ade80' : s.score > 40 ? '#e6b800' : '#ff6b6b', transition: 'width 0.5s' }} />
              </div>
            </div>
            {[
              { label: 'Satisfied', count: s.satisfied, color: '#4ade80' },
              { label: 'Partial', count: s.partial, color: '#e6b800' },
              { label: 'Missing', count: s.missing, color: '#ff6b6b' },
            ].map(c => (
              <button key={c.label} onClick={() => setStatusFilter(statusFilter === c.label.toLowerCase() ? '' : c.label.toLowerCase())}
                className="glass rounded-xl p-4 text-center transition-all pressable"
                style={{
                  border: statusFilter === c.label.toLowerCase() ? `1.5px solid ${c.color}` : '1px solid var(--glass-border)',
                }}>
                <p className="text-[28px] font-bold" style={{ color: c.color }}>{c.count}</p>
                <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-abyss)' }}>{c.label}</p>
              </button>
            ))}
          </div>

          {/* Workstream breakdown */}
          {Object.keys(s.by_workstream).length > 0 && (
            <div className="flex gap-3 mb-5">
              <button onClick={() => setWsFilter('')}
                className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                style={{ background: !wsFilter ? 'rgba(0,180,216,0.12)' : 'transparent', border: !wsFilter ? '1px solid rgba(0,180,216,0.25)' : '1px solid transparent', color: !wsFilter ? 'var(--glow)' : 'var(--text-abyss)' }}>
                All ({s.total})
              </button>
              {Object.entries(s.by_workstream).map(([ws, counts]) => (
                <button key={ws} onClick={() => setWsFilter(wsFilter === ws ? '' : ws)}
                  className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                  style={{ background: wsFilter === ws ? 'rgba(0,180,216,0.12)' : 'transparent', border: wsFilter === ws ? '1px solid rgba(0,180,216,0.25)' : '1px solid transparent', color: wsFilter === ws ? 'var(--glow)' : 'var(--text-abyss)' }}>
                  {ws} ({counts.satisfied + counts.partial + counts.missing})
                </button>
              ))}
            </div>
          )}

          {/* Items */}
          <div className="space-y-1.5">
            {filtered.map((item, i) => {
              const st = STATUS_STYLE[item.audit_status] || STATUS_STYLE.missing;
              return (
                <div key={item.request_id || i} className="glass rounded-xl px-4 py-3 flex items-start gap-3"
                  style={{ border: '1px solid var(--glass-border)' }}>
                  {/* Status badge */}
                  <span className="text-[8px] font-bold uppercase rounded-full px-2 py-[2px] mt-1 shrink-0"
                    style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color }}>
                    {st.label}
                  </span>

                  {/* Workstream */}
                  <span className="text-[8px] font-bold uppercase rounded px-1.5 py-[2px] mt-1 shrink-0"
                    style={{ background: 'rgba(0,180,216,0.06)', color: WS_COLOR[item.workstream] || 'var(--text-abyss)', border: '1px solid rgba(0,180,216,0.10)' }}>
                    {item.workstream}
                  </span>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)' }}>{item.audit_field}</p>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-abyss)' }}>{item.question}</p>
                    {item.reason && (
                      <p className="text-[10px] mt-1 italic" style={{ color: item.audit_status === 'missing' ? '#ff6b6b' : 'var(--text-mid)' }}>
                        {item.reason}
                      </p>
                    )}
                    {item.matched_doc && (
                      <p className="text-[9px] mt-0.5" style={{ color: 'var(--glow)' }}>
                        Matched: {item.matched_doc}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <p className="text-center py-8 text-[13px]" style={{ color: 'var(--text-abyss)' }}>
                {result.items.length === 0 ? 'No request items to audit.' : 'No items match the current filter.'}
              </p>
            )}
          </div>
        </>
      )}

      {!loading && !result && (
        <div className="text-center py-16">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-abyss)" strokeWidth="1" className="mx-auto mb-4" style={{ opacity: 0.3 }}>
            <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <p className="text-[14px] font-medium mb-2" style={{ color: 'var(--text-mid)' }}>
            Run an audit to check completeness
          </p>
          <p className="text-[12px] mb-4" style={{ color: 'var(--text-abyss)' }}>
            AI will cross-check your uploaded documents against the request list and identify gaps.
          </p>
        </div>
      )}
    </div>
  );
}

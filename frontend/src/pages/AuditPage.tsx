import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ReviewBanner from '@/components/ui/ReviewBanner';
import {
  apiRunAudit, apiGetLatestAudit, apiRunDDTest, apiListDDTests, apiListRequests,
  apiCreateTestRoutine, apiListTestRoutines, apiDeleteTestRoutine, apiRunTestRoutine,
  type AuditResult, type DDTestResultItem, type RequestItem, type TestRoutineItem, type Finding,
} from '@/api/client';
import { useAnalysisStore } from '@/store/analysisStore';

const STATUS_STYLE: Record<string, { bg: string; border: string; color: string; label: string }> = {
  satisfied: { bg: 'rgba(74,222,128,0.10)', border: 'rgba(74,222,128,0.24)', color: 'var(--status-success)', label: 'Satisfied' },
  partial: { bg: 'rgba(230,184,0,0.10)', border: 'rgba(230,184,0,0.24)', color: 'var(--status-warning)', label: 'Partial' },
  missing: { bg: 'rgba(229,57,53,0.10)', border: 'rgba(229,57,53,0.24)', color: 'var(--status-error)', label: 'Missing' },
  pass: { bg: 'rgba(74,222,128,0.10)', border: 'rgba(74,222,128,0.24)', color: 'var(--status-success)', label: 'Pass' },
  fail: { bg: 'rgba(229,57,53,0.10)', border: 'rgba(229,57,53,0.24)', color: 'var(--status-error)', label: 'Fail' },
  warning: { bg: 'rgba(230,184,0,0.10)', border: 'rgba(230,184,0,0.24)', color: 'var(--status-warning)', label: 'Warning' },
  pending: { bg: 'rgba(0,180,216,0.08)', border: 'rgba(0,180,216,0.18)', color: 'var(--text-abyss)', label: 'Pending' },
};

type Tab = 'audit' | 'dd-tests' | 'routines';

export default function AuditPage() {
  const navigate = useNavigate();
  const project = useAnalysisStore(s => s.currentProject);
  const [tab, setTab] = useState<Tab>('audit');

  // Audit state
  const [auditResult, setAuditResult] = useState<(AuditResult & { run_by?: string; run_at?: string }) | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);

  // DD Tests state
  const [ddTests, setDdTests] = useState<DDTestResultItem[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [testingItem, setTestingItem] = useState<string | null>(null);
  const [tabLoading, setTabLoading] = useState(false);

  // Custom Routines state
  const [routines, setRoutines] = useState<TestRoutineItem[]>([]);
  const [showNewRoutine, setShowNewRoutine] = useState(false);
  const [newRoutine, setNewRoutine] = useState({ name: '', description: '', workstream: 'legal', prompt: '' });
  const [runningRoutine, setRunningRoutine] = useState<string | null>(null);
  const [routineResult, setRoutineResult] = useState<DDTestResultItem | null>(null);

  const [error, setError] = useState('');

  // Load latest saved audit when project changes
  useEffect(() => {
    setAuditResult(null);
    setDdTests([]);
    setRequests([]);
    setRoutines([]);
    setRoutineResult(null);
    setError('');
    if (!project) return;
    apiGetLatestAudit(project.id)
      .then(r => { if (r && r.status === 'complete') setAuditResult(r); })
      .catch(() => {});
  }, [project?.id]);

  const loadData = useCallback(async () => {
    if (!project) return;
    setTabLoading(true);
    setError('');
    try {
      if (tab === 'dd-tests') {
        const [tests, reqs] = await Promise.all([apiListDDTests(project.id), apiListRequests(project.id)]);
        setDdTests(tests);
        setRequests(reqs);
      } else if (tab === 'routines') {
        const [rt, tests] = await Promise.all([apiListTestRoutines(project.id), apiListDDTests(project.id)]);
        setRoutines(rt);
        setDdTests(tests);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load audit data');
    } finally {
      setTabLoading(false);
    }
  }, [project, tab]);

  useEffect(() => {
    if (!project) { navigate('/projects'); return; }
    if (tab !== 'audit') loadData();
  }, [project?.id, tab, navigate, loadData]);

  const runAudit = async () => {
    if (!project) return;
    setAuditLoading(true); setError('');
    try { setAuditResult(await apiRunAudit(project.id)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Audit failed'); }
    finally { setAuditLoading(false); }
  };

  const runFieldTest = async (req: RequestItem) => {
    if (!project) return;
    setTestingItem(req.id); setError('');
    try {
      await apiRunDDTest(project.id, req.audit_field, req.workstream, req.id);
      await loadData();
    } catch (e) { setError(e instanceof Error ? e.message : 'Test failed'); }
    finally { setTestingItem(null); }
  };

  const handleCreateRoutine = async () => {
    if (!project) return;
    if (!newRoutine.name.trim() || !newRoutine.prompt.trim()) {
      setError('Routine name and test prompt are required.');
      return;
    }
    setError('');
    try {
      await apiCreateTestRoutine({ project_id: project.id, ...newRoutine });
      setShowNewRoutine(false);
      setNewRoutine({ name: '', description: '', workstream: 'legal', prompt: '' });
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create routine');
    }
  };

  const handleDeleteRoutine = async (id: string) => {
    setError('');
    try {
      await apiDeleteTestRoutine(id);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete routine');
    }
  };

  const handleRunRoutine = async (id: string) => {
    setRunningRoutine(id); setRoutineResult(null); setError('');
    try {
      const r = await apiRunTestRoutine(id);
      setRoutineResult(r);
      await loadData();
    } catch (e) { setError(e instanceof Error ? e.message : 'Routine failed'); }
    finally { setRunningRoutine(null); }
  };

  const s = auditResult?.summary;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="font-display font-semibold text-[20px] mb-1" style={{ color: 'var(--text-bright)' }}>Audit &amp; Testing</h1>
      <p className="text-[12px] mb-5" style={{ color: 'var(--text-abyss)' }}>DD completeness checks, per-field tests, and custom risk routines</p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 -mx-1 px-1">
        {([
          { key: 'audit' as Tab, label: 'Completeness' },
          { key: 'dd-tests' as Tab, label: 'Field Tests' },
          { key: 'routines' as Tab, label: 'Routines' },
        ]).map(t => (
          <button type="button" key={t.key} onClick={() => setTab(t.key)}
            className="pressable rounded-xl px-4 py-2 text-[12px] font-medium transition-all shrink-0 active:scale-95"
            style={{
              background: tab === t.key ? 'rgba(0,180,216,0.12)' : 'transparent',
              border: tab === t.key ? '1px solid rgba(0,180,216,0.25)' : '1px solid var(--glass-border)',
              color: tab === t.key ? 'var(--glow)' : 'var(--text-abyss)',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-xl px-4 py-2.5 mb-4 text-[12px]"
          style={{ background: 'rgba(229,57,53,0.12)', border: '1px solid rgba(229,57,53,0.28)', color: 'var(--status-error)' }}>
          {error}
        </div>
      )}

      {/* ═══ TAB: AUDIT ═══ */}
      {tab === 'audit' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <div>
              {auditResult?.run_by && (
                <p className="text-[11px]" style={{ color: 'var(--text-abyss)' }}>
                  Last run by {auditResult.run_by}{auditResult.run_at ? ` · ${new Date(auditResult.run_at).toLocaleString()}` : ''}
                </p>
              )}
            </div>
            <button type="button" onClick={runAudit} disabled={auditLoading}
              className="btn-primary pressable flex items-center gap-2 rounded-xl px-4 py-2 text-[12px] font-medium active:scale-95"
              style={{ opacity: auditLoading ? 0.6 : 1 }}>
              {auditLoading ? 'Auditing...' : auditResult ? 'Re-run Audit' : 'Run Audit'}
            </button>
          </div>
          {auditLoading && <div className="flex justify-center py-12 gap-2"><span className="w-[6px] h-[6px] rounded-full dot-1" style={{ background: 'var(--glow)' }}/><span className="w-[6px] h-[6px] rounded-full dot-2" style={{ background: 'var(--glow)' }}/><span className="w-[6px] h-[6px] rounded-full dot-3" style={{ background: 'var(--glow)' }}/></div>}
          {!auditLoading && s && (
            <>
              <ReviewBanner storageKey={`audit-${project?.id || 'default'}`} />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 mt-3">
                <div className="glass rounded-xl p-4 text-center" style={{ border: '1px solid var(--glass-border)' }}>
                  <p className="text-[28px] font-bold" style={{ color: 'var(--text-bright)' }}>{s.score}%</p>
                  <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-abyss)' }}>Completeness</p>
                </div>
                {[{ l: 'Satisfied', c: s.satisfied, cl: 'var(--status-success)' }, { l: 'Partial', c: s.partial, cl: 'var(--status-warning)' }, { l: 'Missing', c: s.missing, cl: 'var(--status-error)' }].map(x => (
                  <div key={x.l} className="glass rounded-xl p-4 text-center" style={{ border: '1px solid var(--glass-border)' }}>
                    <p className="text-[28px] font-bold" style={{ color: x.cl }}>{x.c}</p>
                    <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-abyss)' }}>{x.l}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                {auditResult!.items.map((item, i) => {
                  const st = STATUS_STYLE[item.audit_status] || STATUS_STYLE.pending;
                  return (
                    <div key={i} className="glass rounded-xl px-4 py-3 flex items-start gap-3" style={{ border: '1px solid var(--glass-border)' }}>
                      <span className="text-[8px] font-bold uppercase rounded-full px-2 py-[2px] mt-1 shrink-0" style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color }}>{st.label}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)' }}>{item.audit_field}</p>
                        <p className="text-[10px]" style={{ color: 'var(--text-abyss)' }}>{item.reason}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          {!auditLoading && !auditResult && (
            <p className="text-center py-12 text-[13px]" style={{ color: 'var(--text-abyss)' }}>Click "Run Audit" to check document completeness against the request list.</p>
          )}
        </>
      )}

      {/* ═══ TAB: PER-FIELD TESTS ═══ */}
      {tab === 'dd-tests' && (
        <>
          <p className="text-[11px] mb-4" style={{ color: 'var(--text-abyss)' }}>
            Run AI-powered DD tests on each request list item. Tests use domain-specific knowledge for Legal, Tax, and Commercial fields.
          </p>
          {tabLoading ? (
            <div className="flex justify-center py-12 gap-2"><span className="w-[6px] h-[6px] rounded-full dot-1" style={{ background: 'var(--glow)' }}/><span className="w-[6px] h-[6px] rounded-full dot-2" style={{ background: 'var(--glow)' }}/><span className="w-[6px] h-[6px] rounded-full dot-3" style={{ background: 'var(--glow)' }}/></div>
          ) : (
            <>
              {requests.length === 0 && <p className="text-center py-8 text-[13px]" style={{ color: 'var(--text-abyss)' }}>No request list items. Create a request list first.</p>}
              <div className="space-y-2">
                {requests.map(req => {
                  const existingTest = ddTests.find(t => t.request_item_id === req.id);
                  const st = existingTest ? (STATUS_STYLE[existingTest.status] || STATUS_STYLE.pending) : null;
                  const isRunning = testingItem === req.id;
                  return (
                    <div key={req.id} className="glass rounded-xl px-4 py-3 flex items-center gap-3" style={{ border: '1px solid var(--glass-border)' }}>
                      {st ? (
                        <span className="text-[8px] font-bold uppercase rounded-full px-2 py-[2px] shrink-0" style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color }}>{st.label}</span>
                      ) : (
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: 'var(--glass-border)' }} />
                      )}
                      <span className="text-[8px] font-bold uppercase rounded px-1.5 py-[2px] shrink-0" style={{ background: 'rgba(0,180,216,0.06)', color: 'var(--text-abyss)' }}>{req.workstream}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)' }}>{req.audit_field}</p>
                        {existingTest && <p className="text-[10px]" style={{ color: 'var(--text-abyss)' }}>Score: {existingTest.score}/100 · {existingTest.findings?.length || 0} findings</p>}
                      </div>
                      {existingTest && (
                        <span className="text-[11px] font-mono font-bold shrink-0" style={{ color: st?.color }}>{existingTest.score}</span>
                      )}
                      <button type="button" onClick={() => runFieldTest(req)} disabled={isRunning}
                        className="pressable rounded-lg px-3 py-1.5 text-[10px] font-medium shrink-0"
                        style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.18)', color: 'var(--glow)', opacity: isRunning ? 0.5 : 1 }}>
                        {isRunning ? 'Testing...' : existingTest ? 'Re-test' : 'Run Test'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {ddTests.length > 0 && (
                <div className="mt-6">
                  <p className="text-[10px] uppercase tracking-wide mb-3" style={{ color: 'var(--text-abyss)' }}>Recent Test Results</p>
                  <div className="space-y-2">
                    {ddTests.slice(0, 5).map(t => {
                      const st = STATUS_STYLE[t.status] || STATUS_STYLE.pending;
                      const findings = (t.findings ?? []) as Finding[];
                      return (
                        <div key={t.id} className="glass rounded-xl p-4" style={{ border: '1px solid var(--glass-border)' }}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[8px] font-bold uppercase rounded-full px-2 py-[2px]" style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color }}>{st.label}</span>
                            <span className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)' }}>{t.test_name}</span>
                            <span className="text-[10px] font-mono" style={{ color: st.color }}>{t.score}/100</span>
                          </div>
                          <ReviewBanner storageKey={`ddtest-${t.id}`} />
                          {findings.length > 0 && (
                            <div className="space-y-1 mt-2">
                              {findings.map((f, i) => (
                                <div key={f.id || i} className="flex items-start gap-2">
                                  <span className="text-[8px] font-bold uppercase rounded px-1.5 py-[1px] mt-0.5 shrink-0"
                                    style={{ color: f.severity === 'critical' || f.severity === 'high' ? 'var(--status-error)' : f.severity === 'medium' ? 'var(--status-warning)' : 'var(--glow)' }}>
                                    {f.severity}
                                  </span>
                                  <div>
                                    <p className="text-[11px] font-medium" style={{ color: 'var(--text-bright)' }}>{f.title}</p>
                                    <p className="text-[10px]" style={{ color: 'var(--text-abyss)' }}>{f.description}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ═══ TAB: CUSTOM ROUTINES ═══ */}
      {tab === 'routines' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[11px]" style={{ color: 'var(--text-abyss)' }}>Define custom risk checks and testing procedures.</p>
            <button type="button" onClick={() => setShowNewRoutine(!showNewRoutine)}
              className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium flex items-center gap-1"
              style={{ background: 'rgba(0,180,216,0.10)', border: '1px solid rgba(0,180,216,0.20)', color: 'var(--glow)' }}>
              + New Routine
            </button>
          </div>

          {showNewRoutine && (
            <div className="glass rounded-2xl p-4 mb-4" style={{ border: '1px solid var(--glass-border)' }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                <input value={newRoutine.name} onChange={e => setNewRoutine({ ...newRoutine, name: e.target.value })}
                  placeholder="Test name (e.g. Related Party Loans Check)"
                  aria-label="Routine name"
                  className="app-input rounded-lg px-3 py-2 text-[12px] sm:col-span-2" />
                <input value={newRoutine.description} onChange={e => setNewRoutine({ ...newRoutine, description: e.target.value })}
                  placeholder="Brief description (optional)"
                  aria-label="Routine description"
                  className="app-input rounded-lg px-3 py-2 text-[12px]" />
                <select value={newRoutine.workstream} onChange={e => setNewRoutine({ ...newRoutine, workstream: e.target.value })}
                  aria-label="Routine workstream"
                  className="app-select rounded-lg px-3 py-2 text-[12px]">
                  <option value="legal">Legal</option><option value="tax">Tax</option><option value="commercial">Commercial</option>
                </select>
              </div>
              <textarea value={newRoutine.prompt} onChange={e => setNewRoutine({ ...newRoutine, prompt: e.target.value })}
                placeholder="What should the AI test? Be specific. E.g.: Check if there are any related-party loans exceeding €500K. Verify all employment contracts contain non-compete clauses with minimum 12-month duration."
                aria-label="Routine prompt"
                rows={3} className="app-input w-full rounded-lg px-3 py-2 text-[12px] resize-none mb-3" />
              <div className="flex gap-2">
                <button type="button" onClick={handleCreateRoutine} className="btn-primary pressable rounded-lg px-4 py-1.5 text-[12px] font-medium">
                  Create
                </button>
                <button type="button" onClick={() => setShowNewRoutine(false)} className="text-[11px]" style={{ color: 'var(--text-abyss)' }}>Cancel</button>
              </div>
            </div>
          )}

          {tabLoading ? (
            <div className="flex justify-center py-12 gap-2"><span className="w-[6px] h-[6px] rounded-full dot-1" style={{ background: 'var(--glow)' }}/><span className="w-[6px] h-[6px] rounded-full dot-2" style={{ background: 'var(--glow)' }}/><span className="w-[6px] h-[6px] rounded-full dot-3" style={{ background: 'var(--glow)' }}/></div>
          ) : (
            <div className="space-y-2">
              {routines.map(r => {
                const isRunning = runningRoutine === r.id;
                const latestResult = ddTests.find(t => t.test_name === `Custom: ${r.name}`);
                const st = latestResult ? STATUS_STYLE[latestResult.status] || STATUS_STYLE.pending : null;
                return (
                  <div key={r.id} className="glass rounded-xl px-4 py-3 flex items-center gap-3 group" style={{ border: '1px solid var(--glass-border)' }}>
                    {st && <span className="text-[8px] font-bold uppercase rounded-full px-2 py-[2px] shrink-0" style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color }}>{st.label}</span>}
                    <span className="text-[8px] font-bold uppercase rounded px-1.5 py-[2px] shrink-0" style={{ background: 'rgba(0,180,216,0.06)', color: 'var(--text-abyss)' }}>{r.workstream}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)' }}>{r.name}</p>
                      <p className="text-[10px] truncate" style={{ color: 'var(--text-abyss)' }}>{r.description || r.prompt.slice(0, 60)}</p>
                    </div>
                    {latestResult && <span className="text-[11px] font-mono font-bold shrink-0" style={{ color: st?.color }}>{latestResult.score}</span>}
                    <button type="button" onClick={() => handleRunRoutine(r.id)} disabled={isRunning}
                      className="pressable rounded-lg px-3 py-1.5 text-[10px] font-medium shrink-0"
                      style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.18)', color: 'var(--glow)', opacity: isRunning ? 0.5 : 1 }}>
                      {isRunning ? 'Running...' : 'Run'}
                    </button>
                    <button type="button" aria-label={`Delete routine ${r.name}`} onClick={() => handleDeleteRoutine(r.id)}
                      className="md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 focus-visible:opacity-100 transition-opacity pressable p-1 rounded shrink-0" style={{ color: 'var(--text-abyss)' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
                    </button>
                  </div>
                );
              })}
              {routines.length === 0 && !showNewRoutine && (
                <p className="text-center py-8 text-[13px]" style={{ color: 'var(--text-abyss)' }}>No custom routines yet. Create one to define specific risk checks.</p>
              )}
            </div>
          )}

          {/* Routine result popup */}
          {routineResult && (() => {
            const st = STATUS_STYLE[routineResult.status || 'pending'] || STATUS_STYLE.pending;
            const findings = (routineResult.findings ?? []) as Finding[];
            return (
              <div className="glass rounded-2xl p-4 mt-4" style={{ border: '1px solid var(--glass-border)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[8px] font-bold uppercase rounded-full px-2 py-[2px]"
                    style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color }}>
                    {st.label}
                  </span>
                  <span className="text-[13px] font-semibold" style={{ color: 'var(--text-bright)' }}>{routineResult.test_name}</span>
                  <span className="text-[11px] font-mono" style={{ color: 'var(--text-mid)' }}>{routineResult.score}/100</span>
                </div>
                <p className="text-[12px] mb-2" style={{ color: 'var(--text-mid)' }}>{routineResult.summary}</p>
                {findings.map((f, i) => (
                  <div key={f.id || i} className="flex items-start gap-2 mb-1">
                    <span className="text-[8px] font-bold uppercase mt-0.5" style={{ color: f.severity === 'high' || f.severity === 'critical' ? 'var(--status-error)' : 'var(--status-warning)' }}>{f.severity}</span>
                    <p className="text-[11px]" style={{ color: 'var(--text-bright)' }}>{f.title}: <span style={{ color: 'var(--text-abyss)' }}>{f.description}</span></p>
                  </div>
                ))}
                <button type="button" onClick={() => setRoutineResult(null)} className="mt-2 text-[10px]" style={{ color: 'var(--text-abyss)' }}>Dismiss</button>
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
}

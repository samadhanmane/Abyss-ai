import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';
import AbyssLogo from '@/components/ui/AbyssLogo';
import { apiUpdateProject, apiDeleteProject, apiJoinProject, type Project } from '@/api/client';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { projects, loadProjects, createProject, selectProject } = useAnalysisStore();
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [dealType, setDealType] = useState('');
  const [legalForm, setLegalForm] = useState('');
  const [country, setCountry] = useState('');
  const [employeeCount, setEmployeeCount] = useState('');
  const [revenueSize, setRevenueSize] = useState('');
  const [dealValue, setDealValue] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinStep, setJoinStep] = useState<'code' | 'sub-role'>('code');
  const [joinProjectName, setJoinProjectName] = useState('');

  useEffect(() => { loadProjects(); }, []);

  const handleJoin = async (subRole?: string) => {
    if (!inviteCode.trim()) return;
    setJoinError('');
    try {
      const r = await apiJoinProject(inviteCode.trim(), subRole || '');
      if (r.needs_sub_role) {
        setJoinProjectName(r.project_name || '');
        setJoinStep('sub-role');
        return;
      }
      setShowJoin(false);
      setInviteCode('');
      setJoinStep('code');
      loadProjects();
    } catch (e) {
      setJoinError(e instanceof Error ? e.message : 'Failed to join');
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) return;
    const extra: Record<string, string> = {};
    if (dealType) extra.deal_type = dealType;
    if (legalForm) extra.legal_form = legalForm;
    if (country) extra.country = country;
    if (employeeCount) extra.employee_count = employeeCount;
    if (revenueSize) extra.revenue_size = revenueSize;
    if (dealValue) extra.deal_value = dealValue;
    const p = await createProject(name, company, industry, extra);
    selectProject(p);
    setShowNew(false);
    setName(''); setCompany(''); setIndustry(''); setDealType(''); setLegalForm('');
    setCountry(''); setEmployeeCount(''); setRevenueSize(''); setDealValue('');
    navigate('/dashboard');
  };

  const handleOpen = (p: typeof projects[0]) => {
    if (editingId || deletingId) return;
    selectProject(p);
    navigate('/dashboard');
  };

  const handleRename = async (id: string) => {
    if (!editName.trim()) return;
    await apiUpdateProject(id, { name: editName });
    setEditingId(null);
    loadProjects();
  };

  const handleDelete = async (id: string) => {
    setDeleteLoading(true);
    try {
      await apiDeleteProject(id);
      setDeletingId(null);
      loadProjects();
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <header className="relative z-10 flex items-center justify-between px-8 h-14">
        <AbyssLogo size="sm" />
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/role')}
            className="glass pressable rounded-full px-4 py-1.5 text-[12px] font-medium text-doc-text-secondary"
          >
            Role: {user?.role?.replace(/_/g, ' ')}
          </button>
          <button onClick={useAuthStore.getState().logout} className="text-[12px] text-doc-text-muted hover:text-doc-text-secondary">
            Logout
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pt-12">
        <div className="w-full max-w-[700px]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-semibold text-[24px] text-doc-text">Projects</h2>
            <div className="flex gap-2">
              <button
                onClick={() => { setShowJoin(!showJoin); setShowNew(false); }}
                className="pressable flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium"
                style={{ background: 'rgba(0,180,216,0.10)', border: '1px solid rgba(0,180,216,0.20)', color: 'var(--glow)' }}
              >
                Join Project
              </button>
              <button
                onClick={() => { setShowNew(!showNew); setShowJoin(false); }}
                className="pressable flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-medium"
                style={{ background: 'var(--glow)', color: 'var(--abyss)' }}
              >
                <PlusIcon className="w-4 h-4" /> New Project
              </button>
            </div>
          </div>

          {/* Join project form */}
          {showJoin && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              className="glass-deep rounded-[20px] p-6 mb-6 overflow-hidden">

              {joinStep === 'code' ? (
                <>
                  <p className="text-[12px] mb-3" style={{ color: 'var(--text-mid)' }}>
                    Enter the invite code shared by the project admin. The code determines your side (Buy/Sell).
                  </p>
                  <div className="flex gap-3 mb-3">
                    <input value={inviteCode} onChange={e => setInviteCode(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleJoin()}
                      placeholder="e.g. BUY-A7KX9B or SELL-M2PQ4R"
                      className="flex-1 rounded-xl px-4 py-2.5 text-sm outline-none transition-all placeholder:text-doc-text-muted font-mono"
                      style={{ background: 'rgba(0,78,106,0.20)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)', letterSpacing: '0.05em' }}
                      onFocus={e => { e.currentTarget.style.border = '1px solid rgba(0,180,216,0.60)'; }}
                      onBlur={e => { e.currentTarget.style.border = '1px solid var(--glass-border)'; }}
                    />
                  </div>
                  {joinError && <p className="text-[11px] mb-2" style={{ color: '#ff6b6b' }}>{joinError}</p>}
                  <button onClick={() => handleJoin()} className="pressable rounded-full px-6 py-2 text-sm font-medium"
                    style={{ background: 'var(--glow)', color: 'var(--abyss)' }}>
                    Join
                  </button>
                </>
              ) : (
                <>
                  <p className="text-[13px] mb-1 font-medium" style={{ color: 'var(--text-bright)' }}>
                    Joining: {joinProjectName}
                  </p>
                  <p className="text-[12px] mb-4" style={{ color: 'var(--text-abyss)' }}>
                    You're joining as Buy Side. Select your workstream:
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'buy_side_legal', label: 'Legal', desc: 'Contracts, litigation, IP' },
                      { value: 'buy_side_tax', label: 'Tax', desc: 'Tax structure, VAT, transfer pricing' },
                      { value: 'buy_side_commercial', label: 'Commercial', desc: 'Revenue, EBITDA, cash flow' },
                    ].map(sr => (
                      <button key={sr.value} onClick={() => handleJoin(sr.value)}
                        className="glass pressable rounded-xl p-4 text-center transition-all hover:border-[rgba(0,180,216,0.35)]"
                        style={{ border: '1px solid var(--glass-border)' }}>
                        <p className="text-[13px] font-semibold" style={{ color: 'var(--text-bright)' }}>{sr.label}</p>
                        <p className="text-[10px] mt-1" style={{ color: 'var(--text-abyss)' }}>{sr.desc}</p>
                      </button>
                    ))}
                  </div>
                  {joinError && <p className="text-[11px] mt-2" style={{ color: '#ff6b6b' }}>{joinError}</p>}
                  <button onClick={() => { setJoinStep('code'); setJoinError(''); }}
                    className="mt-3 text-[11px]" style={{ color: 'var(--glow)' }}>
                    ← Back
                  </button>
                </>
              )}
            </motion.div>
          )}

          {showNew && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="glass-deep rounded-[20px] p-6 mb-6 overflow-hidden"
            >
              {(() => {
                const inputStyle = { background: 'rgba(0,78,106,0.20)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' };
                const selectStyle = { ...inputStyle, appearance: 'none' as const };
                const cls = "rounded-xl px-4 py-2.5 text-sm outline-none transition-all placeholder:text-doc-text-muted";
                const focus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.border = '1px solid rgba(0,180,216,0.60)'; };
                const blur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.border = '1px solid var(--glass-border)'; };
                return (
                  <>
                    <p className="text-[10px] uppercase tracking-wide mb-2" style={{ color: 'var(--text-abyss)' }}>Basic Info</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
                      <input value={name} onChange={e => setName(e.target.value)} placeholder="Project name *" className={cls} style={inputStyle} onFocus={focus} onBlur={blur} />
                      <input value={company} onChange={e => setCompany(e.target.value)} placeholder="Target company" className={cls} style={inputStyle} onFocus={focus} onBlur={blur} />
                      <input value={industry} onChange={e => setIndustry(e.target.value)} placeholder="Industry" className={cls} style={inputStyle} onFocus={focus} onBlur={blur} />
                    </div>
                    <p className="text-[10px] uppercase tracking-wide mb-2 mt-3" style={{ color: 'var(--text-abyss)' }}>Deal Details</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                      <select value={dealType} onChange={e => setDealType(e.target.value)} className={cls} style={selectStyle} onFocus={focus} onBlur={blur}>
                        <option value="">Deal type</option>
                        <option value="share_deal">Share Deal</option>
                        <option value="asset_deal">Asset Deal</option>
                        <option value="merger">Merger</option>
                        <option value="carve_out">Carve-Out</option>
                        <option value="joint_venture">Joint Venture</option>
                      </select>
                      <select value={legalForm} onChange={e => setLegalForm(e.target.value)} className={cls} style={selectStyle} onFocus={focus} onBlur={blur}>
                        <option value="">Legal form</option>
                        <option value="gmbh">GmbH</option>
                        <option value="ag">AG</option>
                        <option value="kg">KG</option>
                        <option value="gmbh_co_kg">GmbH & Co. KG</option>
                        <option value="llc">LLC</option>
                        <option value="ltd">Ltd</option>
                        <option value="inc">Inc.</option>
                        <option value="other">Other</option>
                      </select>
                      <input value={country} onChange={e => setCountry(e.target.value)} placeholder="Country" className={cls} style={inputStyle} onFocus={focus} onBlur={blur} />
                      <input value={dealValue} onChange={e => setDealValue(e.target.value)} placeholder="Deal value (e.g. €5M)" className={cls} style={inputStyle} onFocus={focus} onBlur={blur} />
                    </div>
                    <p className="text-[10px] uppercase tracking-wide mb-2 mt-3" style={{ color: 'var(--text-abyss)' }}>Company Size</p>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <select value={employeeCount} onChange={e => setEmployeeCount(e.target.value)} className={cls} style={selectStyle} onFocus={focus} onBlur={blur}>
                        <option value="">Employees</option>
                        <option value="1-10">1-10</option>
                        <option value="11-50">11-50</option>
                        <option value="51-200">51-200</option>
                        <option value="201-500">201-500</option>
                        <option value="501-1000">501-1,000</option>
                        <option value="1000+">1,000+</option>
                      </select>
                      <select value={revenueSize} onChange={e => setRevenueSize(e.target.value)} className={cls} style={selectStyle} onFocus={focus} onBlur={blur}>
                        <option value="">Revenue size</option>
                        <option value="<1M">{"< €1M"}</option>
                        <option value="1M-10M">€1M - €10M</option>
                        <option value="10M-50M">€10M - €50M</option>
                        <option value="50M-100M">€50M - €100M</option>
                        <option value="100M-500M">€100M - €500M</option>
                        <option value="500M+">€500M+</option>
                      </select>
                    </div>
                  </>
                );
              })()}
              <button onClick={handleCreate} className="pressable rounded-full px-6 py-2 text-sm font-medium"
                style={{ background: 'var(--glow)', color: 'var(--abyss)' }}>
                Create
              </button>
            </motion.div>
          )}

          <div className="space-y-3">
            {projects.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass floaty rounded-[18px] p-5 cursor-pointer flex items-center justify-between group"
                onClick={() => handleOpen(p)}
              >
                <div className="flex-1 min-w-0">
                  {editingId === p.id ? (
                    <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                      <input
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleRename(p.id)}
                        autoFocus
                        className="rounded-lg px-3 py-1.5 text-[14px] font-display font-semibold outline-none flex-1"
                        style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
                      />
                      <button onClick={() => handleRename(p.id)} className="pressable rounded-full p-1.5 hover:bg-[rgba(128,14,19,0.14)]">
                        <CheckIcon className="w-4 h-4" style={{ color: '#2e7d32' }} />
                      </button>
                      <button onClick={() => setEditingId(null)} className="pressable rounded-full p-1.5 hover:bg-[rgba(128,14,19,0.14)]">
                        <XMarkIcon className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="font-display font-semibold text-[15px] text-doc-text">{p.name}</div>
                      <div className="text-[12px] text-doc-text-muted mt-1">
                        {p.company_name || 'No company'} · {p.industry || '—'} · {p.created_at?.split('T')[0]}
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {(p as any).my_role && editingId !== p.id && (
                    <span className="text-[9px] font-bold uppercase rounded-full px-2 py-[2px]"
                      style={{
                        background: (p as any).my_role === 'admin' ? 'rgba(230,184,0,0.10)' : (p as any).my_role === 'buy_side' ? 'rgba(0,180,216,0.10)' : 'rgba(74,222,128,0.10)',
                        color: (p as any).my_role === 'admin' ? '#e6b800' : (p as any).my_role === 'buy_side' ? 'var(--glow)' : '#4ade80',
                        border: `1px solid ${(p as any).my_role === 'admin' ? 'rgba(230,184,0,0.20)' : (p as any).my_role === 'buy_side' ? 'rgba(0,180,216,0.20)' : 'rgba(74,222,128,0.20)'}`,
                      }}>
                      {((p as any).my_role || '').replace(/_/g, ' ')}
                    </span>
                  )}

                  {/* Action buttons — visible on hover */}
                  {editingId !== p.id && deletingId !== p.id && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => { setEditingId(p.id); setEditName(p.name); }}
                        className="pressable rounded-full p-1.5 hover:bg-[rgba(128,14,19,0.14)]"
                        title="Rename"
                      >
                        <PencilIcon className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                      </button>
                      <button
                        onClick={() => setDeletingId(p.id)}
                        className="pressable rounded-full p-1.5 hover:bg-[rgba(229,115,115,0.14)]"
                        title="Delete"
                      >
                        <TrashIcon className="w-3.5 h-3.5" style={{ color: '#D32F2F' }} />
                      </button>
                    </div>
                  )}

                  {/* Delete confirmation */}
                  {deletingId === p.id && (
                    <div className="flex items-center gap-2 ml-2" onClick={e => e.stopPropagation()}>
                      <span className="text-[11px] font-medium" style={{ color: '#D32F2F' }}>Delete everything?</span>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deleteLoading}
                        className="pressable rounded-full px-3 py-1 text-[11px] font-medium"
                        style={{ background: '#D32F2F', color: '#fff', opacity: deleteLoading ? 0.6 : 1 }}
                      >
                        {deleteLoading ? 'Deleting...' : 'Yes'}
                      </button>
                      <button
                        onClick={() => setDeletingId(null)}
                        className="pressable rounded-full px-3 py-1 text-[11px] font-medium"
                        style={{ background: 'var(--glass-border)', color: 'var(--text-primary)' }}
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {projects.length === 0 && (
              <p className="text-center text-doc-text-muted text-sm py-12">No projects yet. Create one to start analysing.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

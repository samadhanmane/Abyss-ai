import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';
import AbyssLogo from '@/components/ui/AbyssLogo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { apiUpdateProject, apiDeleteProject, apiGetMyInvites, apiAcceptInvite, apiDeclineInvite, type ProjectInvite } from '@/api/client';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { projects, currentProject, loadProjects, createProject, selectProject, clearProject } = useAnalysisStore();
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
  const [creating, setCreating] = useState(false);
  const [actionError, setActionError] = useState('');
  const [pendingInvites, setPendingInvites] = useState<ProjectInvite[]>([]);
  const [respondingId, setRespondingId] = useState<string | null>(null);

  useEffect(() => {
    loadProjects().catch(err => setActionError(err instanceof Error ? err.message : 'Failed to load projects'));
    apiGetMyInvites().then(setPendingInvites).catch(() => {});
  }, [loadProjects]);

  const handleAccept = async (inviteId: string) => {
    setActionError('');
    setRespondingId(inviteId);
    try {
      await apiAcceptInvite(inviteId);
      setPendingInvites(inv => inv.filter(i => i.id !== inviteId));
      await loadProjects();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to accept invitation');
    } finally {
      setRespondingId(null);
    }
  };

  const handleDecline = async (inviteId: string) => {
    setActionError('');
    setRespondingId(inviteId);
    try {
      await apiDeclineInvite(inviteId);
      setPendingInvites(inv => inv.filter(i => i.id !== inviteId));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to decline invitation');
    } finally {
      setRespondingId(null);
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setActionError('Project name is required.');
      return;
    }
    setActionError('');
    setCreating(true);
    try {
      const extra: Record<string, string> = {};
      if (dealType) extra.deal_type = dealType;
      if (legalForm) extra.legal_form = legalForm;
      if (country) extra.country = country;
      if (employeeCount) extra.employee_count = employeeCount;
      if (revenueSize) extra.revenue_size = revenueSize;
      if (dealValue) extra.deal_value = dealValue;
      const p = await createProject(name.trim(), company.trim(), industry.trim(), extra);
      selectProject(p);
      setShowNew(false);
      setName(''); setCompany(''); setIndustry(''); setDealType(''); setLegalForm('');
      setCountry(''); setEmployeeCount(''); setRevenueSize(''); setDealValue('');
      navigate('/dashboard');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const handleOpen = (p: typeof projects[0]) => {
    if (editingId || deletingId) return;
    selectProject(p);
    navigate('/dashboard');
  };

  const handleRename = async (id: string) => {
    if (!editName.trim()) {
      setActionError('Project name cannot be empty.');
      return;
    }
    setActionError('');
    try {
      await apiUpdateProject(id, { name: editName.trim() });
      setEditingId(null);
      await loadProjects();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to rename project');
    }
  };

  const handleDelete = async (id: string) => {
    setActionError('');
    setDeleteLoading(true);
    try {
      await apiDeleteProject(id);
      if (currentProject?.id === id) clearProject();
      setDeletingId(null);
      await loadProjects();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete project');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <header className="relative z-10 flex items-center justify-between px-8 h-14">
        <AbyssLogo size="sm" />
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <button
            onClick={() => navigate('/insights')}
            className="glass pressable rounded-full px-3 sm:px-4 py-1.5 text-[12px] font-medium text-doc-text-secondary flex items-center gap-1.5"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
            </svg>
            <span className="hidden sm:inline">Insights</span>
          </button>
          <button
            onClick={() => navigate('/knowledge')}
            className="glass pressable rounded-full px-3 sm:px-4 py-1.5 text-[12px] font-medium text-doc-text-secondary flex items-center gap-1.5"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2zM22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>
            </svg>
            <span className="hidden sm:inline">Knowledge</span>
          </button>
          <button
            onClick={() => navigate('/role')}
            className="glass pressable rounded-full px-3 sm:px-4 py-1.5 text-[12px] font-medium text-doc-text-secondary"
          >
            {user?.perspective?.replace(/_/g, ' ') || 'Set perspective'}
          </button>
          <button
            type="button"
            onClick={() => { logout(); navigate('/signin'); }}
            className="text-[12px] text-doc-text-muted hover:text-doc-text-secondary"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pt-12 pb-12">
        <div className="w-full max-w-[700px]">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-display font-semibold text-[24px] text-doc-text">Projects</h1>
            <button
              type="button"
              onClick={() => { setShowNew(!showNew); setActionError(''); }}
              className="btn-primary pressable flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-medium"
            >
              <PlusIcon className="w-4 h-4" /> New Project
            </button>
          </div>

          {actionError && (
            <div
              role="alert"
              className="mb-4 rounded-xl px-4 py-2.5 text-[12px]"
              style={{ background: 'rgba(229,57,53,0.12)', border: '1px solid rgba(229,57,53,0.28)', color: 'var(--status-error)' }}
            >
              {actionError}
            </div>
          )}

          {/* Pending invites */}
          {pendingInvites.length > 0 && (
            <div className="mb-6">
              <p className="text-[10px] uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--text-abyss)' }}>
                Pending Invitations ({pendingInvites.length})
              </p>
              <div className="space-y-2">
                {pendingInvites.map(inv => (
                  <motion.div key={inv.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-deep rounded-[18px] p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                    style={{ border: '1px solid rgba(0,180,216,0.25)' }}>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium" style={{ color: 'var(--text-bright)' }}>
                        {inv.project_name}
                      </p>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-abyss)' }}>
                        {inv.company_name ? `${inv.company_name} · ` : ''}
                        Invited by {inv.invited_by_name} as <span style={{ color: 'var(--glow)' }}>{inv.role.replace(/_/g, ' ')}</span>
                      </p>
                      {inv.message && (
                        <p className="text-[11px] mt-1 italic" style={{ color: 'var(--text-mid)' }}>
                          "{inv.message}"
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAccept(inv.id)}
                        disabled={respondingId === inv.id}
                        className="btn-primary pressable rounded-xl px-4 py-2 text-[12px] font-medium active:scale-95"
                        style={{ opacity: respondingId === inv.id ? 0.5 : 1 }}
                      >
                        {respondingId === inv.id ? '...' : 'Accept'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecline(inv.id)}
                        disabled={respondingId === inv.id}
                        className="pressable rounded-xl px-4 py-2 text-[12px] font-medium active:scale-95"
                        style={{ background: 'rgba(229,57,53,0.12)', border: '1px solid rgba(229,57,53,0.25)', color: 'var(--status-error)' }}
                      >
                        Decline
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {showNew && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              onSubmit={e => { e.preventDefault(); handleCreate(); }}
              className="glass-deep rounded-[20px] p-6 mb-6 overflow-hidden"
            >
              <p className="text-[10px] uppercase tracking-wide mb-2" style={{ color: 'var(--text-abyss)' }}>Basic Info</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Project name *" required className="app-input rounded-xl px-4 py-2.5 text-sm" />
                <input value={company} onChange={e => setCompany(e.target.value)} placeholder="Target company" className="app-input rounded-xl px-4 py-2.5 text-sm" />
                <input value={industry} onChange={e => setIndustry(e.target.value)} placeholder="Industry" className="app-input rounded-xl px-4 py-2.5 text-sm" />
              </div>
              <p className="text-[10px] uppercase tracking-wide mb-2 mt-3" style={{ color: 'var(--text-abyss)' }}>Deal Details</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                <select value={dealType} onChange={e => setDealType(e.target.value)} aria-label="Deal type" className="app-select rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Deal type</option>
                  <option value="share_deal">Share Deal</option>
                  <option value="asset_deal">Asset Deal</option>
                  <option value="merger">Merger</option>
                  <option value="carve_out">Carve-Out</option>
                  <option value="joint_venture">Joint Venture</option>
                </select>
                <select value={legalForm} onChange={e => setLegalForm(e.target.value)} aria-label="Legal form" className="app-select rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Legal form</option>
                  <option value="gmbh">GmbH</option>
                  <option value="ag">AG</option>
                  <option value="kg">KG</option>
                  <option value="gmbh_co_kg">GmbH &amp; Co. KG</option>
                  <option value="llc">LLC</option>
                  <option value="ltd">Ltd</option>
                  <option value="inc">Inc.</option>
                  <option value="other">Other</option>
                </select>
                <input value={country} onChange={e => setCountry(e.target.value)} placeholder="Country" className="app-input rounded-xl px-4 py-2.5 text-sm" />
                <input value={dealValue} onChange={e => setDealValue(e.target.value)} placeholder="Deal value (e.g. €5M)" className="app-input rounded-xl px-4 py-2.5 text-sm" />
              </div>
              <p className="text-[10px] uppercase tracking-wide mb-2 mt-3" style={{ color: 'var(--text-abyss)' }}>Company Size</p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                <select value={employeeCount} onChange={e => setEmployeeCount(e.target.value)} aria-label="Employees" className="app-select rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Employees</option>
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-200">51-200</option>
                  <option value="201-500">201-500</option>
                  <option value="501-1000">501-1,000</option>
                  <option value="1000+">1,000+</option>
                </select>
                <select value={revenueSize} onChange={e => setRevenueSize(e.target.value)} aria-label="Revenue size" className="app-select rounded-xl px-4 py-2.5 text-sm">
                  <option value="">Revenue size</option>
                  <option value="<1M">{'< €1M'}</option>
                  <option value="1M-10M">€1M - €10M</option>
                  <option value="10M-50M">€10M - €50M</option>
                  <option value="50M-100M">€50M - €100M</option>
                  <option value="100M-500M">€100M - €500M</option>
                  <option value="500M+">€500M+</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button type="submit" disabled={creating} className="btn-primary pressable rounded-full px-6 py-2 text-sm font-medium">
                  {creating ? 'Creating...' : 'Create'}
                </button>
                <button type="button" onClick={() => setShowNew(false)} className="glass pressable rounded-full px-5 py-2 text-sm font-medium" style={{ color: 'var(--text-mid)' }}>
                  Cancel
                </button>
              </div>
            </motion.form>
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
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleRename(p.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        aria-label="Project name"
                        className="app-input rounded-lg px-3 py-1.5 text-[14px] font-display font-semibold flex-1"
                      />
                      <button type="button" onClick={() => handleRename(p.id)} aria-label="Save project name" className="pressable rounded-full p-1.5 hover:bg-[rgba(0,180,216,0.12)]">
                        <CheckIcon className="w-4 h-4" style={{ color: 'var(--status-success)' }} />
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} aria-label="Cancel rename" className="pressable rounded-full p-1.5 hover:bg-[rgba(0,180,216,0.12)]">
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
                  {p.my_role && editingId !== p.id && (
                    <span
                      className="text-[9px] font-bold uppercase rounded-full px-2 py-[2px]"
                      style={{
                        background: p.my_role === 'admin' ? 'rgba(230,184,0,0.12)' : p.my_role === 'buy_side' ? 'rgba(0,180,216,0.12)' : 'rgba(74,222,128,0.12)',
                        color: p.my_role === 'admin' ? 'var(--status-warning)' : p.my_role === 'buy_side' ? 'var(--glow)' : 'var(--status-success)',
                        border: `1px solid ${p.my_role === 'admin' ? 'rgba(230,184,0,0.24)' : p.my_role === 'buy_side' ? 'rgba(0,180,216,0.24)' : 'rgba(74,222,128,0.24)'}`,
                      }}
                    >
                      {p.my_role.replace(/_/g, ' ')}
                    </span>
                  )}

                  {/* Action buttons — visible on hover and keyboard focus */}
                  {editingId !== p.id && deletingId !== p.id && (
                    <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity ml-2" onClick={e => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => { setEditingId(p.id); setEditName(p.name); }}
                        className="pressable rounded-full p-1.5 hover:bg-[rgba(0,180,216,0.12)]"
                        title="Rename"
                        aria-label={`Rename ${p.name}`}
                      >
                        <PencilIcon className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(p.id)}
                        className="pressable rounded-full p-1.5 hover:bg-[rgba(229,57,53,0.14)]"
                        title="Delete"
                        aria-label={`Delete ${p.name}`}
                      >
                        <TrashIcon className="w-3.5 h-3.5" style={{ color: 'var(--status-error)' }} />
                      </button>
                    </div>
                  )}

                  {/* Delete confirmation */}
                  {deletingId === p.id && (
                    <div className="flex items-center gap-2 ml-2" onClick={e => e.stopPropagation()}>
                      <span className="text-[11px] font-medium" style={{ color: 'var(--status-error)' }}>Delete everything?</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        disabled={deleteLoading}
                        className="pressable rounded-full px-3 py-1 text-[11px] font-medium"
                        style={{ background: 'var(--status-error)', color: '#fff', opacity: deleteLoading ? 0.6 : 1 }}
                      >
                        {deleteLoading ? 'Deleting...' : 'Yes'}
                      </button>
                      <button
                        type="button"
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

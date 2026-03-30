import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';
import { apiUpdateProject, apiDeleteProject, type Project } from '@/api/client';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { projects, loadProjects, createProject, selectProject } = useAnalysisStore();
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => { loadProjects(); }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    const p = await createProject(name, company, industry);
    selectProject(p);
    setShowNew(false);
    setName(''); setCompany(''); setIndustry('');
    navigate('/');
  };

  const handleOpen = (p: typeof projects[0]) => {
    if (editingId || deletingId) return;
    selectProject(p);
    if (p.document_count && p.document_count > 0) {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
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
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute rounded-full float-anim" style={{ width: 380, height: 380, top: -100, left: -120, background: 'radial-gradient(circle, rgba(164,22,26,0.08), transparent 70%)', filter: 'blur(48px)' }} />
        <div className="absolute rounded-full float-anim-slow" style={{ width: 300, height: 300, bottom: -80, right: -80, background: 'radial-gradient(circle, rgba(164,22,26,0.04), transparent 70%)', filter: 'blur(40px)' }} />
      </div>

      <header className="relative z-10 flex items-center justify-between px-8 h-14">
        <span className="font-display font-semibold text-xl" style={{ color: '#E8ECF0', letterSpacing: '0.12em' }}>
          ABYSS
        </span>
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
            <button
              onClick={() => setShowNew(!showNew)}
              className="pressable flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-medium"
              style={{ background: '#c1464a', color: '#E8E0E1', boxShadow: 'var(--shadow-amber)' }}
            >
              <PlusIcon className="w-4 h-4" /> New Project
            </button>
          </div>

          {showNew && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="glass-deep rounded-[20px] p-6 mb-6 overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Project name *"
                  className="rounded-xl px-4 py-2.5 text-sm outline-none placeholder:text-doc-text-muted"
                  style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
                />
                <input
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  placeholder="Company name"
                  className="rounded-xl px-4 py-2.5 text-sm outline-none placeholder:text-doc-text-muted"
                  style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
                />
                <input
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                  placeholder="Industry"
                  className="rounded-xl px-4 py-2.5 text-sm outline-none placeholder:text-doc-text-muted"
                  style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}
                />
              </div>
              <button onClick={handleCreate} className="pressable rounded-full px-6 py-2 text-sm font-medium" style={{ background: '#800e13', color: '#E8E0E1' }}>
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
                  {p.document_count != null && editingId !== p.id && (
                    <span className="text-[11px] rounded-full px-3 py-1" style={{ background: 'rgba(128,14,19,0.14)', color: '#800e13' }}>
                      {p.document_count} docs
                    </span>
                  )}
                  {p.query_count != null && editingId !== p.id && (
                    <span className="text-[11px] rounded-full px-3 py-1" style={{ background: 'rgba(164,22,26,0.14)', color: 'rgba(200,120,0,1)' }}>
                      {p.query_count} queries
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

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bars3Icon, XMarkIcon, PlusIcon, ChatBubbleLeftIcon, EyeIcon, TrashIcon } from '@heroicons/react/20/solid';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';
import type { UploadedFile } from '@/types/analysis';
import DocumentViewer from '@/components/doc/DocumentViewer';
import DepthMeter from '@/components/ui/DepthMeter';
import AbyssLogo from '@/components/ui/AbyssLogo';
import { apiReprocessAll } from '@/api/client';

const dotOpacity: Record<UploadedFile['type'], string> = {
  pdf: 'rgba(0,212,255,1.0)',
  xlsx: 'rgba(72,202,228,0.85)',
  csv: 'rgba(72,202,228,1.0)',
  docx: 'rgba(0,212,255,0.70)',
  txt: 'rgba(0,212,255,0.80)',
  image: 'rgba(0,180,216,0.80)',
  other: 'rgba(0,180,216,0.60)',
};

const statusDot: Record<string, string> = {
  uploaded: 'rgba(0,180,216,0.8)',
  processing: 'rgba(0,212,255,1)',
  indexed: 'rgba(0,180,216,1)',
  failed: 'rgba(72,202,228,1)',
};

export default function Sidebar() {
  const navigate = useNavigate();
  const files = useAnalysisStore((s) => s.files);
  const documents = useAnalysisStore((s) => s.documents);
  const conversations = useAnalysisStore((s) => s.conversations);
  const currentConversation = useAnalysisStore((s) => s.currentConversation);
  const addRealFiles = useAnalysisStore((s) => s.addRealFiles);
  const isLoading = useAnalysisStore((s) => s.isLoading);
  const currentProject = useAnalysisStore((s) => s.currentProject);
  const stats = useAnalysisStore((s) => s.stats);
  const reset = useAnalysisStore((s) => s.reset);
  const { user } = useAuthStore();
  const loadDocuments = useAnalysisStore((s) => s.loadDocuments);
  const deleteDoc = useAnalysisStore((s) => s.deleteDoc);
  const createConversation = useAnalysisStore((s) => s.createConversation);
  const selectConversation = useAnalysisStore((s) => s.selectConversation);
  const deleteConversation = useAnalysisStore((s) => s.deleteConversation);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<{ id: string; filename: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    addRealFiles(Array.from(fileList));
  };

  const sidebarContent = (
    <div className="flex flex-col h-full p-4 pt-6">
      <div className="px-2 cursor-pointer hidden lg:block" onClick={() => navigate('/projects')}>
        <AbyssLogo size="sm" />
      </div>

      {currentProject && (
        <p className="text-[11px] text-doc-text-secondary px-2 mt-1 truncate hidden lg:block">{currentProject.name}</p>
      )}

      <div className="flex items-center gap-2 mt-[10px] px-2">
        <span
          className="w-[6px] h-[6px] rounded-full dot-pulse"
          style={{
            background: isLoading ? 'var(--ray)' : 'var(--glow)',
            boxShadow: isLoading ? '0 0 0 3px rgba(0,212,255,0.25)' : '0 0 0 3px rgba(0,180,216,0.25)',
          }}
        />
        <span className="text-[11px] text-doc-text-muted hidden lg:block">
          {isLoading ? 'Analysing' : 'Ready'}
        </span>
      </div>

      <div className="mt-4 hidden lg:flex">
        <DepthMeter active={isLoading} value={75} />
      </div>

      {/* Perspective badge */}
      {user?.perspective && (
        <button
          onClick={() => navigate('/role')}
          className="glass pressable rounded-full px-3 py-1 text-[10px] font-medium text-doc-text-muted mt-3 mx-2 text-left truncate hidden lg:block"
        >
          {user.perspective.replace(/_/g, ' ')}
        </button>
      )}

      {/* Stats mini cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-[6px] mt-4 px-2 hidden lg:grid">
          {[
            { label: 'Docs', value: stats.documents, color: 'rgba(0,212,255,0.85)' },
            { label: 'Chunks', value: stats.chunks, color: 'rgba(72,202,228,0.85)' },
            { label: 'Queries', value: stats.queries, color: 'rgba(0,180,216,0.85)' },
            { label: 'Conf.', value: `${stats.avg_confidence}%`, color: stats.avg_confidence > 60 ? 'rgba(0,212,255,0.85)' : 'rgba(0,180,216,0.85)' },
          ].map((s) => (
            <div key={s.label} className="rounded-[10px] px-2 py-1.5" style={{ background: 'rgba(0,180,216,0.10)' }}>
              <p className="font-display font-semibold text-[14px]" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[9px] text-doc-text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-doc-text-muted mt-5 px-2">
        <span className="hidden lg:inline">Data</span>
      </p>

      <div className="mt-2 space-y-[2px] flex-1 overflow-y-auto">
        {/* Backend documents */}
        {documents.map((d, i) => (
          <motion.div
            key={d.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="group flex items-center gap-2 px-[10px] py-2 rounded-[14px] hover:bg-[rgba(0,180,216,0.08)] transition-colors"
          >
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${d.status === 'processing' ? 'animate-pulse' : ''}`}
              style={{ background: statusDot[d.status] || 'var(--glow-dim)' }}
            />
            <span
              className="text-[12px] text-doc-text truncate flex-1 min-w-0 cursor-pointer hover:underline"
              style={{ textDecorationColor: 'var(--teal)' }}
              onClick={() => setViewingDoc({ id: d.id, filename: d.filename })}
            >
              {d.filename}
            </span>
            {d.status === 'processing' && (
              <span className="text-[9px] flex-shrink-0 animate-pulse hidden lg:block" style={{ color: 'var(--ray)' }}>
                Processing…
              </span>
            )}
            {d.status === 'failed' && (
              <span className="text-[9px] flex-shrink-0 hidden lg:block" style={{ color: '#ff6b6b' }}
                title={d.error || 'Processing failed'}>
                Failed
              </span>
            )}
            <div className="flex items-center gap-[2px] flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setViewingDoc({ id: d.id, filename: d.filename })}
                className="p-[3px] rounded hover:bg-[var(--teal-15)]"
                title="View document"
              >
                <EyeIcon className="w-3 h-3" style={{ color: 'var(--teal)' }} />
              </button>
              <div className="relative">
                <button
                  onClick={() => setConfirmDeleteId(confirmDeleteId === d.id ? null : d.id)}
                  className="p-[3px] rounded hover:bg-[rgba(255,80,80,0.10)]"
                  title="Delete document"
                >
                  <TrashIcon className="w-3 h-3" style={{ color: 'var(--text-abyss)' }} />
                </button>
                {confirmDeleteId === d.id && (
                  <div
                    className="fixed z-[999] glass-deep rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 whitespace-nowrap"
                    style={{
                      border: '1px solid rgba(255,80,80,0.25)',
                      boxShadow: 'var(--shadow-lift)',
                      left: 240,
                      marginTop: -12,
                    }}
                  >
                    <span className="text-[10px]" style={{ color: 'var(--text-mid)' }}>Delete?</span>
                    <button
                      onClick={async () => {
                        setDeletingId(d.id);
                        try { await deleteDoc(d.id); } finally { setDeletingId(null); setConfirmDeleteId(null); }
                      }}
                      disabled={deletingId === d.id}
                      className="pressable rounded px-2 py-[2px] text-[10px] font-medium"
                      style={{ background: 'rgba(255,80,80,0.18)', color: '#ff6b6b' }}
                    >
                      {deletingId === d.id ? '...' : 'Yes'}
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="pressable rounded px-2 py-[2px] text-[10px] font-medium"
                      style={{ color: 'var(--text-abyss)' }}
                    >
                      No
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}

        {/* Reprocess failed docs button */}
        {documents.some(d => d.status === 'failed' || d.status === 'uploaded') && currentProject && (
          <button
            onClick={async () => {
              try {
                await apiReprocessAll(currentProject.id);
                loadDocuments();
              } catch {}
            }}
            className="pressable w-full rounded-xl px-3 py-2 text-[10px] font-medium flex items-center justify-center gap-1.5 mt-1 mb-1"
            style={{ background: 'rgba(255,80,80,0.08)', border: '1px solid rgba(255,80,80,0.18)', color: '#ff6b6b' }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
            </svg>
            Reprocess {documents.filter(d => d.status === 'failed' || d.status === 'uploaded').length} failed
          </button>
        )}

        {/* Pending uploads */}
        {files.map((f, i) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-2 px-[10px] py-2 rounded-[14px] hover:bg-[rgba(0,180,216,0.08)] transition-colors"
          >
            {f.status === 'uploading' ? (
              <span className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse" style={{ background: 'var(--ray)' }} />
            ) : (
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: dotOpacity[f.type] }} />
            )}
            <span className="text-[12px] text-doc-text truncate flex-1 min-w-0 hidden lg:block">{f.name}</span>
            <span
              className="text-[9px] ml-auto flex-shrink-0 hidden lg:block"
              style={{
                color:
                  f.status === 'uploading'
                    ? 'var(--ray)'
                    : f.status === 'error'
                      ? 'var(--particle)'
                      : f.status === 'done'
                        ? 'var(--glow-soft)'
                        : 'var(--text-abyss)',
              }}
            >
              {f.status === 'uploading' ? 'Uploading…' : f.status === 'error' ? 'Failed' : f.status === 'done' ? 'Done' : 'Pending'}
            </span>
          </motion.div>
        ))}

        {documents.length === 0 && files.length === 0 && (
          <p className="text-xs text-doc-text-muted px-2">No files uploaded</p>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="glass pressable flex items-center gap-[6px] rounded-full px-[14px] py-[7px] text-xs font-medium border border-[rgba(0,180,216,0.22)] mt-3 w-fit"
          style={{ color: 'var(--glow)' }}
        >
          <PlusIcon className="w-[14px] h-[14px]" /> Add Files
        </button>
        <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileAdd} />
      </div>

      {/* Branches */}
      <div className="flex items-center justify-between mt-5 px-2">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-doc-text-muted">
          Branches
        </p>
        <button
          onClick={() => createConversation()}
          className="pressable rounded-full p-[3px] hover:bg-[var(--teal-15)]"
          title="New branch"
        >
          <PlusIcon className="w-3.5 h-3.5" style={{ color: 'var(--teal)' }} />
        </button>
      </div>
      <div className="mt-2 space-y-[2px] max-h-[180px] overflow-y-auto">
        {conversations.map((c, i) => {
          const isActive = currentConversation?.id === c.id;
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => selectConversation(c)}
              className={`group flex items-start gap-2 px-[10px] py-[7px] rounded-[12px] cursor-pointer transition-colors ${
                isActive ? 'bg-[rgba(0,180,216,0.10)]' : 'hover:bg-[rgba(0,180,216,0.06)]'
              }`}
            >
              <ChatBubbleLeftIcon
                className="w-3 h-3 flex-shrink-0 mt-[3px]"
                style={{ color: isActive ? 'var(--glow)' : 'var(--text-abyss)' }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-doc-text truncate leading-tight hidden lg:block">{c.title}</p>
                <span className="text-[9px] text-doc-text-muted hidden lg:block">
                  {c.query_count} {c.query_count === 1 ? 'query' : 'queries'}
                </span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deleteConversation(c.id); }}
                className="p-[2px] rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[rgba(0,180,216,0.10)]"
                title="Delete branch"
              >
                <TrashIcon className="w-3 h-3" style={{ color: 'var(--text-abyss)' }} />
              </button>
            </motion.div>
          );
        })}
        {conversations.length === 0 && (
          <p className="text-[10px] text-doc-text-muted px-2 py-2">
            No branches yet. Ask a question to start.
          </p>
        )}
      </div>

      <div className="mt-auto space-y-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="pressable w-full rounded-full py-[9px] font-display font-medium text-[12px] text-center"
          style={{ background: 'rgba(0,180,216,0.16)', color: 'var(--text-bright)' }}
        >
          ← Upload More
        </button>
        <button
          type="button"
          onClick={() => { reset(); navigate('/projects'); }}
          className="pressable w-full rounded-full py-[11px] font-display font-medium text-[13px] text-center"
          style={{ background: 'var(--glow)', color: 'var(--abyss)', boxShadow: 'var(--shadow-sm)' }}
        >
          New Analysis
        </button>
        <p className="text-[11px] text-doc-text-muted text-center">v2.0</p>
      </div>
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setMobileOpen(true)} className="md:hidden fixed top-4 left-4 z-50 glass rounded-full p-2">
        <Bars3Icon className="w-5 h-5" style={{ color: 'var(--glow)' }} />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 md:hidden" style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
              onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              className="fixed top-0 left-0 w-[260px] h-full glass-deep z-50 md:hidden">
              <button type="button" onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 text-doc-text-muted">
                <XMarkIcon className="w-5 h-5" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside className="hidden md:flex flex-col w-[64px] md:w-[64px] lg:w-[230px] h-screen glass-deep flex-shrink-0 fixed left-0 top-0 z-40"
        style={{ borderRight: '1px solid rgba(0,180,216,0.10)' }}>
        {sidebarContent}
      </aside>

      {/* Document Viewer */}
      {viewingDoc && (
        <DocumentViewer
          docId={viewingDoc.id}
          filename={viewingDoc.filename}
          onClose={() => setViewingDoc(null)}
        />
      )}
    </>
  );
}

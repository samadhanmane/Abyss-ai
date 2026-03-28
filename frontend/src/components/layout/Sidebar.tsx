import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bars3Icon, XMarkIcon, PlusIcon, ChatBubbleLeftIcon, EyeIcon, TrashIcon } from '@heroicons/react/20/solid';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';
import type { UploadedFile } from '@/types/analysis';
import DocumentViewer from '@/components/doc/DocumentViewer';

const dotOpacity: Record<UploadedFile['type'], string> = {
  pdf: 'rgba(128,14,19,1.0)',
  xlsx: 'rgba(128,14,19,0.85)',
  csv: 'rgba(193,70,74,1.0)',
  docx: 'rgba(128,14,19,0.70)',
  txt: 'rgba(193,70,74,0.80)',
  image: 'rgba(164,22,26,0.80)',
  other: 'rgba(193,70,74,0.60)',
};

const statusDot: Record<string, string> = {
  uploaded: 'rgba(164,22,26,0.8)',
  processing: 'rgba(164,22,26,1)',
  indexed: 'rgba(128,14,19,1)',
  failed: 'rgba(229,115,115,1)',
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
  const deleteDoc = useAnalysisStore((s) => s.deleteDoc);
  const createConversation = useAnalysisStore((s) => s.createConversation);
  const selectConversation = useAnalysisStore((s) => s.selectConversation);
  const deleteConversation = useAnalysisStore((s) => s.deleteConversation);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<{ id: string; filename: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    addRealFiles(Array.from(fileList));
  };

  const sidebarContent = (
    <div className="flex flex-col h-full p-4 pt-6">
      <h1
        className="font-display font-semibold text-lg px-2 cursor-pointer"
        onClick={() => navigate('/projects')}
        style={{ color: '#E8ECF0', letterSpacing: '0.12em' }}
      >
        ABYSS
      </h1>

      {currentProject && (
        <p className="text-[11px] text-doc-text-secondary px-2 mt-1 truncate">{currentProject.name}</p>
      )}

      <div className="flex items-center gap-2 mt-[10px] px-2">
        <span
          className="w-[6px] h-[6px] rounded-full dot-pulse"
          style={{
            background: isLoading ? '#c1464a' : '#800e13',
            boxShadow: isLoading ? '0 0 0 3px rgba(164,22,26,0.25)' : '0 0 0 3px rgba(128,14,19,0.25)',
          }}
        />
        <span className="text-[11px] text-doc-text-muted">
          {isLoading ? 'Analysing' : 'Ready'}
        </span>
      </div>

      {/* Role badge */}
      {user?.role && (
        <button
          onClick={() => navigate('/role')}
          className="glass pressable rounded-full px-3 py-1 text-[10px] font-medium text-doc-text-muted mt-3 mx-2 text-left truncate"
        >
          Role: {user.role.replace(/_/g, ' ')}
        </button>
      )}

      {/* Stats mini cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-[6px] mt-4 px-2">
          {[
            { label: 'Docs', value: stats.documents, color: '#800e13' },
            { label: 'Chunks', value: stats.chunks, color: '#8b3a3e' },
            { label: 'Queries', value: stats.queries, color: '#c1464a' },
            { label: 'Conf.', value: `${stats.avg_confidence}%`, color: stats.avg_confidence > 60 ? '#800e13' : '#c1464a' },
          ].map((s) => (
            <div key={s.label} className="rounded-[10px] px-2 py-1.5" style={{ background: 'rgba(193,70,74,0.20)' }}>
              <p className="font-display font-semibold text-[14px]" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[9px] text-doc-text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-doc-text-muted mt-5 px-2">
        Documents
      </p>

      <div className="mt-2 space-y-[2px] flex-1 overflow-y-auto">
        {/* Backend documents */}
        {documents.map((d, i) => (
          <motion.div
            key={d.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="group flex items-center gap-2 px-[10px] py-2 rounded-[14px] hover:bg-[rgba(193,70,74,0.25)] transition-colors"
          >
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${d.status === 'processing' ? 'animate-pulse' : ''}`}
              style={{ background: statusDot[d.status] || '#8b3a3e' }}
            />
            <span
              className="text-[12px] text-doc-text truncate flex-1 min-w-0 cursor-pointer hover:underline"
              style={{ textDecorationColor: 'var(--teal)' }}
              onClick={() => setViewingDoc({ id: d.id, filename: d.filename })}
            >
              {d.filename}
            </span>
            {d.status === 'processing' && (
              <span className="text-[9px] text-[#c1464a] flex-shrink-0 animate-pulse">Processing…</span>
            )}
            <div className="flex items-center gap-[2px] flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setViewingDoc({ id: d.id, filename: d.filename })}
                className="p-[3px] rounded hover:bg-[var(--teal-15)]"
                title="View document"
              >
                <EyeIcon className="w-3 h-3" style={{ color: 'var(--teal)' }} />
              </button>
              <button
                onClick={async () => {
                  setDeletingId(d.id);
                  try { await deleteDoc(d.id); } finally { setDeletingId(null); }
                }}
                disabled={deletingId === d.id}
                className="p-[3px] rounded hover:bg-[rgba(229,115,115,0.12)]"
                title="Delete document"
              >
                <TrashIcon className="w-3 h-3" style={{ color: deletingId === d.id ? 'var(--text-muted)' : '#ba181b' }} />
              </button>
            </div>
          </motion.div>
        ))}

        {/* Pending uploads */}
        {files.map((f, i) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-2 px-[10px] py-2 rounded-[14px] hover:bg-[rgba(193,70,74,0.25)] transition-colors"
          >
            {f.status === 'uploading' ? (
              <span className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse" style={{ background: '#c1464a' }} />
            ) : (
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: dotOpacity[f.type] }} />
            )}
            <span className="text-[12px] text-doc-text truncate flex-1 min-w-0">{f.name}</span>
            <span className="text-[9px] ml-auto flex-shrink-0" style={{
              color: f.status === 'uploading' ? '#c1464a' : f.status === 'error' ? '#ef5350' : f.status === 'done' ? '#800e13' : 'var(--text-muted)',
            }}>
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
          className="glass pressable flex items-center gap-[6px] rounded-full px-[14px] py-[7px] text-xs font-medium border border-[rgba(128,14,19,0.28)] mt-3 w-fit"
          style={{ color: '#800e13' }}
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
                isActive ? 'bg-[rgba(128,14,19,0.18)]' : 'hover:bg-[rgba(193,70,74,0.20)]'
              }`}
            >
              <ChatBubbleLeftIcon
                className="w-3 h-3 flex-shrink-0 mt-[3px]"
                style={{ color: isActive ? '#800e13' : 'var(--text-muted)' }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-doc-text truncate leading-tight">{c.title}</p>
                <span className="text-[9px] text-doc-text-muted">
                  {c.query_count} {c.query_count === 1 ? 'query' : 'queries'}
                </span>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deleteConversation(c.id); }}
                className="p-[2px] rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[rgba(229,115,115,0.12)]"
                title="Delete branch"
              >
                <TrashIcon className="w-3 h-3" style={{ color: '#ba181b' }} />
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
          style={{ background: 'rgba(193,70,74,0.40)', color: 'var(--text-primary)' }}
        >
          ← Upload More
        </button>
        <button
          type="button"
          onClick={() => { reset(); navigate('/projects'); }}
          className="pressable w-full rounded-full py-[11px] font-display font-medium text-[13px] text-center"
          style={{ background: '#800e13', color: '#E8E0E1', boxShadow: 'var(--shadow-sm)' }}
        >
          New Analysis
        </button>
        <p className="text-[11px] text-doc-text-muted text-center">v2.0</p>
      </div>
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setMobileOpen(true)} className="lg:hidden fixed top-4 left-4 z-50 glass rounded-full p-2">
        <Bars3Icon className="w-5 h-5" style={{ color: '#800e13' }} />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 lg:hidden" style={{ background: 'rgba(44,44,44,0.10)', backdropFilter: 'blur(2px)' }}
              onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              className="fixed top-0 left-0 w-[260px] h-full glass-deep z-50 lg:hidden">
              <button type="button" onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 text-doc-text-muted">
                <XMarkIcon className="w-5 h-5" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside className="hidden lg:flex flex-col w-[220px] h-screen glass-deep flex-shrink-0 fixed left-0 top-0 z-40"
        style={{ borderRight: '1px solid var(--glass-border-soft)' }}>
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

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  apiListRequests,
  apiCreateRequest,
  apiUpdateRequest,
  apiDeleteRequest,
  apiImportRequestList,
  apiUploadDocumentWithMeta,
  apiGetMyRole,
  type RequestItem,
} from '@/api/client';
import { useAnalysisStore } from '@/store/analysisStore';
import { ContentSkeleton } from '@/components/ui/PageLoader';

const WS_TABS = [
  { value: '', label: 'All' },
  { value: 'legal', label: 'Legal' },
  { value: 'tax', label: 'Tax' },
  { value: 'commercial', label: 'Commercial' },
];

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  requested: { bg: 'rgba(230,184,0,0.08)', border: 'rgba(230,184,0,0.20)', text: 'var(--status-warning)' },
  uploaded: { bg: 'rgba(0,180,216,0.08)', border: 'rgba(0,180,216,0.20)', text: 'var(--glow)' },
  under_review: { bg: 'rgba(0,180,216,0.12)', border: 'rgba(0,180,216,0.25)', text: 'var(--ray)' },
  reviewed: { bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.20)', text: 'var(--status-success)' },
  approved: { bg: 'rgba(74,222,128,0.12)', border: 'rgba(74,222,128,0.25)', text: 'var(--status-success)' },
};

const PRIORITY_COLORS: Record<string, string> = {
  high: 'var(--status-error)',
  medium: 'var(--status-warning)',
  low: 'var(--glow)',
};

export default function RequestListSection() {
  const project = useAnalysisStore(s => s.currentProject);
  const [items, setItems] = useState<RequestItem[]>([]);
  const [wsFilter, setWsFilter] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ workstream: 'legal', audit_field: '', question: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState('');
  const [importError, setImportError] = useState(false);
  const [actionError, setActionError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const [myRole, setMyRole] = useState<string | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const isSellSide = myRole === 'sell_side';
  const isBuySide = myRole?.startsWith('buy_side');
  const isAdmin = myRole === 'admin';

  const load = useCallback(async () => {
    if (!project) return;
    const data = await apiListRequests(project.id);
    setItems(data);
  }, [project]);

  useEffect(() => {
    if (!project) { setPageLoading(false); return; }
    setPageLoading(true);
    setActionError('');
    load()
      .catch(err => setActionError(err instanceof Error ? err.message : 'Failed to load requests'))
      .finally(() => setPageLoading(false));
  }, [project?.id, load]);

  // Load role
  useEffect(() => {
    if (project) apiGetMyRole(project.id).then(r => setMyRole(r.role)).catch(() => {});
  }, [project?.id]);

  // Handle upload against a request item
  const handleUploadForRequest = async (e: React.ChangeEvent<HTMLInputElement>, requestItemId: string, ws: string) => {
    const file = e.target.files?.[0];
    if (!file || !project) return;
    setActionError('');
    setUploadingFor(requestItemId);
    try {
      await apiUploadDocumentWithMeta(project.id, file, { workstream: ws, requestItemId });
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingFor(null);
      e.target.value = '';
    }
  };

  const handleCreate = async () => {
    if (!project) return;
    if (!newItem.audit_field.trim() || !newItem.question.trim()) {
      setActionError('Audit field and question are required.');
      return;
    }
    setActionError('');
    setLoading(true);
    try {
      await apiCreateRequest({ project_id: project.id, ...newItem });
      setNewItem({ workstream: 'legal', audit_field: '', question: '', priority: 'medium' });
      setShowAdd(false);
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    setActionError('');
    try {
      await apiUpdateRequest(id, { status });
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    setActionError('');
    try {
      await apiDeleteRequest(id);
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete request');
    }
  };

  const handleImport = async () => {
    if (!project || !importText.trim()) return;
    setImporting(true);
    setImportResult('');
    setImportError(false);
    try {
      const r = await apiImportRequestList(project.id, importText.trim());
      setImportResult(`Imported ${r.imported} items`);
      setImportText('');
      setShowImport(false);
      await load();
      setTimeout(() => setImportResult(''), 3000);
    } catch (e) {
      setImportError(true);
      setImportResult(e instanceof Error ? e.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportText((ev.target?.result as string) || '');
      setShowImport(true);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const grouped = WS_TABS.filter(t => t.value).reduce((acc, t) => {
    acc[t.value] = items.filter(i => i.workstream === t.value);
    return acc;
  }, {} as Record<string, RequestItem[]>);

  const visibleItems = wsFilter ? (grouped[wsFilter] ?? []) : items;
  const total = items.length;
  const completed = items.filter(i => i.status === 'approved' || i.status === 'reviewed').length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="mt-8">
      <div className="flex items-center gap-[14px] mb-5">
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(0,180,216,0.25),transparent)' }} />
        <span style={{ fontFamily: 'DM Sans', fontWeight: 300, fontSize: 10, letterSpacing: '0.12em', color: 'var(--text-abyss)', textTransform: 'uppercase' }}>
          Request List {total > 0 && `· ${pct}% complete`}
        </span>
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(0,180,216,0.25),transparent)' }} />
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="h-[4px] rounded-full mb-4 max-w-[600px] mx-auto" style={{ background: 'rgba(0,180,216,0.08)' }}>
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--glow)', transition: 'width 0.3s' }} />
        </div>
      )}

      {/* Tabs + Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 max-w-[800px] mx-auto">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {WS_TABS.map(t => (
            <button
              type="button"
              key={t.value}
              onClick={() => setWsFilter(t.value)}
              className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium shrink-0 active:scale-95"
              style={{
                background: wsFilter === t.value ? 'rgba(0,180,216,0.12)' : 'transparent',
                border: wsFilter === t.value ? '1px solid rgba(0,180,216,0.25)' : '1px solid transparent',
                color: wsFilter === t.value ? 'var(--glow)' : 'var(--text-abyss)',
              }}
            >
              {t.label} {t.value && grouped[t.value] ? `(${grouped[t.value].length})` : t.value === '' ? `(${items.length})` : ''}
            </button>
          ))}
        </div>
        {!isSellSide && (
          <div className="flex gap-2">
            <input type="file" ref={fileInputRef} className="hidden" accept=".txt,.csv,.md" onChange={handleFileUpload} />
            <button
              type="button"
              onClick={() => setShowImport(v => !v)}
              className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium flex items-center gap-1"
              style={{ background: 'rgba(0,180,216,0.06)', border: '1px solid rgba(0,180,216,0.14)', color: 'var(--text-abyss)' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Import List
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(v => !v)}
              className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium flex items-center gap-1"
              style={{ background: 'rgba(0,180,216,0.10)', border: '1px solid rgba(0,180,216,0.20)', color: 'var(--glow)' }}
            >
              + Add Request
            </button>
          </div>
        )}
      </div>

      {actionError && (
        <div
          role="alert"
          className="max-w-[800px] mx-auto mb-3 rounded-xl px-4 py-2 text-[11px]"
          style={{ background: 'rgba(229,57,53,0.12)', border: '1px solid rgba(229,57,53,0.28)', color: 'var(--status-error)' }}
        >
          {actionError}
        </div>
      )}

      {/* Add form */}
      {showAdd && (
        <div className="glass rounded-2xl p-4 mb-4 max-w-[800px] mx-auto" style={{ border: '1px solid var(--glass-border)' }}>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-3">
            <select
              value={newItem.workstream}
              onChange={e => setNewItem({ ...newItem, workstream: e.target.value })}
              aria-label="Workstream"
              className="app-select rounded-lg px-3 py-2 text-[12px]"
            >
              <option value="legal">Legal</option>
              <option value="tax">Tax</option>
              <option value="commercial">Commercial</option>
            </select>
            <input
              value={newItem.audit_field}
              onChange={e => setNewItem({ ...newItem, audit_field: e.target.value })}
              placeholder="Audit field (e.g. VAT Returns)"
              aria-label="Audit field"
              className="app-input rounded-lg px-3 py-2 text-[12px]"
            />
            <input
              value={newItem.question}
              onChange={e => setNewItem({ ...newItem, question: e.target.value })}
              placeholder="What's needed?"
              aria-label="Request question"
              className="app-input rounded-lg px-3 py-2 text-[12px]"
            />
            <select
              value={newItem.priority}
              onChange={e => setNewItem({ ...newItem, priority: e.target.value })}
              aria-label="Priority"
              className="app-select rounded-lg px-3 py-2 text-[12px]"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreate}
              disabled={loading}
              className="btn-primary pressable rounded-lg px-4 py-1.5 text-[12px] font-medium"
            >
              {loading ? 'Adding...' : 'Add'}
            </button>
            <button type="button" onClick={() => setShowAdd(false)} className="text-[11px]" style={{ color: 'var(--text-abyss)' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Import form */}
      {showImport && (
        <div className="glass rounded-2xl p-4 mb-4 max-w-[800px] mx-auto" style={{ border: '1px solid var(--glass-border)' }}>
          <p className="text-[11px] mb-2" style={{ color: 'var(--text-mid)' }}>
            Paste or upload a request list. AI will parse it into structured items with workstream, audit field, and priority.
          </p>
          <textarea
            value={importText}
            onChange={e => setImportText(e.target.value)}
            placeholder={"1. Share Purchase Agreement\n2. All VAT returns for last 3 years\n3. Revenue breakdown by customer\n4. Employment contracts for key personnel\n..."}
            aria-label="Request list text"
            rows={6}
            className="app-input w-full rounded-lg px-3 py-2 text-[12px] resize-none mb-3"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleImport}
              disabled={importing || !importText.trim()}
              className="btn-primary pressable rounded-lg px-4 py-1.5 text-[12px] font-medium disabled:opacity-50"
            >
              {importing ? 'Parsing...' : `Import (${importText.trim().split('\n').filter(l => l.trim()).length} lines)`}
            </button>
            <button type="button" onClick={() => fileInputRef.current?.click()}
              className="text-[11px]" style={{ color: 'var(--glow)' }}>
              Upload .txt/.csv file
            </button>
            <button type="button" onClick={() => { setShowImport(false); setImportText(''); }}
              className="text-[11px]" style={{ color: 'var(--text-abyss)' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {importResult && (
        <p className="text-center text-[11px] mb-3" style={{ color: importError ? 'var(--status-error)' : 'var(--glow)' }}>
          {importResult}
        </p>
      )}

      {/* Loading state — only show when no items loaded yet */}
      {pageLoading && items.length === 0 && <ContentSkeleton rows={4} />}

      {/* Request items table */}
      <div className="max-w-[800px] mx-auto space-y-1.5">
        {!pageLoading && visibleItems.length === 0 && (
          <p className="text-center py-8 text-[13px]" style={{ color: 'var(--text-abyss)' }}>
            {items.length === 0 ? 'No requests yet. Click "Add Request" to create a DD request list.' : `No ${wsFilter} requests found.`}
          </p>
        )}
        {visibleItems.map(item => {
          const sc = STATUS_COLORS[item.status] || STATUS_COLORS.requested;
          return (
            <div key={item.id} className="glass rounded-xl px-4 py-3 flex items-center gap-3 group"
              style={{ border: '1px solid var(--glass-border)' }}>
              {/* Priority dot */}
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: PRIORITY_COLORS[item.priority] || 'var(--glow)' }} />

              {/* Workstream badge */}
              <span className="text-[9px] font-bold uppercase tracking-wide rounded px-1.5 py-[1px] shrink-0"
                style={{ background: 'rgba(0,180,216,0.08)', color: 'var(--text-abyss)', border: '1px solid rgba(0,180,216,0.12)' }}>
                {item.workstream}
              </span>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <span className="text-[12px] font-semibold" style={{ color: 'var(--text-bright)' }}>{item.audit_field}</span>
                <p className="text-[10px] truncate" style={{ color: 'var(--text-abyss)' }}>{item.question}</p>
              </div>

              {/* Doc count */}
              {item.doc_count > 0 && (
                <span className="text-[9px] shrink-0" style={{ color: 'var(--glow)' }}>{item.doc_count} doc{item.doc_count > 1 ? 's' : ''}</span>
              )}

              {/* Upload button — Sell Side + Admin */}
              {(isSellSide || isAdmin) && item.status === 'requested' && (
                <label className="pressable rounded-full px-2.5 py-[3px] text-[9px] font-medium cursor-pointer shrink-0 flex items-center gap-1"
                  style={{ background: 'rgba(74,222,128,0.10)', border: '1px solid rgba(74,222,128,0.20)', color: '#4ade80' }}>
                  {uploadingFor === item.id ? 'Uploading...' : (
                    <>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      Upload
                    </>
                  )}
                  <input type="file" className="hidden" onChange={e => handleUploadForRequest(e, item.id, item.workstream)} />
                </label>
              )}

              {/* Status dropdown — Buy Side + Admin can change status */}
              {(isBuySide || isAdmin) && (
                <select value={item.status}
                  onChange={e => handleStatusChange(item.id, e.target.value)}
                  className="rounded-full px-2 py-[3px] text-[9px] font-bold uppercase outline-none cursor-pointer shrink-0"
                  style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                  <option value="requested">Requested</option>
                  <option value="uploaded">Uploaded</option>
                  <option value="under_review">Under Review</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="approved">Approved</option>
                </select>
              )}

              {/* Sell Side sees status as read-only badge */}
              {isSellSide && (
                <span className="rounded-full px-2 py-[3px] text-[9px] font-bold uppercase shrink-0"
                  style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                  {item.status.replace(/_/g, ' ')}
                </span>
              )}

              {/* Delete — Buy Side + Admin only */}
              {!isSellSide && (
                <button
                  type="button"
                  aria-label={`Delete request ${item.audit_field}`}
                  onClick={() => handleDelete(item.id)}
                  className="md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 focus-visible:opacity-100 transition-opacity pressable p-1 rounded"
                  style={{ color: 'var(--text-abyss)' }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

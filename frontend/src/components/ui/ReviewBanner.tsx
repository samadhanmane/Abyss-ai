import { useState, useEffect } from 'react';
import { apiReviewQuery } from '@/api/client';

interface Props {
  /** Backend ID to call review API — pass queryId for Q&A */
  queryId?: string | null;
  /** Unique key for localStorage persistence (for non-query reviews) */
  storageKey?: string;
  /** Initial status */
  initialStatus?: string;
  /** Called when status changes */
  onStatusChange?: (status: string) => void;
}

export default function ReviewBanner({ queryId, storageKey, initialStatus = 'pending_review', onStatusChange }: Props) {
  const resolveStatus = () => {
    if (queryId && initialStatus && initialStatus !== 'pending_review') return initialStatus;
    if (storageKey) {
      const saved = localStorage.getItem(`review_${storageKey}`);
      if (saved) return saved;
    }
    return initialStatus || 'pending_review';
  };

  const [status, setStatus] = useState(resolveStatus);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  // Reset when storageKey / queryId / initialStatus changes
  useEffect(() => {
    setEditing(false);
    setEditText('');
    setActionError('');
    if (queryId && initialStatus && initialStatus !== 'pending_review') {
      setStatus(initialStatus);
      return;
    }
    if (storageKey) {
      const saved = localStorage.getItem(`review_${storageKey}`);
      setStatus(saved || initialStatus || 'pending_review');
      return;
    }
    setStatus(initialStatus || 'pending_review');
  }, [queryId, storageKey, initialStatus]);

  const handleAction = async (action: 'approve' | 'reject' | 'edit', edited?: string) => {
    setActionError('');
    setLoading(true);
    try {
      if (queryId) {
        await apiReviewQuery(queryId, action, edited);
      }
      const newStatus = action === 'edit' ? 'edited' : action === 'approve' ? 'approved' : 'rejected';
      setStatus(newStatus);
      setEditing(false);
      if (storageKey) {
        localStorage.setItem(`review_${storageKey}`, newStatus);
      }
      onStatusChange?.(newStatus);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update review');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'approved') {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 mt-2" style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.22)' }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--status-success)" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        <span className="text-[10px] font-medium" style={{ color: 'var(--status-success)' }}>Approved</span>
      </div>
    );
  }

  if (status === 'edited') {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 mt-2" style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.22)' }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        <span className="text-[10px] font-medium" style={{ color: 'var(--glow)' }}>Edited &amp; Approved</span>
      </div>
    );
  }

  if (status === 'rejected') {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 mt-2" style={{ background: 'rgba(229,57,53,0.08)', border: '1px solid rgba(229,57,53,0.22)' }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--status-error)" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
        <span className="text-[10px] font-medium" style={{ color: 'var(--status-error)' }}>Rejected</span>
      </div>
    );
  }

  return (
    <div className="rounded-xl px-3 py-2.5 mt-2" style={{ background: 'rgba(230,184,0,0.08)', border: '1px solid rgba(230,184,0,0.22)' }}>
      <div className="flex items-center gap-2 mb-2">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--status-warning)' }} />
        <span className="text-[10px] font-semibold" style={{ color: 'var(--status-warning)' }}>Pending Review</span>
        <span className="text-[9px]" style={{ color: 'var(--text-abyss)' }}>AI-generated — requires approval</span>
      </div>
      {actionError && (
        <p role="alert" className="text-[10px] mb-2" style={{ color: 'var(--status-error)' }}>{actionError}</p>
      )}
      {!editing ? (
        <div className="flex gap-1.5">
          <button type="button" onClick={() => handleAction('approve')} disabled={loading}
            className="pressable rounded-md px-2.5 py-1 text-[10px] font-medium"
            style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.24)', color: 'var(--status-success)' }}>
            {loading ? '...' : 'Approve'}
          </button>
          <button type="button" onClick={() => setEditing(true)}
            className="pressable rounded-md px-2.5 py-1 text-[10px] font-medium"
            style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.18)', color: 'var(--glow)' }}>
            Edit
          </button>
          <button type="button" onClick={() => handleAction('reject')} disabled={loading}
            className="pressable rounded-md px-2.5 py-1 text-[10px] font-medium"
            style={{ background: 'rgba(229,57,53,0.08)', border: '1px solid rgba(229,57,53,0.20)', color: 'var(--status-error)' }}>
            Reject
          </button>
        </div>
      ) : (
        <div>
          <textarea value={editText} onChange={e => setEditText(e.target.value)} rows={2}
            placeholder="Edit the AI output..."
            aria-label="Edited response text"
            className="app-input w-full rounded-lg px-3 py-2 text-[11px] resize-none mb-2" />
          <div className="flex gap-1.5">
            <button type="button" onClick={() => handleAction('edit', editText)} disabled={loading || !editText.trim()}
              className="btn-primary pressable rounded-md px-2.5 py-1 text-[10px] font-medium disabled:opacity-50">
              Save &amp; Approve
            </button>
            <button type="button" onClick={() => setEditing(false)} className="text-[10px]" style={{ color: 'var(--text-abyss)' }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore } from '@/store/analysisStore';
import { useDocViewer } from '@/hooks/useDocViewer';
import UploadZone from '@/components/upload/UploadZone';
import FileCard from '@/components/upload/FileCard';
import LinkInput from '@/components/upload/LinkInput';
import FinancialDataImport from '@/components/upload/FinancialDataImport';
import UploadProgress from '@/components/upload/UploadProgress';
import DocumentViewer from '@/components/doc/DocumentViewer';

export default function DataRoomPage() {
  const navigate = useNavigate();
  const project = useAnalysisStore(s => s.currentProject);
  const documents = useAnalysisStore(s => s.documents);
  const files = useAnalysisStore(s => s.files);
  const loadDocuments = useAnalysisStore(s => s.loadDocuments);
  const removeFile = useAnalysisStore(s => s.removeFile);
  const deleteDoc = useAnalysisStore(s => s.deleteDoc);
  const { isOpen, docId, filename, targetPage, highlightText, close } = useDocViewer();
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!project) { navigate('/projects'); return; }
    loadDocuments();
  }, [project?.id]);

  // Poll while processing
  useEffect(() => {
    const hasProcessing = documents.some(d => d.status === 'processing' || d.status === 'uploaded');
    if (hasProcessing && !pollRef.current) {
      pollRef.current = setInterval(loadDocuments, 3000);
    } else if (!hasProcessing && pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
      loadDocuments();
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [documents]);

  const statusDot: Record<string, string> = {
    uploaded: '#e6b800', processing: '#e6b800', indexed: '#4ade80', failed: '#ff6b6b',
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="font-display font-semibold text-[20px] mb-1" style={{ color: 'var(--text-bright)' }}>Data Room</h2>
      <p className="text-[12px] mb-6" style={{ color: 'var(--text-abyss)' }}>
        {documents.length} document{documents.length !== 1 ? 's' : ''} · Upload files, URLs, or import financial data
      </p>

      {/* Upload zone */}
      <UploadZone />

      {/* Pending file cards */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4 max-w-[640px] mx-auto">
          {files.map(f => <FileCard key={f.id} file={f} onRemove={() => removeFile(f.id)} />)}
        </div>
      )}

      {/* Link + Financial import */}
      <div className="mt-4 space-y-3">
        <LinkInput />
        <FinancialDataImport />
      </div>

      {/* Document list */}
      {documents.length > 0 && (
        <div className="mt-8">
          <p className="text-[10px] uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--text-abyss)' }}>
            Indexed Documents
          </p>
          <div className="space-y-1.5">
            {documents.map(d => (
              <div key={d.id} className="glass rounded-xl px-4 py-2.5 flex items-center gap-3 group"
                style={{ border: '1px solid var(--glass-border)' }}>
                <span className={`w-2 h-2 rounded-full shrink-0 ${d.status === 'processing' ? 'animate-pulse' : ''}`}
                  style={{ background: statusDot[d.status] || 'var(--glow)' }} />
                <span className="text-[12px] flex-1 min-w-0 truncate" style={{ color: 'var(--text-bright)' }}>{d.filename}</span>
                <span className="text-[9px] shrink-0" style={{ color: 'var(--text-abyss)' }}>
                  {d.workstream || 'general'}
                </span>
                {d.status === 'failed' && (
                  <span className="text-[9px] shrink-0" style={{ color: '#ff6b6b' }} title={d.error || ''}>Failed</span>
                )}
                {d.status === 'processing' && (
                  <span className="text-[9px] shrink-0 animate-pulse" style={{ color: '#e6b800' }}>Processing</span>
                )}
                {d.chunk_count != null && d.chunk_count > 0 && (
                  <span className="text-[9px] shrink-0" style={{ color: 'var(--glow)' }}>{d.chunk_count} chunks</span>
                )}
                <button onClick={() => deleteDoc(d.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity pressable p-1 rounded"
                  style={{ color: 'var(--text-abyss)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <UploadProgress />
      {isOpen && <DocumentViewer docId={docId} filename={filename} targetPage={targetPage} highlightText={highlightText} onClose={close} />}
    </div>
  );
}

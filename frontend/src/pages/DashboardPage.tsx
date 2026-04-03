import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore } from '@/store/analysisStore';
import { useDocViewer } from '@/hooks/useDocViewer';
import ReportSection from '@/components/report/ReportSection';
import AIDisclaimer from '@/components/ui/AIDisclaimer';
import ChatSection from '@/components/chat/ChatSection';
import PipelineTracker from '@/components/report/PipelineTracker';
import AnalysisSection from '@/components/analysis/AnalysisSection';
import DocumentViewer from '@/components/doc/DocumentViewer';
import UploadProgress from '@/components/upload/UploadProgress';

export default function DashboardPage() {
  const navigate = useNavigate();
  const result = useAnalysisStore((s) => s.result);
  const isLoading = useAnalysisStore((s) => s.isLoading);
  const runAnalysis = useAnalysisStore((s) => s.runAnalysis);
  const currentProject = useAnalysisStore((s) => s.currentProject);
  const currentQuery = useAnalysisStore((s) => s.currentQuery);
  const pipelineSteps = useAnalysisStore((s) => s.pipelineSteps);
  const documents = useAnalysisStore((s) => s.documents);
  const loadDocuments = useAnalysisStore((s) => s.loadDocuments);
  const loadStats = useAnalysisStore((s) => s.loadStats);
  const { isOpen, docId, filename, targetPage, highlightText, close } = useDocViewer();
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!currentProject) { navigate('/projects'); return; }
    runAnalysis();
  }, [currentProject?.id]);

  useEffect(() => {
    const hasProcessing = documents.some(d => d.status === 'processing' || d.status === 'uploaded');
    if (hasProcessing && !pollRef.current) {
      pollRef.current = setInterval(() => { loadDocuments(); loadStats(); }, 3000);
    } else if (!hasProcessing && pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
      loadDocuments(); loadStats();
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [documents]);

  return (
    <>
      <div className="max-w-5xl mx-auto">
        <ReportSection />
        <AnalysisSection />
        {pipelineSteps.length > 0 && <PipelineTracker steps={pipelineSteps} query={currentQuery} />}
        <ChatSection />
      </div>
      <div className="max-w-5xl mx-auto mt-8 mb-4">
        <AIDisclaimer />
      </div>
      <UploadProgress />
      {isOpen && (
        <DocumentViewer docId={docId} filename={filename} targetPage={targetPage} highlightText={highlightText} onClose={close} />
      )}
    </>
  );
}

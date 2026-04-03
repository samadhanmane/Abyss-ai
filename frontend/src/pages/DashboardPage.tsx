import { useEffect, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore } from '@/store/analysisStore';
import { useDocViewer } from '@/hooks/useDocViewer';
import { useSmartPoll } from '@/hooks/useSmartPoll';
import ReportSection from '@/components/report/ReportSection';
import AIDisclaimer from '@/components/ui/AIDisclaimer';
import ChatSection from '@/components/chat/ChatSection';
import PipelineTracker from '@/components/report/PipelineTracker';
import AnalysisSection from '@/components/analysis/AnalysisSection';
import DocumentViewer from '@/components/doc/DocumentViewer';
import UploadProgress from '@/components/upload/UploadProgress';
import { PageLoading } from '@/components/ui/PageLoader';

export default function DashboardPage() {
  const navigate = useNavigate();
  const currentProject = useAnalysisStore((s) => s.currentProject);
  const currentQuery = useAnalysisStore((s) => s.currentQuery);
  const pipelineSteps = useAnalysisStore((s) => s.pipelineSteps);
  const documents = useAnalysisStore((s) => s.documents);
  const runAnalysis = useAnalysisStore((s) => s.runAnalysis);
  const loadDocuments = useAnalysisStore((s) => s.loadDocuments);
  const loadStats = useAnalysisStore((s) => s.loadStats);
  const { isOpen, docId, filename, targetPage, highlightText, close } = useDocViewer();
  const [pageReady, setPageReady] = useState(false);

  const hasProcessing = documents.some(d => d.status === 'processing' || d.status === 'uploaded');

  useEffect(() => {
    if (!currentProject) { navigate('/projects'); return; }
    setPageReady(false);
    runAnalysis().finally(() => setPageReady(true));
  }, [currentProject?.id]);

  // Smart polling: only when docs are processing, with exponential backoff
  const pollCallback = useCallback(async () => {
    await loadDocuments();
    await loadStats();
  }, [loadDocuments, loadStats]);

  useSmartPoll(pollCallback, {
    enabled: hasProcessing,
    initialInterval: 2000,
    maxInterval: 30000,
  });

  if (!pageReady) return <PageLoading text="Loading Q&A..." />;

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

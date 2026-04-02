import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore } from '@/store/analysisStore';
import { useDocViewer } from '@/hooks/useDocViewer';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import ReportSection from '@/components/report/ReportSection';
import ChatSection from '@/components/chat/ChatSection';
import PipelineTracker from '@/components/report/PipelineTracker';
import AnalysisSection from '@/components/analysis/AnalysisSection';
import RequestListSection from '@/components/requestlist/RequestListSection';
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
  const files = useAnalysisStore((s) => s.files);
  const loadDocuments = useAnalysisStore((s) => s.loadDocuments);
  const loadStats = useAnalysisStore((s) => s.loadStats);
  const uploadAndProcess = useAnalysisStore((s) => s.uploadAndProcess);
  const { isOpen, docId, filename, targetPage, highlightText, close } = useDocViewer();
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initial load — always run when project changes
  useEffect(() => {
    if (!currentProject) {
      navigate('/projects');
      return;
    }
    // Upload any pending files from the upload page
    const pendingFiles = files.filter(f => f.status === 'ready');
    if (pendingFiles.length > 0) {
      uploadAndProcess();
    }
    // Always reload on project switch
    runAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProject?.id]);

  // Poll while documents are processing or files are uploading
  useEffect(() => {
    const hasProcessing = documents.some(d => d.status === 'processing' || d.status === 'uploaded');
    const hasUploading = files.some(f => f.status === 'uploading');
    const needsPoll = hasProcessing || hasUploading;

    if (needsPoll && !pollRef.current) {
      pollRef.current = setInterval(() => {
        loadDocuments();
        loadStats();
      }, 2000);
    } else if (!needsPoll && pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
      // Final refresh when processing completes
      loadDocuments();
      loadStats();
    }
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [documents, files, loadDocuments, loadStats]);

  return (
    <>
      <div className="min-h-screen relative" style={{ position: 'relative', zIndex: 1 }}>
        <Sidebar />

        <div className="relative z-10 ml-0 lg:ml-[230px]">
          <TopBar />
          <main className="p-3 md:p-7">
            <div className="max-w-5xl mx-auto">
              <ReportSection />
              <RequestListSection />
              <AnalysisSection />
              {pipelineSteps.length > 0 && <PipelineTracker steps={pipelineSteps} query={currentQuery} />}
              <ChatSection />
            </div>
          </main>
        </div>

      <UploadProgress />

      {/* Global document viewer triggered by citations */}
      {isOpen && (
        <DocumentViewer
          docId={docId}
          filename={filename}
          targetPage={targetPage}
          highlightText={highlightText}
          onClose={close}
        />
      )}
      </div>
    </>
  );
}

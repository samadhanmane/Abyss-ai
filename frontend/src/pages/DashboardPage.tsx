import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAnalysisStore } from '@/store/analysisStore';
import { useDocViewer } from '@/hooks/useDocViewer';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import ReportSection from '@/components/report/ReportSection';
import ChatSection from '@/components/chat/ChatSection';
import PipelineTracker from '@/components/report/PipelineTracker';
import DocumentViewer from '@/components/doc/DocumentViewer';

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

  // Initial load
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
    if (!result && !isLoading) {
      runAnalysis();
    }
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
    <div className="min-h-screen relative">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute rounded-full float-anim" style={{ width: 380, height: 380, top: -100, left: -100, background: 'radial-gradient(circle, rgba(164,22,26,0.08), transparent 70%)', filter: 'blur(48px)', animationDuration: '3.2s' }} />
        <div className="absolute rounded-full float-anim-slow" style={{ width: 320, height: 320, bottom: -80, right: -80, background: 'radial-gradient(circle, rgba(164,22,26,0.04), transparent 70%)', filter: 'blur(40px)', animationDelay: '1.2s' }} />
        <div className="absolute rounded-full float-anim-xslow" style={{ width: 220, height: 220, top: '38%', left: '58%', background: 'radial-gradient(circle, rgba(164,22,26,0.05), transparent 70%)', filter: 'blur(32px)', animationDelay: '2.5s' }} />
      </div>

      <Sidebar />

      <div className="lg:ml-[220px] relative z-10">
        <TopBar />
        <main className="px-5 md:px-7 py-7 max-w-5xl mx-auto">
          <ReportSection />
          {pipelineSteps.length > 0 && <PipelineTracker steps={pipelineSteps} query={currentQuery} />}
          <ChatSection />
        </main>
      </div>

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
  );
}

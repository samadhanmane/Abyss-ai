import { useState, useRef } from 'react';
import { PaperClipIcon, ArrowUpIcon } from '@heroicons/react/20/solid';
import { useAnalysisStore } from '@/store/analysisStore';

export default function ChatInput() {
  const [text, setText] = useState('');
  const sendMessage = useAnalysisStore((s) => s.sendMessage);
  const isChatLoading = useAnalysisStore((s) => s.isChatLoading);
  const addRealFiles = useAnalysisStore((s) => s.addRealFiles);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed || isChatLoading) return;
    sendMessage(trimmed);
    setText('');
  };

  const handleAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addRealFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className="sticky bottom-6 z-20">
      <div
        className="glass-deep rounded-full px-5 py-[10px] flex items-center gap-[10px]"
        style={{ boxShadow: 'var(--shadow-lg)', border: '1px solid rgba(128,14,19,0.30)' }}
      >
        <button type="button" onClick={() => fileRef.current?.click()} className="text-doc-text-muted hover:text-doc-teal transition-colors">
          <PaperClipIcon className="w-[18px] h-[18px]" />
        </button>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={handleAttach} />
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSubmit(); } }}
          placeholder="Ask a due diligence question..."
          className="flex-1 bg-transparent outline-none text-sm text-doc-text placeholder:text-doc-text-muted"
          disabled={isChatLoading}
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isChatLoading || !text.trim()}
          className="pressable rounded-full w-9 h-9 flex items-center justify-center flex-shrink-0 disabled:opacity-40"
          style={{ background: '#a4161a', boxShadow: '0 4px 14px rgba(164,22,26,0.35)' }}
        >
          <ArrowUpIcon className="w-4 h-4" style={{ color: '#E8E0E1' }} />
        </button>
      </div>
    </div>
  );
}

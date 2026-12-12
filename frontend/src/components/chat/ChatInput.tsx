import { useState, useRef } from 'react';
import { PaperClipIcon, ArrowUpIcon } from '@heroicons/react/20/solid';
import { useAnalysisStore } from '@/store/analysisStore';

export default function ChatInput() {
  const [text, setText] = useState('');
  const sendMessage = useAnalysisStore((s) => s.sendMessage);
  const isChatLoading = useAnalysisStore((s) => s.isChatLoading);
  const addRealFiles = useAnalysisStore((s) => s.addRealFiles);
  const fileRef = useRef<HTMLInputElement>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed || isChatLoading) return;
    sendMessage(trimmed);
    setText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addRealFiles(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  return (
    <div className="sticky bottom-6 z-20">
      <div
        className="glass-bright flex items-center gap-[10px]"
        style={{
          borderRadius: 999,
          padding: '10px 12px 10px 20px',
          boxShadow: '0 0 28px rgba(0,180,216,0.14), var(--shadow-lg)',
          border: '1px solid rgba(0,180,216,0.28)',
        }}
      >
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          aria-label="Attach documents"
          title="Attach documents"
          className="transition-colors"
          style={{ color: 'var(--text-abyss)' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--glow)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-abyss)'; }}
        >
          <PaperClipIcon className="w-[18px] h-[18px]" />
        </button>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={handleAttach} />
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            const next = Math.min(el.scrollHeight, 4 * 24);
            el.style.height = `${next}px`;
          }}
          placeholder="Send a query to the deep..."
          aria-label="Ask a due diligence question"
          rows={1}
          className="flex-1 bg-transparent outline-none resize-none overflow-hidden"
          style={{ fontFamily: 'DM Sans', fontWeight: 400, fontSize: 14, color: 'var(--text-bright)' }}
          disabled={isChatLoading}
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isChatLoading || !text.trim()}
          aria-label="Send query"
          title="Send query"
          className="btn-primary pressable rounded-full w-9 h-9 flex items-center justify-center flex-shrink-0 disabled:opacity-40"
        >
          <ArrowUpIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

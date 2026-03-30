import { useEffect, useRef } from 'react';
import { useAnalysisStore } from '@/store/analysisStore';
import ChatMessageComp from './ChatMessage';
import ChatInput from './ChatInput';

export default function ChatSection() {
  const messages = useAnalysisStore((s) => s.messages);
  const isChatLoading = useAnalysisStore((s) => s.isChatLoading);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  return (
    <div>
      {/* Divider */}
      <div className="flex items-center gap-[14px] mt-9 mb-7 max-w-[700px] mx-auto">
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(0,180,216,0.25),transparent)' }} />
        <span
          className="whitespace-nowrap"
          style={{
            fontFamily: 'DM Sans',
            fontWeight: 300,
            fontSize: 10,
            letterSpacing: '0.12em',
            color: 'var(--text-abyss)',
            textTransform: 'uppercase',
          }}
        >
          SURFACE QUERIES
        </span>
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(0,180,216,0.25),transparent)' }} />
      </div>

      {/* Messages */}
      <div className="max-w-[780px] mx-auto flex flex-col gap-[18px] pb-[100px]">
        {messages.map((msg) => (
          <ChatMessageComp key={msg.id} message={msg} />
        ))}

        {isChatLoading && (
          <div className="flex justify-start">
            <div className="glass rounded-[4px_18px_18px_18px] px-4 py-3 flex items-center gap-[5px]">
              <span className="w-[7px] h-[7px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
              <span className="w-[7px] h-[7px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
              <span className="w-[7px] h-[7px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="max-w-[780px] mx-auto">
        <ChatInput />
      </div>
    </div>
  );
}

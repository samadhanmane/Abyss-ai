import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPlanningChat } from '@/api/client';
import { useAnalysisStore } from '@/store/analysisStore';
import ReactMarkdown from 'react-markdown';

interface Msg { role: 'user' | 'assistant'; content: string; itemsCreated?: number }

export default function PlanningPage() {
  const navigate = useNavigate();
  const project = useAnalysisStore(s => s.currentProject);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (!project) navigate('/projects'); }, [project?.id]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text: string) => {
    if (!project || !text.trim()) return;
    const userMsg: Msg = { role: 'user', content: text.trim() };
    const history = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const r = await apiPlanningChat(project.id, text.trim(), history.slice(0, -1));
      setMessages(prev => [...prev, { role: 'assistant', content: r.response, itemsCreated: r.items_created }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${e instanceof Error ? e.message : 'Failed'}` }]);
    } finally { setLoading(false); }
  };

  const startPlanning = () => {
    setStarted(true);
    send('Start the audit planning. Analyze my project profile and ask me risk questions to build a tailored DD request list.');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="font-display font-semibold text-[20px] mb-1" style={{ color: 'var(--text-bright)' }}>Audit Planning</h2>
      <p className="text-[12px] mb-6" style={{ color: 'var(--text-abyss)' }}>
        Interactive dialog — AI asks risk questions based on your project, then generates a tailored request list.
      </p>

      {!started ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.15)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="1.5" strokeLinecap="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
          </div>
          <p className="text-[14px] font-medium mb-2" style={{ color: 'var(--text-bright)' }}>Start Planning</p>
          <p className="text-[12px] max-w-md mx-auto mb-6" style={{ color: 'var(--text-abyss)' }}>
            The AI will analyze your project profile ({project?.company_name || project?.name}, {project?.industry || 'N/A'}, {(project as any)?.deal_type?.replace(/_/g, ' ') || 'N/A'}) and ask targeted risk questions to build your DD request list.
          </p>
          <button onClick={startPlanning}
            className="pressable rounded-xl px-6 py-3 text-[13px] font-medium"
            style={{ background: 'var(--glow)', color: 'var(--abyss)' }}>
            Begin Audit Planning
          </button>
        </div>
      ) : (
        <>
          {/* Messages */}
          <div className="space-y-3 pb-24">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
                <div className={m.role === 'user'
                  ? 'max-w-[70%] rounded-[18px_18px_4px_18px] px-4 py-2.5'
                  : 'glass rounded-[4px_18px_18px_18px] px-4 py-3 max-w-[80%]'}
                  style={m.role === 'user'
                    ? { background: 'rgba(0,180,216,0.14)', border: '1px solid rgba(0,180,216,0.30)', color: 'var(--text-bright)' }
                    : {}}>
                  <div style={{ fontFamily: 'DM Sans', fontSize: 13, color: m.role === 'user' ? 'var(--text-bright)' : 'var(--text-mid)', lineHeight: 1.6 }}>
                    <ReactMarkdown components={{
                      p: ({ children }) => <p style={{ margin: '4px 0' }}>{children}</p>,
                      strong: ({ children }) => <strong style={{ color: 'var(--text-bright)' }}>{children}</strong>,
                      li: ({ children }) => <li style={{ marginBottom: 2 }}>{children}</li>,
                    }}>{m.content}</ReactMarkdown>
                  </div>
                  {m.itemsCreated && m.itemsCreated > 0 && (
                    <div className="mt-2 flex items-center gap-2 rounded-lg px-3 py-1.5"
                      style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.15)' }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                      <span className="text-[10px] font-medium" style={{ color: '#4ade80' }}>
                        {m.itemsCreated} request items created → <button onClick={() => navigate('/requests')} className="underline">View Request List</button>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="glass rounded-[4px_18px_18px_18px] px-4 py-3 inline-flex items-center gap-2" style={{ maxWidth: '80%' }}>
                <span className="w-[6px] h-[6px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
                <span className="w-[6px] h-[6px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
                <span className="w-[6px] h-[6px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="fixed bottom-6 left-0 right-0 z-20 px-4">
            <div className="max-w-3xl mx-auto">
              <div className="glass-bright rounded-full px-5 py-2.5 flex items-center gap-3"
                style={{ border: '1px solid rgba(0,180,216,0.25)', boxShadow: 'var(--shadow-lift)' }}>
                <input value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !loading && send(input)}
                  placeholder="Answer the question or type 'generate the request list'..."
                  disabled={loading}
                  className="flex-1 bg-transparent outline-none text-[13px]"
                  style={{ color: 'var(--text-bright)', fontFamily: 'DM Sans' }} />
                <button onClick={() => send(input)} disabled={loading || !input.trim()}
                  className="pressable rounded-full w-8 h-8 flex items-center justify-center shrink-0"
                  style={{ background: 'var(--glow)', color: 'var(--abyss)', opacity: loading || !input.trim() ? 0.4 : 1 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

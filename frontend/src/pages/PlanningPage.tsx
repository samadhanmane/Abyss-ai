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

  const questionCount = messages.filter(m => m.role === 'assistant').length;
  const hasGenerated = messages.some(m => m.itemsCreated && m.itemsCreated > 0);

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
    send('Begin. You have my project profile — start with your first risk question.');
  };

  // Separate messages into Q&A pairs for step display
  const steps: Array<{ question: Msg; answer?: Msg; stepNum: number }> = [];
  let stepNum = 0;
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (m.role === 'assistant') {
      stepNum++;
      const prevUser = i > 0 && messages[i - 1].role === 'user' ? messages[i - 1] : undefined;
      steps.push({ question: m, answer: prevUser, stepNum });
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="font-display font-semibold text-[20px]" style={{ color: 'var(--text-bright)' }}>Audit Planning</h2>
          <p className="text-[12px]" style={{ color: 'var(--text-abyss)' }}>
            {project?.company_name || project?.name} · {project?.industry || 'N/A'} · {(project as any)?.deal_type?.replace(/_/g, ' ') || 'N/A'}
          </p>
        </div>
        {started && !hasGenerated && (
          <div className="flex items-center gap-2">
            {/* Progress indicator */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="w-2 h-2 rounded-full transition-all" style={{
                  background: n <= questionCount ? 'var(--glow)' : 'rgba(0,180,216,0.15)',
                  boxShadow: n <= questionCount ? '0 0 6px rgba(0,180,216,0.4)' : 'none',
                }} />
              ))}
            </div>
            <span className="text-[10px]" style={{ color: 'var(--text-abyss)' }}>
              {questionCount}/6 questions
            </span>
          </div>
        )}
      </div>

      {!started ? (
        /* ── Start Screen ── */
        <div className="glass-deep rounded-2xl p-8 text-center" style={{ border: '1px solid var(--glass-border)' }}>
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.15)' }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="1.5" strokeLinecap="round">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
              <path d="M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
              <path d="M9 14l2 2 4-4"/>
            </svg>
          </div>
          <h3 className="font-display font-semibold text-[18px] mb-2" style={{ color: 'var(--text-bright)' }}>
            Begin Audit Planning
          </h3>
          <p className="text-[13px] max-w-md mx-auto mb-3" style={{ color: 'var(--text-mid)', lineHeight: 1.7 }}>
            The AI advisor will analyze your project profile and ask 4-6 targeted risk questions specific to your deal.
            Based on your answers, it generates a tailored DD request list.
          </p>
          <div className="flex items-center justify-center gap-6 mb-6 text-[11px]" style={{ color: 'var(--text-abyss)' }}>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--glow)' }} />
              Risk Assessment
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--ray)' }} />
              Tailored Questions
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#4ade80' }} />
              Auto-Generate List
            </span>
          </div>
          <button onClick={startPlanning}
            className="pressable rounded-xl px-8 py-3 text-[14px] font-semibold active:scale-95"
            style={{ background: 'var(--glow)', color: 'var(--abyss)', boxShadow: '0 0 20px rgba(0,180,216,0.25)' }}>
            Start Risk Assessment
          </button>
        </div>
      ) : (
        <>
          {/* ── Steps ── */}
          <div className="space-y-4 pb-28">
            {steps.map((step, i) => (
              <div key={i} className="glass rounded-2xl overflow-hidden" style={{ border: '1px solid var(--glass-border)' }}>
                {/* Step header */}
                <div className="px-5 py-3 flex items-center gap-3" style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,180,216,0.03)' }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                    style={{ background: step.question.itemsCreated ? 'rgba(74,222,128,0.15)' : 'rgba(0,180,216,0.12)', color: step.question.itemsCreated ? '#4ade80' : 'var(--glow)', border: `1px solid ${step.question.itemsCreated ? 'rgba(74,222,128,0.30)' : 'rgba(0,180,216,0.25)'}` }}>
                    {step.question.itemsCreated ? '✓' : step.stepNum}
                  </div>
                  <span className="text-[11px] font-medium" style={{ color: step.question.itemsCreated ? '#4ade80' : 'var(--text-mid)' }}>
                    {step.question.itemsCreated ? 'Request List Generated' : `Risk Question ${step.stepNum}`}
                  </span>
                </div>

                {/* AI content */}
                <div className="px-5 py-4">
                  <div className="prose-planning text-[13px] leading-relaxed" style={{ color: 'var(--text-mid)' }}>
                    <ReactMarkdown components={{
                      p: ({ children }) => <p style={{ margin: '6px 0', lineHeight: 1.7 }}>{children}</p>,
                      strong: ({ children }) => <strong style={{ color: 'var(--text-bright)', fontWeight: 600 }}>{children}</strong>,
                      em: ({ children }) => <em style={{ color: 'var(--text-mid)', fontStyle: 'italic' }}>{children}</em>,
                      ul: ({ children }) => <ul style={{ margin: '8px 0', paddingLeft: 20 }}>{children}</ul>,
                      ol: ({ children }) => <ol style={{ margin: '8px 0', paddingLeft: 20 }}>{children}</ol>,
                      li: ({ children }) => <li style={{ marginBottom: 4, lineHeight: 1.6, color: 'var(--text-mid)' }}>{children}</li>,
                      h1: ({ children }) => <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-bright)', margin: '12px 0 6px' }}>{children}</h3>,
                      h2: ({ children }) => <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-bright)', margin: '10px 0 4px' }}>{children}</h3>,
                      h3: ({ children }) => <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-bright)', margin: '8px 0 4px' }}>{children}</h4>,
                      code: ({ children }) => <code style={{ background: 'rgba(0,180,216,0.08)', padding: '1px 6px', borderRadius: 4, fontSize: 12, color: 'var(--glow)' }}>{children}</code>,
                      blockquote: ({ children }) => <blockquote style={{ borderLeft: '3px solid var(--glow)', paddingLeft: 14, margin: '10px 0', color: 'var(--text-mid)', opacity: 0.9 }}>{children}</blockquote>,
                    }}>{step.question.content}</ReactMarkdown>
                  </div>

                  {/* Items created badge */}
                  {step.question.itemsCreated && step.question.itemsCreated > 0 && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3"
                      style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)' }}>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                        style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                      <div>
                        <p className="text-[13px] font-medium" style={{ color: '#4ade80' }}>
                          {step.question.itemsCreated} request items created
                        </p>
                        <button onClick={() => navigate('/requests')} className="text-[11px] underline underline-offset-2" style={{ color: 'var(--glow)' }}>
                          View Request List →
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* User's answer (if exists) */}
                {step.answer && (
                  <div className="px-5 py-3 flex items-start gap-3" style={{ borderTop: '1px solid var(--glass-border)', background: 'rgba(0,180,216,0.04)' }}>
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: 'rgba(0,180,216,0.12)', border: '1px solid rgba(0,180,216,0.25)' }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wide mb-1" style={{ color: 'var(--text-abyss)' }}>Your Response</p>
                      <p className="text-[13px]" style={{ color: 'var(--text-bright)', lineHeight: 1.6 }}>{step.answer.content}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Pending user response (last message was user, waiting for AI) */}
            {messages.length > 0 && messages[messages.length - 1].role === 'user' && !loading && (
              <div className="glass rounded-xl px-5 py-3 flex items-center gap-3" style={{ border: '1px solid var(--glass-border)', background: 'rgba(0,180,216,0.04)' }}>
                <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(0,180,216,0.12)' }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                </div>
                <p className="text-[13px]" style={{ color: 'var(--text-bright)' }}>{messages[messages.length - 1].content}</p>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="glass rounded-2xl px-5 py-5 flex items-center gap-3" style={{ border: '1px solid var(--glass-border)' }}>
                <div className="flex items-center gap-1.5">
                  <span className="w-[6px] h-[6px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
                  <span className="w-[6px] h-[6px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
                  <span className="w-[6px] h-[6px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
                </div>
                <span className="text-[12px]" style={{ color: 'var(--text-abyss)' }}>Analyzing risk factors...</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* ── Input Bar ── */}
          {!hasGenerated && (
            <div className="fixed bottom-0 left-0 right-0 z-20 lg:ml-[220px]">
              <div className="max-w-3xl mx-auto px-4 pb-5 pt-3" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.8) 30%)' }}>
                <div className="glass-deep rounded-2xl px-4 py-3 flex items-center gap-3"
                  style={{ border: '1px solid rgba(0,180,216,0.20)', boxShadow: 'var(--shadow-lift)' }}>
                  <input value={input} onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !loading && send(input)}
                    placeholder={questionCount >= 4 ? "Answer or type 'generate the request list'..." : "Type your answer..."}
                    disabled={loading}
                    className="flex-1 bg-transparent outline-none text-[13px]"
                    style={{ color: 'var(--text-bright)', fontFamily: 'DM Sans' }} />
                  {questionCount >= 4 && (
                    <button onClick={() => send('Generate the request list now.')}
                      disabled={loading}
                      className="pressable rounded-xl px-3 py-1.5 text-[11px] font-medium shrink-0 active:scale-95 hidden sm:block"
                      style={{ background: 'rgba(74,222,128,0.10)', border: '1px solid rgba(74,222,128,0.20)', color: '#4ade80' }}>
                      Generate List
                    </button>
                  )}
                  <button onClick={() => send(input)} disabled={loading || !input.trim()}
                    className="pressable rounded-full w-9 h-9 flex items-center justify-center shrink-0 active:scale-95"
                    style={{ background: 'var(--glow)', color: 'var(--abyss)', opacity: loading || !input.trim() ? 0.4 : 1 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Completed state — no more input */}
          {hasGenerated && (
            <div className="text-center pb-8">
              <button onClick={() => navigate('/requests')}
                className="pressable rounded-xl px-6 py-3 text-[13px] font-semibold active:scale-95"
                style={{ background: 'var(--glow)', color: 'var(--abyss)', boxShadow: '0 0 20px rgba(0,180,216,0.25)' }}>
                View Request List →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import { create } from 'zustand';
import type { UploadedFile, ChatMessage, AnalysisResult } from '@/types/analysis';
import {
  apiLogin, apiRegister, apiMe, apiUpdateRole,
  apiListProjects, apiCreateProject,
  apiUploadDocument, apiProcessDocument, apiListDocuments, apiDeleteDocument,
  apiSubmitQuery, apiListQueries,
  apiListConversations, apiCreateConversation, apiDeleteConversation, apiListConversationQueries,
  apiProjectStats, apiProjectInsights,
  type Project, type DocInfo, type QueryResult, type QuerySummary, type ProjectStats, type PipelineStep,
  type ConversationInfo, type ProjectInsights,
} from '@/api/client';

/* ── Auth Store ─────────────────────────────────────── */

interface AuthStore {
  user: { id: string; email: string; name: string; role: string } | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateRole: (role: string) => Promise<void>;
  loadUser: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('aidd_token'),
  login: async (email, password) => {
    const r = await apiLogin(email, password);
    localStorage.setItem('aidd_token', r.token);
    set({ user: r.user, isAuthenticated: true });
  },
  register: async (name, email, password) => {
    const r = await apiRegister(name, email, password);
    localStorage.setItem('aidd_token', r.token);
    set({ user: r.user, isAuthenticated: true });
  },
  updateRole: async (role) => {
    await apiUpdateRole(role);
    const u = get().user;
    if (u) set({ user: { ...u, role } });
  },
  loadUser: async () => {
    try {
      const u = await apiMe();
      set({ user: u, isAuthenticated: true });
    } catch {
      localStorage.removeItem('aidd_token');
      set({ user: null, isAuthenticated: false });
    }
  },
  logout: () => {
    localStorage.removeItem('aidd_token');
    set({ user: null, isAuthenticated: false });
  },
}));

/* ── Main Analysis Store ────────────────────────────── */

interface AnalysisStore {
  files: UploadedFile[];
  realFiles: Map<string, File>;
  addFiles: (f: UploadedFile[]) => void;
  addRealFiles: (f: File[]) => void;
  removeFile: (id: string) => void;

  currentProject: Project | null;
  projects: Project[];
  loadProjects: () => Promise<void>;
  createProject: (name: string, company?: string, industry?: string) => Promise<Project>;
  selectProject: (p: Project) => void;

  documents: DocInfo[];
  loadDocuments: () => Promise<void>;
  uploadAndProcess: () => Promise<void>;
  processDoc: (id: string) => Promise<void>;
  deleteDoc: (id: string) => Promise<void>;

  stats: ProjectStats | null;
  loadStats: () => Promise<void>;

  result: AnalysisResult | null;
  isLoading: boolean;
  runAnalysis: () => Promise<void>;

  conversations: ConversationInfo[];
  currentConversation: ConversationInfo | null;
  loadConversations: () => Promise<void>;
  createConversation: (title?: string) => Promise<void>;
  selectConversation: (c: ConversationInfo) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;

  queryHistory: QuerySummary[];
  currentQuery: QueryResult | null;
  pipelineSteps: PipelineStep[];
  loadQueryHistory: () => Promise<void>;

  messages: ChatMessage[];
  isChatLoading: boolean;
  sendMessage: (text: string) => Promise<void>;

  openGraphs: Record<string, boolean>;
  toggleGraph: (id: string) => void;

  reset: () => void;
}

let _uploading = false; // guard against concurrent uploadAndProcess calls

export const useAnalysisStore = create<AnalysisStore>((set, get) => ({
  files: [], realFiles: new Map(),
  currentProject: null, projects: [],
  documents: [], stats: null,
  result: null, isLoading: false,
  conversations: [], currentConversation: null,
  queryHistory: [], currentQuery: null, pipelineSteps: [],
  messages: [], isChatLoading: false,
  openGraphs: {},

  addFiles: (f) => set((s) => ({ files: [...s.files, ...f] })),
  addRealFiles: (files) => {
    const mapped: UploadedFile[] = [];
    const rm = new Map(get().realFiles);
    for (const f of files) {
      const id = crypto.randomUUID();
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      let t: UploadedFile['type'] = 'other';
      if (ext === 'pdf') t = 'pdf';
      else if (['doc','docx'].includes(ext)) t = 'docx';
      else if (['xls','xlsx'].includes(ext)) t = 'xlsx';
      else if (ext === 'csv') t = 'csv';
      else if (ext === 'txt') t = 'txt';
      else if (['jpg','jpeg','png','gif','tiff','webp'].includes(ext)) t = 'image';
      mapped.push({ id, name: f.name, size: f.size, type: t, status: 'ready' });
      rm.set(id, f);
    }
    set((s) => ({ files: [...s.files, ...mapped], realFiles: rm }));
    // Auto-upload if a project is already selected (e.g. adding files from dashboard sidebar)
    if (get().currentProject) {
      get().uploadAndProcess();
    }
  },
  removeFile: (id) => set((s) => {
    const rm = new Map(s.realFiles);
    rm.delete(id);
    return { files: s.files.filter(f => f.id !== id), realFiles: rm };
  }),

  loadProjects: async () => { set({ projects: await apiListProjects() }); },
  createProject: async (name, company, industry) => {
    const p = await apiCreateProject({ name, company_name: company, industry });
    set((s) => ({ projects: [p, ...s.projects], currentProject: p }));
    return p;
  },
  selectProject: (p) => set({
    currentProject: p,
    // Clear project-specific state when switching
    result: null, messages: [], queryHistory: [], currentQuery: null,
    pipelineSteps: [], stats: null, documents: [], files: [], realFiles: new Map(),
    conversations: [], currentConversation: null,
  }),

  loadDocuments: async () => {
    const p = get().currentProject;
    if (p) set({ documents: await apiListDocuments(p.id) });
  },

  uploadAndProcess: async () => {
    if (_uploading) return;
    const proj = get().currentProject;
    if (!proj) return;
    const filesToUpload = get().files.filter(f => f.status === 'ready');
    if (filesToUpload.length === 0) return;

    _uploading = true;
    try {
      // Upload all files in parallel, fire-and-forget processing (backend runs it in background)
      const uploads = filesToUpload.map(async (f) => {
        const real = get().realFiles.get(f.id);
        if (!real) return;
        set(s => ({ files: s.files.map(x => x.id === f.id ? { ...x, status: 'uploading' as const } : x) }));
        try {
          const r = await apiUploadDocument(proj.id, real);
          // Trigger processing — returns immediately, backend processes in background
          apiProcessDocument(r.id).catch(() => {});
          set(s => ({ files: s.files.map(x => x.id === f.id ? { ...x, status: 'done' as const } : x) }));
        } catch {
          set(s => ({ files: s.files.map(x => x.id === f.id ? { ...x, status: 'error' as const } : x) }));
        }
      });
      await Promise.all(uploads);

      // Clear completed files, keep failed ones for retry
      set(s => {
        const remaining = s.files.filter(f => f.status !== 'done');
        const rm = new Map(s.realFiles);
        for (const f of s.files) {
          if (f.status === 'done') rm.delete(f.id);
        }
        return { files: remaining, realFiles: rm };
      });
      await get().loadDocuments();
    } finally {
      _uploading = false;
    }
  },

  processDoc: async (id) => { await apiProcessDocument(id); await get().loadDocuments(); },
  deleteDoc: async (id) => {
    await apiDeleteDocument(id);
    await get().loadDocuments();
    await get().loadStats();
  },

  loadConversations: async () => {
    const p = get().currentProject;
    if (p) set({ conversations: await apiListConversations(p.id) });
  },

  createConversation: async (title) => {
    const p = get().currentProject;
    if (!p) return;
    const c = await apiCreateConversation(p.id, title);
    const convo: ConversationInfo = { ...c, query_count: 0, last_question: null, updated_at: c.created_at };
    set({ currentConversation: convo, messages: [], queryHistory: [], currentQuery: null, pipelineSteps: [] });
    await get().loadConversations();
  },

  selectConversation: async (c) => {
    set({ currentConversation: c, messages: [], queryHistory: [], currentQuery: null, pipelineSteps: [] });
    // Load queries for this conversation
    const qs = await apiListConversationQueries(c.id);
    set({ queryHistory: qs });
    // Rebuild messages
    const msgs: ChatMessage[] = [];
    for (const q of qs.slice(0, 30).reverse()) {
      msgs.push({ id: q.id + '-q', role: 'user', text: q.question, hasGraph: false, timestamp: new Date(q.created_at) });
      if (q.structured_answer) {
        const sa = q.structured_answer;
        msgs.push({
          id: q.id + '-a', role: 'assistant',
          text: sa.summary || 'Analysis complete.',
          hasGraph: (sa.findings?.length ?? 0) > 0,
          graphType: (sa.findings?.length ?? 0) > 0 ? 'bar' : null,
          graphData: sa as unknown as Record<string, unknown>,
          timestamp: new Date(q.created_at),
        });
      }
    }
    set({ messages: msgs });
  },

  deleteConversation: async (id) => {
    await apiDeleteConversation(id);
    const cur = get().currentConversation;
    if (cur?.id === id) {
      set({ currentConversation: null, messages: [], queryHistory: [] });
    }
    await get().loadConversations();
  },

  loadStats: async () => {
    const p = get().currentProject;
    if (p) set({ stats: await apiProjectStats(p.id) });
  },

  runAnalysis: async () => {
    set({ isLoading: true });
    const p = get().currentProject;
    if (!p) { set({ isLoading: false }); return; }
    // Only upload if there are new files pending
    const pendingFiles = get().files.filter(f => f.status === 'ready');
    if (pendingFiles.length > 0) await get().uploadAndProcess();
    await get().loadStats();
    await get().loadDocuments();
    await get().loadConversations();
    // Auto-select most recent conversation if none selected
    if (!get().currentConversation && get().conversations.length > 0) {
      await get().selectConversation(get().conversations[0]);
    } else if (get().messages.length === 0) {
      await get().loadQueryHistory();
    }
    // Build report from real aggregated insights
    const s = get().stats;
    let insights: ProjectInsights | null = null;
    try {
      insights = await apiProjectInsights(p.id);
    } catch { /* no queries yet — that's fine */ }

    const i = insights;
    const riskBreak = i?.risk.breakdown ?? { critical: 0, high: 0, medium: 0, low: 0, info: 0 };

    const result: AnalysisResult = {
      risk: {
        score: i?.risk.score ?? 0,
        level: (i?.risk.level as 'low' | 'medium' | 'high') ?? 'low',
        summary: i ? `${i.risk.total_issues} issues found across ${i.query_count} analyses` : 'No analyses run yet.',
        categories: [
          { label: 'Critical', value: Math.min(riskBreak.critical * 25, 100), level: riskBreak.critical > 0 ? 'high' : 'low' },
          { label: 'High', value: Math.min(riskBreak.high * 15, 100), level: riskBreak.high > 0 ? 'high' : 'medium' },
          { label: 'Medium', value: Math.min(riskBreak.medium * 10, 100), level: 'medium' },
          { label: 'Low / Info', value: Math.min((riskBreak.low + riskBreak.info) * 5, 100), level: 'low' },
        ],
      },
      analytics: {
        summary: i ? `${i.findings_count} findings, ${i.red_flags_count} red flags from ${i.query_count} analyses.` : 'Run an analysis to see results.',
        chartData: [
          { month: 'Findings', revenue: i?.findings_count ?? 0, growth: 0 },
          { month: 'Red Flags', revenue: i?.red_flags_count ?? 0, growth: 0 },
          { month: 'Sources', revenue: i?.sources_referenced ?? 0, growth: 0 },
        ],
        kpis: [
          { label: 'Findings', value: String(i?.findings_count ?? 0), trend: 'neutral' },
          { label: 'Red Flags', value: String(i?.red_flags_count ?? 0), trend: (i?.red_flags_count ?? 0) > 0 ? 'down' : 'up' },
          { label: 'Audit Pass', value: i ? `${i.audit.rate}%` : '—', trend: (i?.audit.rate ?? 0) >= 80 ? 'up' : 'down' },
        ],
      },
      confidence: {
        overall: Math.round(i?.confidence.average ?? 0),
        summary: i ? `${i.confidence.distribution.high} high, ${i.confidence.distribution.medium} medium, ${i.confidence.distribution.low} low confidence responses.` : 'No data yet.',
        subcategories: [
          { label: 'High Confidence', value: i?.confidence.distribution.high ?? 0 },
          { label: 'Medium Confidence', value: i?.confidence.distribution.medium ?? 0 },
          { label: 'Low Confidence', value: i?.confidence.distribution.low ?? 0 },
        ],
      },
      statistics: {
        summary: `${s?.chunks ?? 0} chunks from ${s?.documents ?? 0} documents. ${s?.queries ?? 0} queries processed.`,
        distribution: [
          { range: 'Documents', count: s?.documents ?? 0 },
          { range: 'Indexed', count: s?.indexed ?? 0 },
          { range: 'Chunks', count: s?.chunks ?? 0 },
          { range: 'Queries', count: s?.queries ?? 0 },
        ],
        metrics: [
          { label: 'Documents', value: s?.documents ?? 0 },
          { label: 'Indexed', value: s?.indexed ?? 0 },
          { label: 'Chunks', value: s?.chunks ?? 0 },
          { label: 'Avg Completeness', value: Math.round((i?.completeness.average ?? 0) * 100) },
        ],
      },
    };
    set({ result, isLoading: false });
  },

  loadQueryHistory: async () => {
    const p = get().currentProject;
    if (!p) return;
    const qs = await apiListQueries(p.id);
    set({ queryHistory: qs });
    const msgs: ChatMessage[] = [];
    for (const q of qs.slice(0, 10).reverse()) {
      msgs.push({ id: q.id + '-q', role: 'user', text: q.question, hasGraph: false, timestamp: new Date(q.created_at) });
      if (q.structured_answer) {
        const sa = q.structured_answer;
        msgs.push({
          id: q.id + '-a', role: 'assistant',
          text: sa.summary || 'Analysis complete.',
          hasGraph: (sa.findings?.length ?? 0) > 0,
          graphType: (sa.findings?.length ?? 0) > 0 ? 'bar' : null,
          graphData: sa as unknown as Record<string, unknown>,
          timestamp: new Date(q.created_at),
        });
      }
    }
    set({ messages: msgs });
  },

  sendMessage: async (text) => {
    const p = get().currentProject;
    if (!p) return;
    set(s => ({
      messages: [...s.messages, { id: crypto.randomUUID(), role: 'user' as const, text, hasGraph: false, timestamp: new Date() }],
      isChatLoading: true,
    }));
    try {
      const convoId = get().currentConversation?.id;
      const r = await apiSubmitQuery(p.id, text, convoId);
      const sa = r.structured_answer;
      const has = (sa?.findings?.length ?? 0) > 0 || (sa?.metrics?.length ?? 0) > 0;

      // If a new conversation was auto-created, track it
      if (r.conversation_id && !convoId) {
        const newConvo: ConversationInfo = {
          id: r.conversation_id, title: text.slice(0, 80),
          query_count: 1, last_question: text,
          created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        };
        set({ currentConversation: newConvo });
        get().loadConversations();
      }

      set(s => ({
        messages: [...s.messages, {
          id: crypto.randomUUID(), role: 'assistant' as const,
          text: sa?.summary || r.raw_answer?.slice(0, 300) || 'Done.',
          hasGraph: has, graphType: has ? 'bar' : null,
          graphData: sa as unknown as Record<string, unknown>,
          timestamp: new Date(),
        }],
        isChatLoading: false,
        currentQuery: r,
        pipelineSteps: r.pipeline || [],
      }));
      get().loadStats();
      get().loadConversations();
    } catch (err) {
      set(s => ({
        messages: [...s.messages, {
          id: crypto.randomUUID(), role: 'assistant' as const,
          text: `Error: ${err instanceof Error ? err.message : 'Failed'}`,
          hasGraph: false, timestamp: new Date(),
        }],
        isChatLoading: false,
      }));
    }
  },

  toggleGraph: (id) => set(s => ({ openGraphs: { ...s.openGraphs, [id]: !s.openGraphs[id] } })),

  reset: () => set({
    files: [], realFiles: new Map(), result: null, isLoading: false,
    messages: [], isChatLoading: false, openGraphs: {},
    queryHistory: [], currentQuery: null, pipelineSteps: [],
    documents: [], stats: null,
    conversations: [], currentConversation: null,
  }),
}));

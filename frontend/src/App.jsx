import { useState, useEffect, useCallback, useRef } from "react";

// ── API Helper ────────────────────────────────────────
const API = "http://localhost:8000/api";
let TOKEN = localStorage.getItem("aidd_token") || "";

async function api(path, opts = {}) {
  const headers = { ...opts.headers };
  if (TOKEN) headers["Authorization"] = `Bearer ${TOKEN}`;
  if (opts.body && !(opts.body instanceof FormData))
    headers["Content-Type"] = "application/json";
  const res = await fetch(`${API}${path}`, { ...opts, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

// ── Roles ─────────────────────────────────────────────
const ROLES = [
  { value: "vc_analyst", label: "VC Analyst", icon: "📊", desc: "Valuation, market size, unit economics" },
  { value: "forensic_accountant", label: "Forensic Accountant", icon: "🔍", desc: "Financial irregularities, fraud detection" },
  { value: "investment_banker", label: "Investment Banker", icon: "🏦", desc: "Deal structure, comparable analysis" },
  { value: "tech_lead", label: "Tech Lead", icon: "⚙️", desc: "Architecture, security, tech debt" },
  { value: "corp_lawyer", label: "Corp Lawyer", icon: "⚖️", desc: "Contracts, compliance, litigation risk" },
  { value: "ops_expert", label: "Ops Expert", icon: "🏭", desc: "Supply chain, processes, scalability" },
  { value: "strategy_consultant", label: "Strategy Consultant", icon: "🎯", desc: "Market positioning, competitive dynamics" },
];

// ── Severity Colors ───────────────────────────────────
const SEV = {
  critical: { bg: "#2d0a0a", border: "#e24b4a", text: "#ff6b6b" },
  high: { bg: "#2d1a0a", border: "#ef9f27", text: "#ffc04a" },
  medium: { bg: "#2d2a0a", border: "#c9a84c", text: "#e8d48b" },
  low: { bg: "#0a2d0a", border: "#5dca65", text: "#7be882" },
  info: { bg: "#0a1a2d", border: "#4a8bc2", text: "#7bb4e8" },
};

// ══════════════════════════════════════════════════════
// APP ROOT
// ══════════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login");
  const [project, setProject] = useState(null);

  useEffect(() => {
    if (TOKEN) {
      api("/auth/me").then(setUser).catch(() => { TOKEN = ""; localStorage.removeItem("aidd_token"); });
    }
  }, []);

  const login = (u, t) => { TOKEN = t; localStorage.setItem("aidd_token", t); setUser(u); setPage("role_select"); };
  const logout = () => { TOKEN = ""; localStorage.removeItem("aidd_token"); setUser(null); setPage("login"); };
  const selectRole = async (role) => { await api("/auth/role", { method: "PUT", body: JSON.stringify(role) }); setUser({ ...user, role }); setPage("projects"); };
  const openProject = (p) => { setProject(p); setPage("dashboard"); };

  return (
    <div style={{ minHeight: "100vh", background: "#08080d", color: "#e8e6e3", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      {user && page !== "login" && page !== "role_select" && (
        <Nav user={user} page={page} setPage={setPage} project={project} logout={logout} />
      )}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px" }}>
        {page === "login" && <LoginPage onLogin={login} />}
        {page === "role_select" && <RoleSelect onSelect={selectRole} user={user} />}
        {page === "projects" && <ProjectList onOpen={openProject} setPage={setPage} />}
        {page === "dashboard" && project && <Dashboard project={project} setPage={setPage} />}
        {page === "documents" && project && <DocumentsPage project={project} />}
        {page === "query" && project && <QueryPage project={project} user={user} />}
      </div>
    </div>
  );
}

// ── Navigation Bar ────────────────────────────────────
function Nav({ user, page, setPage, project, logout }) {
  const tabs = project
    ? [
        { key: "dashboard", label: "Dashboard" },
        { key: "documents", label: "Documents" },
        { key: "query", label: "Analysis" },
      ]
    : [];

  return (
    <div style={{ borderBottom: "1px solid #1a1a26", padding: "12px 24px", display: "flex", alignItems: "center", gap: 16, background: "#0c0c14" }}>
      <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: -0.5, cursor: "pointer", color: "#c9a84c" }}
        onClick={() => setPage("projects")}>AI DD</span>
      {project && <span style={{ color: "#6a6a7a", fontSize: 13 }}>/ {project.name}</span>}
      <div style={{ flex: 1 }} />
      {tabs.map(t => (
        <button key={t.key} onClick={() => setPage(t.key)}
          style={{ background: page === t.key ? "#1a1a26" : "transparent", border: "1px solid " + (page === t.key ? "#2a2a3a" : "transparent"),
            color: page === t.key ? "#e8e6e3" : "#6a6a7a", padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>
          {t.label}
        </button>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 11, color: "#6a6a7a", background: "#1a1a26", padding: "3px 8px", borderRadius: 4 }}>
          {(ROLES.find(r => r.value === user.role) || {}).icon} {user.role?.replace(/_/g, " ")}
        </span>
        <button onClick={logout} style={{ background: "transparent", border: "none", color: "#6a6a7a", cursor: "pointer", fontSize: 12 }}>Logout</button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// LOGIN PAGE
// ══════════════════════════════════════════════════════
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const body = isRegister ? { email, password: pw, full_name: name } : { email, password: pw };
      const res = await api(endpoint, { method: "POST", body: JSON.stringify(body) });
      onLogin(res.user, res.token);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
      <div style={{ width: 380, background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4, color: "#c9a84c", letterSpacing: -1 }}>AI DD</h1>
        <p style={{ color: "#6a6a7a", fontSize: 13, marginBottom: 28 }}>M&A Due Diligence Platform</p>
        <form onSubmit={submit}>
          {isRegister && (
            <input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)}
              style={inputStyle} required />
          )}
          <input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)}
            style={inputStyle} required />
          <input placeholder="Password" type="password" value={pw} onChange={e => setPw(e.target.value)}
            style={inputStyle} required />
          {err && <p style={{ color: "#e24b4a", fontSize: 12, margin: "8px 0" }}>{err}</p>}
          <button type="submit" disabled={loading} style={btnPrimary}>
            {loading ? "..." : isRegister ? "Create Account" : "Sign In"}
          </button>
        </form>
        <p style={{ textAlign: "center", fontSize: 12, color: "#6a6a7a", marginTop: 16, cursor: "pointer" }}
          onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Already have an account? Sign in" : "New here? Create account"}
        </p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// ROLE SELECTION
// ══════════════════════════════════════════════════════
function RoleSelect({ onSelect, user }) {
  return (
    <div style={{ paddingTop: 80, textAlign: "center" }}>
      <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>Choose Your Analysis Role</h2>
      <p style={{ color: "#6a6a7a", fontSize: 14, marginBottom: 40 }}>
        This configures the AI's analytical perspective and priority focus areas.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, maxWidth: 900, margin: "0 auto" }}>
        {ROLES.map(r => (
          <button key={r.value} onClick={() => onSelect(r.value)}
            style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 10, padding: "20px 16px",
              cursor: "pointer", textAlign: "left", transition: "all 0.2s",
              ...(user?.role === r.value ? { borderColor: "#c9a84c", background: "#14130e" } : {}) }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#2a2a3a"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = user?.role === r.value ? "#c9a84c" : "#1a1a26"; e.currentTarget.style.transform = "none"; }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{r.icon}</div>
            <div style={{ color: "#e8e6e3", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{r.label}</div>
            <div style={{ color: "#6a6a7a", fontSize: 12 }}>{r.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// PROJECT LIST
// ══════════════════════════════════════════════════════
function ProjectList({ onOpen, setPage }) {
  const [projects, setProjects] = useState([]);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCompany, setNewCompany] = useState("");

  useEffect(() => { api("/projects").then(setProjects).catch(console.error); }, []);

  const create = async () => {
    if (!newName) return;
    const p = await api("/projects", { method: "POST", body: JSON.stringify({ name: newName, company_name: newCompany }) });
    setProjects([p, ...projects]);
    setShowNew(false); setNewName(""); setNewCompany("");
  };

  return (
    <div style={{ paddingTop: 48 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Projects</h2>
        <button onClick={() => setShowNew(!showNew)} style={btnPrimary}>+ New Project</button>
      </div>
      {showNew && (
        <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 10, padding: 20, marginBottom: 20, display: "flex", gap: 12 }}>
          <input placeholder="Project name" value={newName} onChange={e => setNewName(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
          <input placeholder="Company name" value={newCompany} onChange={e => setNewCompany(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
          <button onClick={create} style={btnPrimary}>Create</button>
        </div>
      )}
      <div style={{ display: "grid", gap: 12 }}>
        {projects.map(p => (
          <div key={p.id} onClick={() => onOpen(p)}
            style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 10, padding: "16px 20px",
              cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#2a2a3a"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#1a1a26"}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{p.name}</div>
              <div style={{ color: "#6a6a7a", fontSize: 12, marginTop: 2 }}>{p.company_name || "No company"} · {p.industry || "—"}</div>
            </div>
            <span style={{ color: "#6a6a7a", fontSize: 11 }}>{p.created_at?.split("T")[0]}</span>
          </div>
        ))}
        {projects.length === 0 && <p style={{ color: "#6a6a7a", textAlign: "center", padding: 40 }}>No projects yet. Create one to get started.</p>}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════
function Dashboard({ project, setPage }) {
  const [stats, setStats] = useState(null);
  const [queries, setQueries] = useState([]);

  useEffect(() => {
    api(`/stats/project/${project.id}`).then(setStats).catch(console.error);
    api(`/queries/project/${project.id}`).then(setQueries).catch(console.error);
  }, [project.id]);

  const cards = stats ? [
    { label: "Documents", value: stats.documents, color: "#4a8bc2" },
    { label: "Indexed", value: stats.indexed, color: "#5dca65" },
    { label: "Chunks", value: stats.chunks, color: "#c9a84c" },
    { label: "Queries", value: stats.queries, color: "#b57edc" },
    { label: "Avg Confidence", value: `${stats.avg_confidence}%`, color: stats.avg_confidence > 70 ? "#5dca65" : "#ef9f27" },
  ] : [];

  return (
    <div style={{ paddingTop: 32 }}>
      <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 4 }}>{project.name}</h2>
      <p style={{ color: "#6a6a7a", fontSize: 13, marginBottom: 24 }}>{project.company_name} · {project.industry || "—"}</p>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 32 }}>
        {cards.map((c, i) => (
          <div key={i} style={{ background: "#0f0f18", borderRadius: 10, padding: "16px 20px", border: "1px solid #1a1a26" }}>
            <div style={{ fontSize: 11, color: "#6a6a7a", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 32 }}>
        <button onClick={() => setPage("documents")} style={{ ...btnCard, borderColor: "#1e3a5f" }}>
          <span style={{ fontSize: 22 }}>📄</span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Upload Documents</div>
            <div style={{ color: "#6a6a7a", fontSize: 12 }}>Add PDFs, DOCX, Excel to the data room</div>
          </div>
        </button>
        <button onClick={() => setPage("query")} style={{ ...btnCard, borderColor: "#3a1e5f" }}>
          <span style={{ fontSize: 22 }}>🔍</span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Run Analysis</div>
            <div style={{ color: "#6a6a7a", fontSize: 12 }}>Ask questions, get structured insights</div>
          </div>
        </button>
      </div>

      {/* Recent Queries */}
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Recent Analyses</h3>
      {queries.slice(0, 5).map(q => (
        <div key={q.id} style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 8, padding: "12px 16px", marginBottom: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>{q.question?.slice(0, 80)}{q.question?.length > 80 ? "..." : ""}</span>
            <StatusBadge status={q.status} />
          </div>
          {q.structured_answer?.summary && (
            <p style={{ color: "#9a9aaa", fontSize: 12, marginTop: 6 }}>{q.structured_answer.summary}</p>
          )}
        </div>
      ))}
      {queries.length === 0 && <p style={{ color: "#6a6a7a", fontSize: 13 }}>No analyses yet. Upload documents and ask a question.</p>}
    </div>
  );
}

// ══════════════════════════════════════════════════════
// DOCUMENTS PAGE
// ══════════════════════════════════════════════════════
function DocumentsPage({ project }) {
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState({});
  const fileRef = useRef();

  const refresh = () => api(`/documents/project/${project.id}`).then(setDocs).catch(console.error);
  useEffect(() => { refresh(); }, [project.id]);

  const upload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    for (const file of files) {
      const fd = new FormData();
      fd.append("project_id", project.id);
      fd.append("file", file);
      try {
        await api("/documents/upload", { method: "POST", body: fd });
      } catch (err) { console.error(err); }
    }
    setUploading(false);
    refresh();
  };

  const processDoc = async (docId) => {
    setProcessing(p => ({ ...p, [docId]: true }));
    try {
      await api(`/documents/${docId}/process`, { method: "POST" });
    } catch (err) { console.error(err); }
    setProcessing(p => ({ ...p, [docId]: false }));
    refresh();
  };

  const processAll = async () => {
    const unprocessed = docs.filter(d => d.status === "uploaded");
    for (const d of unprocessed) { await processDoc(d.id); }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 600 }}>Documents</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={processAll} style={{ ...btnSecondary, fontSize: 12 }}>Process All Unindexed</button>
          <button onClick={() => fileRef.current?.click()} style={btnPrimary}>
            {uploading ? "Uploading..." : "Upload Files"}
          </button>
        </div>
      </div>
      <input ref={fileRef} type="file" multiple onChange={upload} style={{ display: "none" }}
        accept=".pdf,.docx,.xlsx,.xls,.csv,.tsv,.jpg,.jpeg,.png,.tiff,.txt,.md" />

      {/* Drop zone */}
      <div style={{ border: "2px dashed #1a1a26", borderRadius: 12, padding: 40, textAlign: "center", marginBottom: 24, cursor: "pointer" }}
        onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = "#c9a84c"; }}
        onDragLeave={e => { e.currentTarget.style.borderColor = "#1a1a26"; }}
        onDrop={e => { e.preventDefault(); e.currentTarget.style.borderColor = "#1a1a26"; upload({ target: { files: e.dataTransfer.files } }); }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>📁</div>
        <div style={{ color: "#6a6a7a", fontSize: 13 }}>Drop files here or click to upload</div>
        <div style={{ color: "#4a4a5a", fontSize: 11, marginTop: 4 }}>PDF, DOCX, XLSX, CSV, Images</div>
      </div>

      {/* Document List */}
      <div style={{ display: "grid", gap: 8 }}>
        {docs.map(d => (
          <div key={d.id} style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 8, padding: "12px 16px",
            display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20 }}>{d.filename?.endsWith(".pdf") ? "📄" : d.filename?.match(/\.(xlsx?|csv|tsv)/) ? "📊" : d.filename?.match(/\.(jpe?g|png|tiff?)/) ? "🖼️" : "📝"}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{d.filename}</div>
              <div style={{ color: "#6a6a7a", fontSize: 11, marginTop: 2 }}>
                {(d.file_size / 1024).toFixed(0)} KB
                {d.page_count ? ` · ${d.page_count} pages` : ""}
                {d.chunk_count ? ` · ${d.chunk_count} chunks` : ""}
              </div>
              {d.preview && <div style={{ color: "#4a4a5a", fontSize: 11, marginTop: 4, fontStyle: "italic" }}>{d.preview.slice(0, 120)}...</div>}
            </div>
            <StatusBadge status={d.status} />
            {d.status === "uploaded" && (
              <button onClick={() => processDoc(d.id)} disabled={processing[d.id]}
                style={{ ...btnSecondary, fontSize: 11, padding: "4px 10px" }}>
                {processing[d.id] ? "Processing..." : "Process"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// QUERY / ANALYSIS PAGE — The main event
// ══════════════════════════════════════════════════════
function QueryPage({ project, user }) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedQuery, setSelectedQuery] = useState(null);

  useEffect(() => { api(`/queries/project/${project.id}`).then(setHistory).catch(console.error); }, [project.id]);

  const submit = async () => {
    if (!question.trim() || loading) return;
    setLoading(true); setResult(null);
    try {
      const res = await api("/queries", { method: "POST", body: JSON.stringify({ project_id: project.id, question }) });
      setResult(res);
      setHistory(h => [{ id: res.query_id, question, status: res.status, structured_answer: res.structured_answer, created_at: new Date().toISOString() }, ...h]);
    } catch (e) { setResult({ error: e.message }); }
    setLoading(false);
  };

  const loadDetail = async (qid) => {
    const detail = await api(`/queries/${qid}`);
    setSelectedQuery(detail);
    setResult({
      query_id: detail.id,
      status: detail.status,
      structured_answer: detail.structured_answer,
      raw_answer: detail.raw_answer,
      pipeline: detail.pipeline_steps,
      processing_time_ms: detail.processing_time_ms,
      sources: detail.sources,
      audit: detail.audit_details,
      completeness: detail.completeness,
    });
  };

  return (
    <div style={{ paddingTop: 32, display: "grid", gridTemplateColumns: "280px 1fr", gap: 24, minHeight: "calc(100vh - 100px)" }}>
      {/* Left: History */}
      <div>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: "#9a9aaa" }}>History</h3>
        <div style={{ display: "grid", gap: 6 }}>
          {history.map(q => (
            <div key={q.id} onClick={() => loadDetail(q.id)}
              style={{ background: selectedQuery?.id === q.id ? "#16161f" : "#0f0f18", border: "1px solid " + (selectedQuery?.id === q.id ? "#2a2a3a" : "#1a1a26"),
                borderRadius: 8, padding: "10px 12px", cursor: "pointer", fontSize: 12 }}>
              <div style={{ fontWeight: 500, marginBottom: 4 }}>{q.question?.slice(0, 60)}...</div>
              <StatusBadge status={q.status} small />
            </div>
          ))}
        </div>
      </div>

      {/* Right: Query + Results */}
      <div>
        {/* Input */}
        <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 20, marginBottom: 24 }}>
          <textarea value={question} onChange={e => setQuestion(e.target.value)}
            placeholder="Ask a due diligence question... (e.g., 'What are the top revenue concentration risks?')"
            style={{ ...inputStyle, height: 80, resize: "vertical", marginBottom: 12, width: "100%", boxSizing: "border-box" }}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "#4a4a5a" }}>
              Role: {ROLES.find(r => r.value === user.role)?.icon} {user.role?.replace(/_/g, " ")}
            </span>
            <button onClick={submit} disabled={loading || !question.trim()} style={btnPrimary}>
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </div>
        </div>

        {/* Loading State with Pipeline */}
        {loading && <PipelineLoader />}

        {/* Results */}
        {result && !result.error && <StructuredResults result={result} />}
        {result?.error && (
          <div style={{ background: "#1a0a0a", border: "1px solid #3a1a1a", borderRadius: 10, padding: 20 }}>
            <div style={{ color: "#e24b4a", fontWeight: 600 }}>Error</div>
            <div style={{ color: "#9a6a6a", fontSize: 13, marginTop: 4 }}>{result.error}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Pipeline Loader (animated) ────────────────────────
function PipelineLoader() {
  const steps = [
    { name: "Rewriting Query", icon: "✍️" },
    { name: "Retrieving Documents", icon: "🔍" },
    { name: "Checking Completeness", icon: "✅" },
    { name: "AI Thinking", icon: "🧠" },
    { name: "Auditing Answer", icon: "🔒" },
    { name: "Structuring Output", icon: "📊" },
  ];
  const [active, setActive] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setActive(a => Math.min(a + 1, steps.length - 1)), 2500);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 24, marginBottom: 24 }}>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16, color: "#c9a84c" }}>Pipeline Running...</div>
      <div style={{ display: "flex", gap: 4 }}>
        {steps.map((s, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ height: 4, borderRadius: 2, background: i <= active ? "#c9a84c" : "#1a1a26", transition: "background 0.5s", marginBottom: 8 }} />
            <div style={{ fontSize: 16, opacity: i <= active ? 1 : 0.3, transition: "opacity 0.5s" }}>{s.icon}</div>
            <div style={{ fontSize: 10, color: i === active ? "#c9a84c" : "#4a4a5a", marginTop: 4 }}>{s.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════
// STRUCTURED RESULTS — Visual, not chatbot
// ══════════════════════════════════════════════════════
function StructuredResults({ result }) {
  const sa = result.structured_answer || {};
  const [showRaw, setShowRaw] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Summary + Confidence Bar */}
      <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 20 }}>
        {sa.needs_more_data && (
          <div style={{ background: "#2d1a0a", border: "1px solid #ef9f27", borderRadius: 8, padding: 14, marginBottom: 16 }}>
            <div style={{ fontWeight: 600, color: "#ffc04a", fontSize: 14 }}>⚠️ Insufficient Data</div>
            <div style={{ color: "#c9a84c", fontSize: 13, marginTop: 4 }}>{sa.summary}</div>
            {sa.recommendations?.length > 0 && (
              <div style={{ marginTop: 8 }}>
                {sa.recommendations.map((r, i) => <div key={i} style={{ color: "#9a8a6a", fontSize: 12, marginTop: 2 }}>→ {r}</div>)}
              </div>
            )}
          </div>
        )}
        {!sa.needs_more_data && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{sa.summary}</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <SeverityBadge severity={sa.risk_level} />
                  <span style={{ fontSize: 11, color: "#6a6a7a" }}>{result.processing_time_ms}ms</span>
                  {result.audit?.passed !== undefined && (
                    <span style={{ fontSize: 11, color: result.audit.passed ? "#5dca65" : "#e24b4a" }}>
                      {result.audit.passed ? "✓ Audit passed" : "✗ Audit flagged"}
                    </span>
                  )}
                </div>
              </div>
              <ConfidenceGauge value={sa.confidence || 0} />
            </div>
          </>
        )}
      </div>

      {/* Metrics Row */}
      {sa.metrics?.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(sa.metrics.length, 4)}, 1fr)`, gap: 10 }}>
          {sa.metrics.map((m, i) => (
            <div key={i} style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 10, color: "#6a6a7a", textTransform: "uppercase", letterSpacing: 0.8 }}>{m.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4, color: "#e8e6e3" }}>{m.value}</div>
              {m.trend && (
                <div style={{ fontSize: 11, color: m.trend === "up" ? "#5dca65" : m.trend === "down" ? "#e24b4a" : "#6a6a7a", marginTop: 2 }}>
                  {m.trend === "up" ? "↑" : m.trend === "down" ? "↓" : "—"} {m.benchmark || ""}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Findings */}
      {sa.findings?.length > 0 && (
        <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Findings ({sa.findings.length})</h3>
          {sa.findings.map((f, i) => (
            <div key={i} style={{ borderLeft: `3px solid ${(SEV[f.severity] || SEV.info).border}`, paddingLeft: 12, marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{f.id} — {f.title}</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <SeverityBadge severity={f.severity} small />
                  <span style={{ fontSize: 10, color: "#6a6a7a" }}>{f.confidence}% conf</span>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#9a9aaa", marginTop: 4 }}>{f.description}</div>
              {f.source && <div style={{ fontSize: 10, color: "#4a8bc2", marginTop: 4 }}>📎 {f.source.file}, p.{f.source.page}</div>}
              {f.metric_value && (
                <div style={{ fontSize: 18, fontWeight: 700, color: "#c9a84c", marginTop: 6 }}>{f.metric_value} <span style={{ fontSize: 11, color: "#6a6a7a" }}>{f.metric_label}</span></div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Red Flags */}
      {sa.red_flags?.length > 0 && (
        <div style={{ background: "#1a0a0a", border: "1px solid #3a1a1a", borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: "#e24b4a" }}>🚩 Red Flags</h3>
          {sa.red_flags.map((rf, i) => (
            <div key={i} style={{ marginBottom: 10, display: "flex", gap: 8, alignItems: "flex-start" }}>
              <SeverityBadge severity={rf.severity} small />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#ff6b6b" }}>{rf.title}</div>
                <div style={{ fontSize: 12, color: "#9a6a6a", marginTop: 2 }}>{rf.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Data Coverage */}
      {sa.data_coverage && (
        <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Data Coverage</h3>
            <span style={{ fontSize: 20, fontWeight: 700, color: sa.data_coverage.score > 70 ? "#5dca65" : sa.data_coverage.score > 40 ? "#ef9f27" : "#e24b4a" }}>
              {sa.data_coverage.score}%
            </span>
          </div>
          <div style={{ height: 6, background: "#1a1a26", borderRadius: 3, marginBottom: 12, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${sa.data_coverage.score}%`, borderRadius: 3,
              background: sa.data_coverage.score > 70 ? "#5dca65" : sa.data_coverage.score > 40 ? "#ef9f27" : "#e24b4a" }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 12 }}>
            <div>
              <div style={{ color: "#5dca65", fontWeight: 600, marginBottom: 4 }}>Available</div>
              {(sa.data_coverage.available || []).map((a, i) => <div key={i} style={{ color: "#6a6a7a", marginBottom: 2 }}>✓ {a}</div>)}
            </div>
            <div>
              <div style={{ color: "#e24b4a", fontWeight: 600, marginBottom: 4 }}>Missing</div>
              {(sa.data_coverage.missing || []).map((m, i) => <div key={i} style={{ color: "#6a6a7a", marginBottom: 2 }}>✗ {m}</div>)}
            </div>
          </div>
        </div>
      )}

      {/* Sources */}
      {sa.sources?.length > 0 && (
        <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Sources</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {sa.sources.map((s, i) => (
              <div key={i} style={{ background: "#1a1a26", padding: "4px 10px", borderRadius: 6, fontSize: 11, color: "#9a9aaa" }}>
                📎 {s.file || s.filename}, p.{s.page} {s.relevance ? `(${Math.round(s.relevance * 100)}%)` : ""}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pipeline Steps */}
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => setShowPipeline(!showPipeline)} style={{ ...btnSecondary, fontSize: 11 }}>
          {showPipeline ? "Hide" : "Show"} Pipeline Details
        </button>
        <button onClick={() => setShowRaw(!showRaw)} style={{ ...btnSecondary, fontSize: 11 }}>
          {showRaw ? "Hide" : "Show"} Raw Answer
        </button>
      </div>

      {showPipeline && result.pipeline && (
        <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>LangGraph Pipeline</h3>
          {result.pipeline.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: s.status === "completed" ? "#0a2d0a" : s.status === "failed" ? "#2d0a0a" : "#1a1a26",
                border: `1px solid ${s.status === "completed" ? "#5dca65" : s.status === "failed" ? "#e24b4a" : "#2a2a3a"}`,
                fontSize: 11 }}>
                {s.status === "completed" ? "✓" : s.status === "failed" ? "✗" : "○"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{s.name?.replace(/_/g, " ")}</div>
                {(s.output?.summary || s.output_summary) && (
                  <div style={{ fontSize: 11, color: "#6a6a7a", marginTop: 2 }}>{s.output?.summary || s.output_summary}</div>
                )}
              </div>
              <span style={{ fontSize: 10, color: "#4a4a5a" }}>{s.duration_ms}ms</span>
            </div>
          ))}
        </div>
      )}

      {showRaw && result.raw_answer && (
        <div style={{ background: "#0f0f18", border: "1px solid #1a1a26", borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Raw Answer</h3>
          <pre style={{ fontSize: 12, color: "#9a9aaa", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{result.raw_answer}</pre>
        </div>
      )}
    </div>
  );
}

// ── Small Components ──────────────────────────────────
function StatusBadge({ status, small }) {
  const colors = {
    completed: { bg: "#0a2d0a", text: "#5dca65", border: "#1a3d1a" },
    indexed: { bg: "#0a2d0a", text: "#5dca65", border: "#1a3d1a" },
    uploaded: { bg: "#0a1a2d", text: "#4a8bc2", border: "#1a2a3d" },
    processing: { bg: "#2d2a0a", text: "#c9a84c", border: "#3d3a1a" },
    needs_data: { bg: "#2d1a0a", text: "#ef9f27", border: "#3d2a1a" },
    failed: { bg: "#2d0a0a", text: "#e24b4a", border: "#3d1a1a" },
    received: { bg: "#1a1a26", text: "#6a6a7a", border: "#2a2a3a" },
  };
  const c = colors[status] || colors.received;
  return (
    <span style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      padding: small ? "1px 6px" : "2px 8px", borderRadius: 4, fontSize: small ? 10 : 11, fontWeight: 500 }}>
      {status?.replace(/_/g, " ")}
    </span>
  );
}

function SeverityBadge({ severity, small }) {
  const s = SEV[severity] || SEV.info;
  return (
    <span style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}`,
      padding: small ? "1px 6px" : "2px 8px", borderRadius: 4, fontSize: small ? 10 : 11, fontWeight: 600, textTransform: "uppercase" }}>
      {severity}
    </span>
  );
}

function ConfidenceGauge({ value }) {
  const color = value > 75 ? "#5dca65" : value > 50 ? "#c9a84c" : value > 25 ? "#ef9f27" : "#e24b4a";
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ width: 56, height: 56, borderRadius: "50%", border: `3px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 16, fontWeight: 700, color }}>{value}</span>
      </div>
      <div style={{ fontSize: 9, color: "#6a6a7a", marginTop: 2 }}>confidence</div>
    </div>
  );
}

// ── Shared Styles ─────────────────────────────────────
const inputStyle = {
  background: "#0a0a0f",
  border: "1px solid #1a1a26",
  borderRadius: 8,
  padding: "10px 14px",
  color: "#e8e6e3",
  fontSize: 13,
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
  marginBottom: 10,
};

const btnPrimary = {
  background: "#c9a84c",
  color: "#08080d",
  border: "none",
  padding: "8px 20px",
  borderRadius: 8,
  fontWeight: 600,
  fontSize: 13,
  cursor: "pointer",
};

const btnSecondary = {
  background: "transparent",
  color: "#9a9aaa",
  border: "1px solid #1a1a26",
  padding: "6px 14px",
  borderRadius: 8,
  fontSize: 12,
  cursor: "pointer",
};

const btnCard = {
  background: "#0f0f18",
  border: "1px solid #1a1a26",
  borderRadius: 10,
  padding: "20px 24px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 16,
  textAlign: "left",
  color: "#e8e6e3",
  transition: "all 0.2s",
};

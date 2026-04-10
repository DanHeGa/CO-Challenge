import { useState, useEffect } from "react";
import type { AppState } from "./types";
import { GLOBAL_CSS } from "./styles";
import RepoConnectPage from "./pages/Repoconnectpage";
import ScanningPage from "./pages/Scanningpage";
import RoadmapPage from "./pages/Roadmappage";
import StepDetailPage from "./pages/Stepdetailpage";
import TopNav from "./pages/Topnav";

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────

type AuthMode = "login" | "signup";

const GitHubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
);
const EyeIcon = ({ open }: { open: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open ? (<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>) : (<><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>)}
  </svg>
);

const TYPING_LINES = [
  "$ git clone https://devhub.io/workspace",
  "$ npm install && npm run dev",
  "✓ Ready on http://localhost:3000",
];

function TypingAnimation() {
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [displayed, setDisplayed] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (done) return;
    if (lineIdx >= TYPING_LINES.length) { setDone(true); return; }
    const line = TYPING_LINES[lineIdx];
    if (charIdx < line.length) {
      const t = setTimeout(() => setCharIdx(c => c + 1), 38);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => { setDisplayed(d => [...d, line]); setCharIdx(0); setLineIdx(l => l + 1); }, 420);
      return () => clearTimeout(t);
    }
  }, [lineIdx, charIdx, done]);
  const currentLine = lineIdx < TYPING_LINES.length ? TYPING_LINES[lineIdx].slice(0, charIdx) : "";
  return (
    <div className="terminal-body">
      {displayed.map((l, i) => (
        <div key={i} className={`term-line ${l.startsWith("✓") ? "term-success" : ""}`}>{l}</div>
      ))}
      {!done && <div className="term-line term-active">{currentLine}<span className="cursor">▋</span></div>}
    </div>
  );
}

function AuthPage({ onAuth }: { onAuth: (method: "github" | "email") => void }) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPw, setShowPw] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);
  const handleSwitch = (m: AuthMode) => { setMode(m); setForm({ name: "", email: "", password: "" }); };
  const handleSubmit = () => { setLoading(true); setTimeout(() => { setLoading(false); onAuth("email"); }, 900); };
  const handleGithub = () => { setLoading(true); setTimeout(() => { setLoading(false); onAuth("github"); }, 700); };

  return (
    <div className="auth-page">
      <style>{`
        .auth-page { min-height:100vh; display:grid; grid-template-columns:1fr 1fr; font-family:'JetBrains Mono',monospace; background:var(--bg); overflow:hidden; }
        .auth-left { display:flex; flex-direction:column; justify-content:center; padding:60px 56px; position:relative; background:var(--bg2); border-right:1px solid var(--border); overflow:hidden; }
        .auth-glow-1 { position:absolute; width:360px; height:360px; border-radius:50%; background:radial-gradient(circle,rgba(124,58,237,0.18) 0%,transparent 70%); top:-80px; left:-80px; pointer-events:none; }
        .auth-glow-2 { position:absolute; width:280px; height:280px; border-radius:50%; background:radial-gradient(circle,rgba(59,130,246,0.12) 0%,transparent 70%); bottom:-60px; right:-40px; pointer-events:none; }
        .auth-left-content { position:relative; z-index:1; }
        .auth-logo-row { display:flex; align-items:center; gap:12px; margin-bottom:56px; }
        .auth-logo-icon { width:38px; height:38px; background:var(--grad); border-radius:10px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 20px var(--glow-p); }
        .auth-logo-text { font-family:'Syne',sans-serif; font-weight:700; font-size:18px; color:var(--text); letter-spacing:-0.02em; }
        .auth-logo-badge { font-size:9px; color:var(--cyan); border:1px solid rgba(34,211,238,0.3); padding:2px 6px; border-radius:4px; letter-spacing:0.08em; margin-left:4px; }
        .auth-tagline { font-family:'Syne',sans-serif; font-weight:700; font-size:34px; line-height:1.15; color:var(--text); margin-bottom:16px; letter-spacing:-0.03em; }
        .auth-sub { font-size:13px; color:var(--text-dim); line-height:1.7; margin-bottom:44px; font-weight:300; max-width:340px; }
        .terminal { background:#08080f; border:1px solid var(--border); border-radius:12px; overflow:hidden; box-shadow:0 8px 40px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.04); }
        .terminal-bar { background:var(--surface2); padding:10px 14px; display:flex; align-items:center; gap:6px; border-bottom:1px solid var(--border); }
        .dot { width:10px; height:10px; border-radius:50%; }
        .dot-r{background:#ff5f57;} .dot-y{background:#febc2e;} .dot-g{background:#28c840;}
        .terminal-title { font-size:11px; color:var(--text-faint); margin-left:8px; letter-spacing:0.04em; }
        .terminal-body { padding:16px 18px 20px; min-height:96px; font-size:12px; line-height:1.8; }
        .term-line { color:var(--text-dim); }
        .term-active { color:var(--text); }
        .term-success { color:var(--green); }
        .cursor { display:inline-block; color:var(--purple-hi); animation:blink 1s step-end infinite; }
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        .stat-row { display:flex; gap:24px; margin-top:32px; }
        .stat { display:flex; flex-direction:column; gap:3px; }
        .stat-num { font-family:'Syne',sans-serif; font-size:22px; font-weight:700; background:var(--grad-text); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
        .stat-label { font-size:11px; color:var(--text-faint); letter-spacing:0.04em; }
        .stat-div { width:1px; background:var(--border); align-self:stretch; }

        .auth-right { display:flex; align-items:center; justify-content:center; padding:40px 48px; position:relative; overflow:hidden; }
        .auth-right-glow { position:absolute; width:500px; height:500px; border-radius:50%; background:radial-gradient(circle,rgba(124,58,237,0.07) 0%,transparent 70%); top:50%; left:50%; transform:translate(-50%,-50%); pointer-events:none; }
        .auth-card { position:relative; z-index:1; width:100%; max-width:400px; opacity:0; transform:translateY(20px); transition:opacity 0.55s ease,transform 0.55s ease; }
        .auth-card.visible { opacity:1; transform:translateY(0); }
        .auth-comment { font-size:11px; color:var(--text-faint); margin-bottom:8px; letter-spacing:0.02em; }
        .auth-comment .c-slash { color:var(--purple-hi); }
        .auth-title { font-family:'Syne',sans-serif; font-size:26px; font-weight:700; color:var(--text); letter-spacing:-0.03em; margin-bottom:4px; }
        .auth-title .accent { color:var(--purple-hi); }
        .auth-sub-sm { font-size:12px; color:var(--text-dim); font-weight:300; margin-bottom:28px; }
        .auth-tabs { display:flex; border:1px solid var(--border); border-radius:8px; overflow:hidden; margin-bottom:26px; }
        .auth-tab { flex:1; padding:9px 12px; background:transparent; border:none; font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:500; color:var(--text-faint); cursor:pointer; transition:all 0.2s; letter-spacing:0.03em; position:relative; }
        .auth-tab+.auth-tab { border-left:1px solid var(--border); }
        .auth-tab.active { background:linear-gradient(135deg,rgba(124,58,237,0.2) 0%,rgba(59,130,246,0.15) 100%); color:var(--text); }
        .auth-tab.active::after { content:''; position:absolute; bottom:0; left:0; right:0; height:2px; background:var(--grad); }
        .auth-field { margin-bottom:14px; }
        .auth-field label { display:flex; align-items:center; gap:6px; font-size:11px; font-weight:500; color:var(--text-faint); margin-bottom:6px; letter-spacing:0.06em; text-transform:uppercase; }
        .lbl-dot { width:6px; height:6px; border-radius:50%; background:var(--purple-hi); opacity:0.6; flex-shrink:0; }
        .input-wrap { position:relative; }
        .auth-field input { width:100%; padding:11px 14px; background:rgba(120,80,255,0.04); border:1px solid var(--border); border-radius:8px; font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:300; color:var(--text); outline:none; transition:all 0.18s; letter-spacing:0.01em; }
        .auth-field input::placeholder { color:var(--text-faint); }
        .auth-field input:hover { border-color:rgba(120,80,255,0.3); }
        .auth-field input:focus { border-color:var(--purple-hi); background:rgba(120,80,255,0.08); box-shadow:0 0 0 3px rgba(124,58,237,0.15); }
        .auth-field input.pad-r { padding-right:42px; }
        .eye-btn { position:absolute; right:11px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:var(--text-faint); display:flex; align-items:center; padding:4px; border-radius:4px; transition:color 0.15s; }
        .eye-btn:hover { color:var(--purple-hi); }
        .forgot-row { display:flex; justify-content:flex-end; margin-top:-6px; margin-bottom:18px; }
        .forgot { font-size:11px; color:var(--text-faint); cursor:pointer; transition:color 0.15s; letter-spacing:0.02em; }
        .forgot:hover { color:var(--blue-hi); }
        .btn-auth-primary { width:100%; padding:12px; background:var(--grad); border:none; border-radius:8px; font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:600; color:white; cursor:pointer; letter-spacing:0.04em; transition:all 0.2s; margin-bottom:14px; position:relative; overflow:hidden; box-shadow:0 4px 24px var(--glow-p); }
        .btn-auth-primary:hover { transform:translateY(-1px); box-shadow:0 8px 32px var(--glow-p); }
        .btn-auth-primary:disabled { opacity:0.6; cursor:not-allowed; transform:none; }
        .spinner { display:inline-block; width:13px; height:13px; border:2px solid rgba(255,255,255,0.3); border-top-color:white; border-radius:50%; animation:spin 0.7s linear infinite; vertical-align:middle; margin-right:6px; }
        @keyframes spin{to{transform:rotate(360deg)}}
        .auth-divider { display:flex; align-items:center; gap:10px; margin-bottom:14px; }
        .auth-div-line { flex:1; height:1px; background:var(--border); }
        .auth-div-text { font-size:10px; color:var(--text-faint); letter-spacing:0.08em; text-transform:uppercase; }
        .btn-github { width:100%; padding:11px; background:transparent; border:1px solid var(--border); border-radius:8px; font-family:'JetBrains Mono',monospace; font-size:12.5px; font-weight:400; color:var(--text-dim); cursor:pointer; display:flex; align-items:center; justify-content:center; gap:9px; transition:all 0.18s; letter-spacing:0.02em; }
        .btn-github:hover { border-color:rgba(120,80,255,0.35); color:var(--text); background:rgba(120,80,255,0.06); transform:translateY(-1px); }
        .auth-footer-note { text-align:center; font-size:11.5px; color:var(--text-faint); margin-top:18px; letter-spacing:0.02em; }
        .auth-footer-note button { background:none; border:none; color:var(--purple-hi); font-family:'JetBrains Mono',monospace; font-size:11.5px; cursor:pointer; padding:0; transition:color 0.15s; }
        .auth-footer-note button:hover { color:var(--blue-hi); }
        .field-reveal { animation:fieldIn 0.28s ease forwards; }
        @keyframes fieldIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}

        @media(max-width:900px) {
          .auth-page { grid-template-columns:1fr; }
          .auth-left { display:none; }
          .auth-right { padding:32px 20px; }
        }
      `}</style>

      <div className="auth-left">
        <div className="auth-glow-1" /><div className="auth-glow-2" />
        <div className="auth-left-content">
          <div className="auth-logo-row">
            <div className="auth-logo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            </div>
            <span className="auth-logo-text">DevHub</span>
            <span className="auth-logo-badge">BETA</span>
          </div>
          <div className="auth-tagline">Turn hackathon ideas into <span className="grad-text">production code.</span></div>
          <p className="auth-sub">Connect your repo. Get a full audit. Let the AI agent ship the fixes.</p>
          <div className="terminal">
            <div className="terminal-bar">
              <div className="dot dot-r"/><div className="dot dot-y"/><div className="dot dot-g"/>
              <span className="terminal-title">zsh — devhub</span>
            </div>
            <TypingAnimation />
          </div>
          <div className="stat-row">
            <div className="stat"><span className="stat-num">12k+</span><span className="stat-label">Engineers</span></div>
            <div className="stat-div"/>
            <div className="stat"><span className="stat-num">98%</span><span className="stat-label">Uptime</span></div>
            <div className="stat-div"/>
            <div className="stat"><span className="stat-num">4.9★</span><span className="stat-label">Rating</span></div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-right-glow"/>
        <div className={`auth-card ${mounted ? "visible" : ""}`}>
          <div className="auth-comment"><span className="c-slash">// </span>{mode === "login" ? "authenticate user session" : "create new user account"}</div>
          <div className="auth-title"><span className="accent">{">"} </span>{mode === "login" ? "Sign in" : "Register"}</div>
          <div className="auth-sub-sm">{mode === "login" ? "Welcome back. Resume where you left off." : "Join thousands of engineers shipping faster."}</div>

          <div className="auth-tabs">
            <button className={`auth-tab ${mode === "login" ? "active" : ""}`} onClick={() => handleSwitch("login")}>login()</button>
            <button className={`auth-tab ${mode === "signup" ? "active" : ""}`} onClick={() => handleSwitch("signup")}>register()</button>
          </div>

          {mode === "signup" && (
            <div className="auth-field field-reveal">
              <label><span className="lbl-dot"/>name</label>
              <input type="text" placeholder="Jane Doe" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}/>
            </div>
          )}
          <div className="auth-field">
            <label><span className="lbl-dot"/>email</label>
            <input type="email" placeholder="dev@example.com" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))}/>
          </div>
          <div className="auth-field">
            <label><span className="lbl-dot"/>password</label>
            <div className="input-wrap">
              <input type={showPw ? "text" : "password"} placeholder={mode === "signup" ? "min. 8 chars" : "••••••••••••"} className="pad-r" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))}/>
              <button className="eye-btn" type="button" onClick={() => setShowPw(v => !v)} tabIndex={-1}><EyeIcon open={showPw}/></button>
            </div>
          </div>
          {mode === "login" && <div className="forgot-row"><span className="forgot">// forgot password?</span></div>}

          <button className="btn-auth-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <><span className="spinner"/>running...</> : mode === "login" ? "$ auth login" : "$ auth register"}
          </button>
          <div className="auth-divider"><div className="auth-div-line"/><span className="auth-div-text">or continue with</span><div className="auth-div-line"/></div>
          <button className="btn-github" onClick={handleGithub} disabled={loading}><GitHubIcon/>github oauth</button>
          <p className="auth-footer-note">
            {mode === "login" ? <>No account? <button onClick={() => handleSwitch("signup")}>register()</button></> : <>Have an account? <button onClick={() => handleSwitch("login")}>login()</button></>}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────

const INITIAL_STATE: AppState = {
  page: "auth",
  authMethod: null,
  repoUrl: "",
  repoName: "",
  selectedItem: null,
  scanStatus: "idle",
};

export default function App() {
  const [state, setStateRaw] = useState<AppState>(INITIAL_STATE);
  const setState = (partial: Partial<AppState>) => setStateRaw(prev => ({ ...prev, ...partial }));

  const handleAuth = (method: "github" | "email") => {
    setState({ authMethod: method, page: "repo-connect", scanStatus: "idle" });
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <TopNav state={state} setState={setState} />
      {state.page === "auth" && <AuthPage onAuth={handleAuth} />}
      {state.page === "repo-connect" && <RepoConnectPage state={state} setState={setState} />}
      {state.page === "scanning" && state.scanStatus === "scanning" && <ScanningPage state={state} setState={setState} />} 
      {state.page === "roadmap" && <RoadmapPage state={state} setState={setState} />}
      {state.page === "step-detail" && state.selectedItem && <StepDetailPage state={state} setState={setState} />}
    </>
  );
}
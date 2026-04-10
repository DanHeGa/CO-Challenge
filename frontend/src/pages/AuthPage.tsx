import { useState, useEffect } from "react";
import type { AppState } from "../types";

interface Props {
  onAuth: (method: "github" | "email") => void;
}

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

type Mode = "login" | "signup";

const GitHubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
);

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>
    ) : (
      <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>
    )}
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
      const t = setTimeout(() => {
        setDisplayed(d => [...d, line]);
        setCharIdx(0);
        setLineIdx(l => l + 1);
      }, 420);
      return () => clearTimeout(t);
    }
  }, [lineIdx, charIdx, done]);

  const currentLine = lineIdx < TYPING_LINES.length ? TYPING_LINES[lineIdx].slice(0, charIdx) : "";

  return (
    <div className="terminal-body">
      {displayed.map((l, i) => (
        <div key={i} className={`term-line ${l.startsWith("✓") ? "term-success" : ""}`}>{l}</div>
      ))}
      {!done && (
        <div className="term-line term-active">
          {currentLine}<span className="cursor">▋</span>
        </div>
      )}
    </div>
  );
}

export default function AuthPage({ onAuth }: Props) {
  const [mode, setMode] = useState<Mode>("login");
  const [showPw, setShowPw] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);

  const handleSwitch = (m: Mode) => {
    setMode(m); setForm({ name: "", email: "", password: "" }); setSubmitted(false);
  };

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setTimeout(() => {
        onAuth("email");
      }, 800);
    }, 900);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600&family=Syne:wght@400;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg:        #080810;
          --bg2:       #0d0d1a;
          --surface:   #0f0f1e;
          --surface2:  #13132a;
          --border:    rgba(120, 80, 255, 0.15);
          --border-hi: rgba(120, 80, 255, 0.4);
          --purple:    #7c3aed;
          --purple-hi: #a855f7;
          --blue:      #3b82f6;
          --blue-hi:   #60a5fa;
          --cyan:      #22d3ee;
          --green:     #4ade80;
          --text:      #e2e0ff;
          --text-dim:  rgba(226,224,255,0.45);
          --text-faint:rgba(226,224,255,0.22);
          --glow-p:    rgba(124,58,237,0.3);
          --glow-b:    rgba(59,130,246,0.25);
          --grad:      linear-gradient(135deg, var(--purple) 0%, var(--blue) 100%);
          --input-bg:  rgba(120,80,255,0.04);
          --input-focus-bg: rgba(120,80,255,0.08);
        }

        body { background: var(--bg); }

        .page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'JetBrains Mono', monospace;
          background: var(--bg);
          overflow: hidden;
        }

        .left-panel {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 60px 56px;
          position: relative;
          background: var(--bg2);
          border-right: 1px solid var(--border);
          overflow: hidden;
        }
        .left-glow-1 {
          position: absolute;
          width: 360px; height: 360px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%);
          top: -80px; left: -80px;
          pointer-events: none;
        }
        .left-glow-2 {
          position: absolute;
          width: 280px; height: 280px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%);
          bottom: -60px; right: -40px;
          pointer-events: none;
        }
        .left-content { position: relative; z-index: 1; }

        .logo-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 56px;
        }
        .logo-icon {
          width: 38px; height: 38px;
          background: var(--grad);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 20px var(--glow-p);
        }
        .logo-text {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 18px;
          color: var(--text);
          letter-spacing: -0.02em;
        }
        .logo-badge {
          font-size: 9px;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 500;
          color: var(--cyan);
          border: 1px solid rgba(34,211,238,0.3);
          padding: 2px 6px;
          border-radius: 4px;
          letter-spacing: 0.08em;
          margin-left: 4px;
        }
        .left-tagline {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 34px;
          line-height: 1.15;
          color: var(--text);
          margin-bottom: 16px;
          letter-spacing: -0.03em;
        }
        .grad-text {
          background: var(--grad);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .left-sub {
          font-size: 13px;
          color: var(--text-dim);
          line-height: 1.7;
          margin-bottom: 44px;
          font-weight: 300;
          max-width: 340px;
        }

        .terminal {
          background: #08080f;
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04);
        }
        .terminal-bar {
          background: var(--surface2);
          padding: 10px 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          border-bottom: 1px solid var(--border);
        }
        .dot { width: 10px; height: 10px; border-radius: 50%; }
        .dot-r { background: #ff5f57; }
        .dot-y { background: #febc2e; }
        .dot-g { background: #28c840; }
        .terminal-title {
          font-size: 11px;
          color: var(--text-faint);
          margin-left: 8px;
          letter-spacing: 0.04em;
        }
        .terminal-body {
          padding: 16px 18px 20px;
          min-height: 96px;
          font-size: 12px;
          line-height: 1.8;
        }
        .term-line { color: var(--text-dim); }
        .term-active { color: var(--text); }
        .term-success { color: var(--green); }
        .cursor {
          display: inline-block;
          color: var(--purple-hi);
          animation: blink 1s step-end infinite;
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

        .stat-row {
          display: flex;
          gap: 24px;
          margin-top: 32px;
        }
        .stat { display: flex; flex-direction: column; gap: 3px; }
        .stat-num {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 700;
          background: var(--grad);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .stat-label { font-size: 11px; color: var(--text-faint); letter-spacing: 0.04em; }
        .stat-divider { width: 1px; background: var(--border); align-self: stretch; }

        .right-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 48px;
          position: relative;
          overflow: hidden;
        }
        .right-glow {
          position: absolute;
          width: 500px; height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 70%);
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }

        .card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 400px;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.55s ease, transform 0.55s ease;
        }
        .card.visible { opacity: 1; transform: translateY(0); }

        .card-header { margin-bottom: 28px; }
        .mode-comment {
          font-size: 11px;
          color: var(--text-faint);
          margin-bottom: 8px;
          letter-spacing: 0.02em;
        }
        .c-slash { color: var(--purple-hi); }
        .card-title {
          font-family: 'Syne', sans-serif;
          font-size: 26px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: -0.03em;
          margin-bottom: 4px;
        }
        .accent { color: var(--purple-hi); }
        .card-sub { font-size: 12px; color: var(--text-dim); font-weight: 300; }

        .tabs {
          display: flex;
          border: 1px solid var(--border);
          border-radius: 8px;
          overflow: hidden;
          margin-bottom: 26px;
        }
        .tab {
          flex: 1;
          padding: 9px 12px;
          background: transparent;
          border: none;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          font-weight: 500;
          color: var(--text-faint);
          cursor: pointer;
          transition: all 0.2s;
          letter-spacing: 0.03em;
          position: relative;
        }
        .tab + .tab { border-left: 1px solid var(--border); }
        .tab.active {
          background: linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(59,130,246,0.15) 100%);
          color: var(--text);
        }
        .tab.active::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 2px;
          background: var(--grad);
        }

        .field { margin-bottom: 14px; }
        .field label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 500;
          color: var(--text-faint);
          margin-bottom: 6px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .label-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--purple-hi);
          opacity: 0.6;
          flex-shrink: 0;
        }
        .input-wrap { position: relative; }
        .field input {
          width: 100%;
          padding: 11px 14px;
          background: var(--input-bg);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          font-weight: 300;
          color: var(--text);
          outline: none;
          transition: all 0.18s ease;
          letter-spacing: 0.01em;
        }
        .field input::placeholder { color: var(--text-faint); }
        .field input:hover { border-color: rgba(120,80,255,0.3); }
        .field input:focus {
          border-color: var(--purple-hi);
          background: var(--input-focus-bg);
          box-shadow: 0 0 0 3px rgba(124,58,237,0.15), 0 0 20px rgba(124,58,237,0.08);
        }
        .field input.pad-r { padding-right: 42px; }

        .eye-btn {
          position: absolute;
          right: 11px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none;
          cursor: pointer;
          color: var(--text-faint);
          display: flex; align-items: center;
          padding: 4px;
          border-radius: 4px;
          transition: color 0.15s;
        }
        .eye-btn:hover { color: var(--purple-hi); }

        .forgot-row { display: flex; justify-content: flex-end; margin-top: -6px; margin-bottom: 18px; }
        .forgot { font-size: 11px; color: var(--text-faint); cursor: pointer; transition: color 0.15s; letter-spacing: 0.02em; }
        .forgot:hover { color: var(--blue-hi); }

        .btn-primary {
          width: 100%;
          padding: 12px;
          background: var(--grad);
          border: none;
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          font-weight: 600;
          color: white;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: all 0.2s ease;
          margin-bottom: 14px;
          position: relative;
          overflow: hidden;
          box-shadow: 0 4px 24px var(--glow-p);
        }
        .btn-primary::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%);
          opacity: 0;
          transition: opacity 0.2s;
        }
        .btn-primary:hover::before { opacity: 1; }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 32px var(--glow-p); }
        .btn-primary:active { transform: translateY(0); }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        .spinner {
          display: inline-block;
          width: 13px; height: 13px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          vertical-align: middle;
          margin-right: 6px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .divider { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
        .div-line { flex: 1; height: 1px; background: var(--border); }
        .div-text { font-size: 10px; color: var(--text-faint); letter-spacing: 0.08em; text-transform: uppercase; }

        .btn-github {
          width: 100%;
          padding: 11px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12.5px;
          font-weight: 400;
          color: var(--text-dim);
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 9px;
          transition: all 0.18s ease;
          letter-spacing: 0.02em;
        }
        .btn-github:hover {
          border-color: rgba(120,80,255,0.35);
          color: var(--text);
          background: rgba(120,80,255,0.06);
          transform: translateY(-1px);
        }

        .footer-note { text-align: center; font-size: 11.5px; color: var(--text-faint); margin-top: 18px; letter-spacing: 0.02em; }
        .footer-note button {
          background: none; border: none;
          color: var(--purple-hi);
          font-family: 'JetBrains Mono', monospace;
          font-size: 11.5px;
          cursor: pointer; padding: 0;
          transition: color 0.15s;
        }
        .footer-note button:hover { color: var(--blue-hi); }

        .success-banner {
          display: flex; align-items: center; gap: 8px;
          background: rgba(74,222,128,0.07);
          border: 1px solid rgba(74,222,128,0.2);
          border-radius: 7px;
          padding: 9px 12px;
          margin-bottom: 16px;
          font-size: 12px;
          color: var(--green);
          animation: fadeUp 0.3s ease;
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(6px); } to { opacity:1; transform:translateY(0); } }

        .field-reveal { animation: fieldIn 0.28s ease forwards; }
        @keyframes fieldIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }

        @media (max-width: 900px) {
          .page { grid-template-columns: 1fr; }
          .left-panel { display: none; }
          .right-panel { padding: 32px 20px; }
        }
      `}</style>

      <div className="page">
        {/* LEFT PANEL */}
        <div className="left-panel">
          <div className="left-glow-1" />
          <div className="left-glow-2" />
          <div className="left-content">
            <div className="logo-row">
              <div className="logo-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
                </svg>
              </div>
              <span className="logo-text">Atlas Deployments</span>
              <span className="logo-badge">BETA</span>
            </div>

            <div className="left-tagline">
              Built for <span className="grad-text">engineers</span>,<br />by engineers.
            </div>

            <p className="left-sub">
              The platform where software teams collaborate, ship faster, and build things that actually matter.
            </p>

            <div className="terminal">
              <div className="terminal-bar">
                <div className="dot dot-r" />
                <div className="dot dot-y" />
                <div className="dot dot-g" />
                <span className="terminal-title">zsh — Atlas Deployments</span>
              </div>
              <TypingAnimation />
            </div>

            <div className="stat-row">
              <div className="stat">
                <span className="stat-num">12k+</span>
                <span className="stat-label">Engineers</span>
              </div>
              <div className="stat-divider" />
              <div className="stat">
                <span className="stat-num">98%</span>
                <span className="stat-label">Uptime</span>
              </div>
              <div className="stat-divider" />
              <div className="stat">
                <span className="stat-num">4.9★</span>
                <span className="stat-label">Rating</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="right-panel">
          <div className="right-glow" />
          <div className={`card ${mounted ? "visible" : ""}`}>

            <div className="card-header">
              <div className="mode-comment">
                <span className="c-slash">// </span>
                {mode === "login" ? "authenticate user session" : "create new user account"}
              </div>
              <div className="card-title">
                <span className="accent">{">"} </span>
                {mode === "login" ? "Sign in" : "Register"}
              </div>
              <div className="card-sub">
                {mode === "login" ? "Welcome back. Resume where you left off." : "Join thousands of engineers shipping faster."}
              </div>
            </div>

            <div className="tabs">
              <button className={`tab ${mode === "login" ? "active" : ""}`} onClick={() => handleSwitch("login")}>
                login()
              </button>
              <button className={`tab ${mode === "signup" ? "active" : ""}`} onClick={() => handleSwitch("signup")}>
                register()
              </button>
            </div>

            {submitted && (
              <div className="success-banner">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                {mode === "login" ? "Session started successfully." : "Account created. Welcome aboard."}
              </div>
            )}

            {mode === "signup" && (
              <div className="field field-reveal">
                <label><span className="label-dot" />name</label>
                <input type="text" placeholder="Jane Doe" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
            )}

            <div className="field">
              <label><span className="label-dot" />email</label>
              <input type="email" placeholder="dev@example.com" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>

            <div className="field">
              <label><span className="label-dot" />password</label>
              <div className="input-wrap">
                <input type={showPw ? "text" : "password"}
                  placeholder={mode === "signup" ? "min. 8 chars" : "••••••••••••"}
                  className="pad-r"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                <button className="eye-btn" type="button" onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                  <EyeIcon open={showPw} />
                </button>
              </div>
            </div>

            {mode === "login" && (
              <div className="forgot-row">
                <span className="forgot">// forgot password?</span>
              </div>
            )}

            <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading
                ? <><span className="spinner" />running...</>
                : mode === "login" ? "$ auth login" : "$ auth register"}
            </button>

            <div className="divider">
              <div className="div-line" />
              <span className="div-text">or continue with</span>
              <div className="div-line" />
            </div>

            <button className="btn-github" onClick={() => onAuth("github")}>
              <GitHubIcon />
              github oauth
            </button>

            <p className="footer-note">
              {mode === "login"
                ? <>No account? <button onClick={() => handleSwitch("signup")}>register()</button></>
                : <>Have an account? <button onClick={() => handleSwitch("login")}>login()</button></>}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
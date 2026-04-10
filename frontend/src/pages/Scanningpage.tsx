import { useState, useEffect } from "react";
import type { AppState } from "../types";

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

const SCAN_STEPS = [
  { label: "Cloning repository", detail: "Fetching latest commit tree...", duration: 900 },
  { label: "Parsing file structure", detail: "Mapping /src, /api, /models...", duration: 700 },
  { label: "Detecting language & stack", detail: "TypeScript, Node.js, PostgreSQL", duration: 600 },
  { label: "Scanning environment config", detail: "Checking .env, secrets, README...", duration: 800 },
  { label: "Analysing database schema", detail: "Inspecting migrations, seed files...", duration: 750 },
  { label: "Reviewing code structure", detail: "Controllers, services, routes...", duration: 700 },
  { label: "Running quality checks", detail: "ESLint config, naming conventions...", duration: 650 },
  { label: "Auditing error handling", detail: "Try/catch coverage, status codes...", duration: 600 },
  { label: "Security surface scan", detail: "Injection vectors, auth flows...", duration: 850 },
  { label: "Performance analysis", detail: "N+1 queries, indexes, caching...", duration: 700 },
  { label: "Scalability assessment", detail: "Statelessness, background jobs...", duration: 750 },
  { label: "Building roadmap", detail: "Prioritising findings by severity...", duration: 600 },
];

const LOG_LINES = [
  "→ git clone --depth=1 https://github.com/user/repo.git",
  "→ Resolving deltas: 100% (1432/1432)",
  "→ Detected: package.json, tsconfig.json",
  "→ Stack: Node 20 · TypeScript · Express · Prisma",
  "→ Found 3 env vars not in .env.example",
  "→ WARNING: potential hardcoded token in /config/db.ts:14",
  "→ Schema has 8 tables, 2 missing FK constraints",
  "→ ESLint not configured — using defaults",
  "→ 4 endpoints missing try/catch blocks",
  "→ No rate limiting found on /api/auth/*",
  "→ N+1 query detected in /services/user.ts:88",
  "→ ✓ Roadmap generated: 11 sections, 8 actionable items",
];

export default function ScanningPage({ state, setState }: Props) {
  const [stepIdx, setStepIdx] = useState(0);
  const [logLines, setLogLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let step = 0;
    let logIdx = 0;
    let prog = 0;

    const runStep = () => {
      if (step >= SCAN_STEPS.length) {
        setDone(true);
        setProgress(100);
        setTimeout(() => setState({ page: "roadmap", scanStatus: "done" }), 1200);
        return;
      }
      setStepIdx(step);
      prog = Math.round(((step + 1) / SCAN_STEPS.length) * 100);
      setProgress(prog);

      // Add log line every ~2 steps
      if (logIdx < LOG_LINES.length && step % 1 === 0) {
        setLogLines(l => [...l.slice(-8), LOG_LINES[logIdx++]]);
      }

      const dur = SCAN_STEPS[step].duration;
      step++;
      setTimeout(runStep, dur);
    };

    const t = setTimeout(runStep, 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="scan-page page-enter">
      <style>{`
        .scan-page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 32px 48px;
          background: var(--bg);
          position: relative;
          overflow: hidden;
        }

        .scan-orb-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 65%);
          top: 50%; left: 50%;
          transform: translate(-50%, -55%);
        }

        .scan-inner {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 600px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
        }

        /* Animated ring */
        .scan-ring-wrap {
          position: relative;
          width: 120px; height: 120px;
        }
        .scan-ring-bg {
          position: absolute; inset: 0;
          border-radius: 50%;
          border: 2px solid var(--border);
        }
        .scan-ring-svg {
          position: absolute; inset: -4px;
          width: calc(100% + 8px); height: calc(100% + 8px);
          animation: ${done ? "none" : "rotateScan 2s linear infinite"};
        }
        @keyframes rotateScan { to { transform: rotate(360deg); } }
        .scan-ring-inner {
          position: absolute; inset: 16px;
          border-radius: 50%;
          background: var(--surface);
          display: flex; align-items: center; justify-content: center;
          flex-direction: column;
          gap: 2px;
        }
        .scan-pct {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 800;
          background: var(--grad-text);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }
        .scan-pct-label { font-size: 9px; color: var(--text-faint); letter-spacing: 0.08em; }

        .scan-heading { text-align: center; }
        .scan-title {
          font-family: 'Syne', sans-serif;
          font-size: 26px;
          font-weight: 800;
          color: var(--text);
          letter-spacing: -0.03em;
          margin-bottom: 6px;
        }
        .scan-repo-name {
          font-size: 13px;
          color: var(--text-faint);
        }
        .scan-repo-name strong { color: var(--purple-hi); font-weight: 500; }

        /* Steps list */
        .scan-steps {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .scan-step {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 8px;
          transition: all 0.3s;
          font-size: 12px;
        }
        .scan-step.active {
          background: var(--purple-dim);
          border: 1px solid rgba(124,58,237,0.25);
        }
        .scan-step.completed {
          color: var(--text-dim);
        }
        .scan-step.pending { color: var(--text-faint); }

        .step-icon {
          width: 20px; height: 20px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          font-size: 10px;
        }
        .step-icon.done { background: var(--green-dim); color: var(--green); }
        .step-icon.active {
          background: var(--purple-dim);
          border: 1.5px solid var(--purple-hi);
        }
        .step-icon.pending { background: var(--surface2); color: var(--text-faint); border: 1px solid var(--border); }

        .spin-dot {
          width: 8px; height: 8px;
          border: 1.5px solid var(--purple-hi);
          border-top-color: transparent;
          border-radius: 50%;
          animation: spinDot 0.6s linear infinite;
        }
        @keyframes spinDot { to { transform: rotate(360deg); } }

        .step-label { flex: 1; }
        .step-detail { font-size: 10px; color: var(--text-faint); font-style: italic; }

        /* Terminal log */
        .scan-terminal {
          width: 100%;
          background: #06060e;
          border: 1px solid var(--border);
          border-radius: 10px;
          overflow: hidden;
        }
        .scan-term-bar {
          background: var(--surface2);
          padding: 8px 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          border-bottom: 1px solid var(--border);
          font-size: 10px;
          color: var(--text-faint);
        }
        .dot { width: 9px; height: 9px; border-radius: 50%; }
        .dot-r { background: #ff5f57; } .dot-y { background: #febc2e; } .dot-g { background: #28c840; }
        .scan-term-log {
          padding: 12px 14px;
          font-size: 11px;
          line-height: 1.9;
          min-height: 80px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        .scan-log-line {
          color: var(--text-dim);
          animation: logIn 0.2s ease;
        }
        .scan-log-line.warn { color: var(--yellow); }
        .scan-log-line.success { color: var(--green); }
        @keyframes logIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }

        .scan-done-banner {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          background: var(--green-dim);
          border: 1px solid rgba(74,222,128,0.25);
          border-radius: 8px;
          font-size: 13px;
          color: var(--green);
          animation: fadeUp 0.4s ease;
          width: 100%;
          justify-content: center;
        }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

      <div className="glow-orb scan-orb-1" />

      <div className="scan-inner">
        {/* Ring */}
        <div className="scan-ring-wrap">
          <div className="scan-ring-bg" />
          <svg className="scan-ring-svg" viewBox="0 0 136 136">
            <circle cx="68" cy="68" r="62" fill="none" stroke="url(#ringGrad)" strokeWidth="3"
              strokeDasharray={`${(progress / 100) * 389} 389`}
              strokeLinecap="round"
              style={{ transition: "stroke-dasharray 0.4s ease", transform: "rotate(-90deg)", transformOrigin: "68px 68px" }}
            />
            <defs>
              <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="scan-ring-inner">
            <span className="scan-pct">{progress}</span>
            <span className="scan-pct-label">%</span>
          </div>
        </div>

        <div className="scan-heading">
          <div className="scan-title">{done ? "Scan complete." : "Scanning codebase..."}</div>
          <div className="scan-repo-name">
            Analysing <strong>{state.repoName || "repository"}</strong>
          </div>
        </div>

        {/* Step list — show current + surrounding */}
        <div className="scan-steps">
          {SCAN_STEPS.map((step, i) => {
            const status = i < stepIdx ? "completed" : i === stepIdx ? "active" : "pending";
            if (i < stepIdx - 2 || i > stepIdx + 2) return null;
            return (
              <div key={i} className={`scan-step ${status}`}>
                <div className={`step-icon ${status === "completed" ? "done" : status === "active" ? "active" : "pending"}`}>
                  {status === "completed" ? "✓" : status === "active" ? <div className="spin-dot" /> : "·"}
                </div>
                <div className="step-label">
                  {step.label}
                  {status === "active" && <div className="step-detail">{step.detail}</div>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Terminal log */}
        <div className="scan-terminal">
          <div className="scan-term-bar">
            <div className="dot dot-r"/><div className="dot dot-y"/><div className="dot dot-g"/>
            <span style={{ marginLeft: "8px" }}>audit — {state.repoName}</span>
          </div>
          <div className="scan-term-log">
            {logLines.map((line, i) => (
              <div key={i} className={`scan-log-line ${line.includes("WARNING") ? "warn" : line.startsWith("→ ✓") ? "success" : ""}`}>
                {line}
              </div>
            ))}
          </div>
        </div>

        {done && (
          <div className="scan-done-banner">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            Scan complete — generating your roadmap...
          </div>
        )}
      </div>
    </div>
  );
}
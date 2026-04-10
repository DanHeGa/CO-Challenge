import { useState } from "react";
import type { AppState } from "../types";

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

const SEV_CONFIG = {
  critical: { label: "Critical",  color: "var(--red)",     bg: "var(--red-dim)",    border: "rgba(248,113,113,0.25)" },
  warning:  { label: "Warning",   color: "var(--yellow)",  bg: "var(--yellow-dim)", border: "rgba(251,191,36,0.25)" },
  info:     { label: "Review",    color: "var(--blue-hi)", bg: "var(--blue-dim)",   border: "rgba(96,165,250,0.25)" },
  good:     { label: "Good",      color: "var(--green)",   bg: "var(--green-dim)",  border: "rgba(74,222,128,0.25)" },
};

export default function StepDetailPage({ state, setState }: Props) {
  const item = state.selectedItem!;
  const cfg = SEV_CONFIG[item.severity];

  // Which substeps the user has ticked as resolved
  const [checked, setChecked] = useState<Set<string>>(new Set());
  // Whether user has clicked "I've reviewed all checks"
  const [reviewed, setReviewed] = useState(false);
  // Agent state
  const [agentAccepted, setAgentAccepted] = useState(false);
  const [agentDismissed, setAgentDismissed] = useState(false);

  const allChecked = checked.size === item.substeps.length;
  const uncheckedCount = item.substeps.length - checked.size;

  const toggle = (id: string) => {
    setChecked(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const markSectionDone = () => {
    const already = state.completedSections ?? [];
    if (!already.includes(item.id)) {
      setState({ completedSections: [...already, item.id], page: "roadmap", selectedItem: null });
    } else {
      setState({ page: "roadmap", selectedItem: null });
    }
  };

  return (
    <div className="sd-page page-enter">
      <style>{`
        @keyframes sdSpin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes agentIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }

        .sd-page {
          min-height: 100vh;
          padding: 80px 40px 60px;
          background: var(--bg);
          max-width: 860px;
          margin: 0 auto;
        }

        .sd-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--text-faint);
          cursor: pointer;
          margin-bottom: 28px;
          padding: 6px 0;
          border: none;
          background: none;
          font-family: 'JetBrains Mono', monospace;
          transition: color 0.15s;
        }
        .sd-back:hover { color: var(--purple-hi); }

        .sd-header {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 32px;
        }
        .sd-header-icon {
          width: 52px; height: 52px;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 24px;
          flex-shrink: 0;
        }
        .sd-header-meta { flex: 1; }
        .sd-header-top {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 6px;
          flex-wrap: wrap;
        }
        .sd-section-num { font-size: 11px; color: var(--text-faint); letter-spacing: 0.04em; }
        .sd-sev-badge {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 3px 9px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .sd-sev-dot { width: 5px; height: 5px; border-radius: 50%; }
        .sd-title {
          font-family: 'Syne', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: var(--text);
          letter-spacing: -0.03em;
          margin-bottom: 6px;
        }
        .sd-desc { font-size: 13px; color: var(--text-dim); font-weight: 300; line-height: 1.6; }

        /* Progress bar */
        .sd-check-progress {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 18px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 11px;
          margin-bottom: 20px;
        }
        .sd-check-track {
          flex: 1;
          height: 4px;
          background: var(--surface2);
          border-radius: 2px;
          overflow: hidden;
        }
        .sd-check-fill {
          height: 100%;
          background: var(--grad);
          border-radius: 2px;
          transition: width 0.3s ease;
        }
        .sd-check-label { font-size: 11px; color: var(--text-dim); white-space: nowrap; }
        .sd-check-label strong { color: var(--text); font-weight: 500; }

        /* Checklist */
        .sd-steps-label {
          font-size: 10px;
          color: var(--text-faint);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .sd-steps { display: flex; flex-direction: column; gap: 6px; margin-bottom: 28px; }

        .sd-step {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 13px 16px;
          display: flex;
          align-items: center;
          gap: 13px;
          cursor: pointer;
          transition: all 0.18s;
          user-select: none;
        }
        .sd-step:hover { border-color: var(--border-hi); background: var(--surface2); }
        .sd-step.is-checked { border-color: rgba(74,222,128,0.3); background: rgba(74,222,128,0.04); }

        .sd-checkbox {
          width: 22px; height: 22px;
          border-radius: 6px;
          border: 1.5px solid var(--border-hi);
          background: var(--surface2);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: all 0.18s;
        }
        .sd-step.is-checked .sd-checkbox {
          background: var(--green);
          border-color: var(--green);
        }
        .sd-step-content { flex: 1; min-width: 0; }
        .sd-step-label {
          font-size: 13px;
          font-weight: 500;
          color: var(--text);
          margin-bottom: 2px;
          transition: color 0.18s;
        }
        .sd-step.is-checked .sd-step-label {
          color: var(--text-dim);
          text-decoration: line-through;
          text-decoration-color: rgba(74,222,128,0.4);
        }
        .sd-step-desc { font-size: 11px; color: var(--text-dim); font-weight: 300; line-height: 1.5; }

        /* Review CTA */
        .sd-review-bar {
          padding: 18px 20px;
          background: var(--surface);
          border: 1px solid var(--border-hi);
          border-radius: 12px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          animation: fadeUp 0.3s ease;
        }
        .sd-review-info { font-size: 13px; color: var(--text-dim); }
        .sd-review-info strong { color: var(--text); font-weight: 500; }
        .btn-review {
          padding: 10px 22px;
          background: var(--grad);
          border: none;
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          font-weight: 600;
          color: white;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: all 0.2s;
          box-shadow: 0 4px 18px var(--glow-p);
          white-space: nowrap;
        }
        .btn-review:hover { transform: translateY(-1px); box-shadow: 0 6px 24px var(--glow-p); }
        .btn-review:disabled { opacity: 0.4; cursor: not-allowed; transform: none; box-shadow: none; }

        /* Agent CTA */
        .sd-agent {
          background: var(--surface);
          border: 1px solid var(--border-hi);
          border-radius: 16px;
          padding: 26px;
          position: relative;
          overflow: hidden;
          animation: agentIn 0.5s ease;
          margin-bottom: 16px;
        }
        .sd-agent-glow {
          position: absolute;
          width: 400px; height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%);
          top: -100px; right: -100px;
          pointer-events: none;
        }
        .sd-agent-top {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 18px;
        }
        .sd-agent-icon {
          width: 44px; height: 44px;
          background: var(--grad);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 0 24px var(--glow-p);
        }
        .sd-agent-label { font-size: 10px; color: var(--purple-hi); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 4px; }
        .sd-agent-title { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 800; color: var(--text); letter-spacing: -0.02em; margin-bottom: 4px; }
        .sd-agent-desc { font-size: 12px; color: var(--text-dim); font-weight: 300; line-height: 1.6; }

        .sd-agent-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 20px; }
        .sd-agent-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 12px;
          color: var(--text-dim);
        }
        .sd-agent-row-icon {
          width: 20px; height: 20px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          font-size: 10px;
        }

        .sd-agent-btns { display: flex; gap: 10px; flex-wrap: wrap; }
        .btn-agent-accept {
          padding: 12px 24px;
          background: var(--grad);
          border: none;
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          font-weight: 600;
          color: white;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: all 0.2s;
          box-shadow: 0 4px 20px var(--glow-p);
          display: flex; align-items: center; gap: 8px;
        }
        .btn-agent-accept:hover { transform: translateY(-1px); box-shadow: 0 8px 28px var(--glow-p); }
        .btn-agent-decline {
          padding: 12px 24px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          font-weight: 400;
          color: var(--text-faint);
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: all 0.18s;
        }
        .btn-agent-decline:hover { border-color: var(--border-hi); color: var(--text); }

        /* Accepted banner */
        .sd-accepted {
          display: flex; align-items: center; gap: 10px;
          padding: 14px 18px;
          background: var(--green-dim);
          border: 1px solid rgba(74,222,128,0.25);
          border-radius: 10px;
          font-size: 13px;
          color: var(--green);
          animation: fadeUp 0.3s ease;
          margin-bottom: 20px;
        }
        .sd-accepted span { font-weight: 300; font-size: 12px; }

        /* Mark as done final CTA */
        .sd-done-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 18px 20px;
          background: var(--green-dim);
          border: 1px solid rgba(74,222,128,0.25);
          border-radius: 12px;
          animation: fadeUp 0.3s ease;
          flex-wrap: wrap;
        }
        .sd-done-info { font-size: 13px; color: var(--green); font-weight: 300; }
        .sd-done-info strong { font-weight: 600; }
        .btn-done {
          padding: 10px 22px;
          background: var(--green);
          border: none;
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          font-weight: 600;
          color: #000;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: all 0.2s;
          white-space: nowrap;
          display: flex; align-items: center; gap: 6px;
        }
        .btn-done:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(74,222,128,0.3); }
      `}</style>

      {/* Back */}
      <button className="sd-back" onClick={() => setState({ page: "roadmap", selectedItem: null })}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
        </svg>
        back to roadmap
      </button>

      {/* Header */}
      <div className="sd-header">
        <div className="sd-header-icon">{item.icon}</div>
        <div className="sd-header-meta">
          <div className="sd-header-top">
            <span className="sd-section-num">section {item.section}</span>
            <div className="sd-sev-badge" style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
              <div className="sd-sev-dot" style={{ background: cfg.color }} />
              {cfg.label}
            </div>
          </div>
          <div className="sd-title">{item.title}</div>
          <div className="sd-desc">{item.description}</div>
        </div>
      </div>

      {/* Check progress */}
      <div className="sd-check-progress">
        <div className="sd-check-label">
          <strong>{checked.size}</strong> / {item.substeps.length} checks resolved
        </div>
        <div className="sd-check-track">
          <div className="sd-check-fill" style={{ width: `${(checked.size / item.substeps.length) * 100}%` }} />
        </div>
      </div>

      {/* Substep checklist */}
      <div className="sd-steps-label">// checklist — {item.substeps.length} items</div>
      <div className="sd-steps">
        {item.substeps.map(step => {
          const isChecked = checked.has(step.id);
          return (
            <div
              key={step.id}
              className={`sd-step ${isChecked ? "is-checked" : ""}`}
              onClick={() => toggle(step.id)}
            >
              <div className="sd-checkbox">
                {isChecked && (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </div>
              <div className="sd-step-content">
                <div className="sd-step-label">{step.label}</div>
                <div className="sd-step-desc">{step.description}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Review bar — always visible, disabled until all checked */}
      {!reviewed && (
        <div className="sd-review-bar">
          <div className="sd-review-info">
            {allChecked
              ? <>All checks reviewed. <strong>Ready to hand off to the AI agent.</strong></>
              : <><strong>{uncheckedCount} item{uncheckedCount !== 1 ? "s" : ""}</strong> still need your attention before continuing.</>
            }
          </div>
          <button
            className="btn-review"
            disabled={!allChecked}
            onClick={() => setReviewed(true)}
          >
            I've resolved all checks →
          </button>
        </div>
      )}

      {/* AI Agent CTA — shown after all checked and reviewed */}
      {reviewed && !agentAccepted && !agentDismissed && (
        <div className="sd-agent">
          <div className="sd-agent-glow" />
          <div className="sd-agent-top">
            <div className="sd-agent-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/><circle cx="19" cy="5" r="3"/>
              </svg>
            </div>
            <div>
              <div className="sd-agent-label">AI Agent</div>
              <div className="sd-agent-title">Want me to apply the fixes?</div>
              <div className="sd-agent-desc">
                I can automatically implement the changes for this section, open a pull request, and explain every modification made.
              </div>
            </div>
          </div>

          <div className="sd-agent-list">
            {item.substeps.map(s => (
              <div key={s.id} className="sd-agent-row">
                <div className="sd-agent-row-icon" style={{ background: "var(--purple-dim)", color: "var(--purple-hi)" }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <div style={{ flex: 1 }}>
                  <strong style={{ color: "var(--text)", fontWeight: 500 }}>{s.label}</strong>
                </div>
                <span style={{ fontSize: "9px", color: "var(--purple-hi)", fontWeight: 600, letterSpacing: "0.06em" }}>AUTO-FIX</span>
              </div>
            ))}
          </div>

          <div className="sd-agent-btns">
            <button className="btn-agent-accept" onClick={() => setAgentAccepted(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/><circle cx="19" cy="5" r="3"/>
              </svg>
              $ agent.apply_fixes()
            </button>
            <button className="btn-agent-decline" onClick={() => setAgentDismissed(true)}>
              I'll handle it myself
            </button>
          </div>
        </div>
      )}

      {/* Agent accepted */}
      {agentAccepted && (
        <div className="sd-accepted">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <div>
            <div style={{ fontWeight: 500, marginBottom: "2px" }}>Agent is working on the fixes...</div>
            <span>You'll receive a pull request once all changes are applied and tested.</span>
          </div>
        </div>
      )}

      {/* Mark section as done — shown after agent decision */}
      {reviewed && (agentAccepted || agentDismissed) && (
        <div className="sd-done-bar">
          <div className="sd-done-info">
            <strong>Section complete.</strong> Mark it as done to unlock the next section on the roadmap.
          </div>
          <button className="btn-done" onClick={markSectionDone}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Mark section as done
          </button>
        </div>
      )}
    </div>
  );
}
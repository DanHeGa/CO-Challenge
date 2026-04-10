import { useEffect, useState } from "react";
import type { AppState } from "../types";

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

type FixStatus = "ok" | "needs_fix";
type FixMode = "manual" | "agent" | null;
type FixState = "pending" | "ai-fixing" | "done";

type StepState = {
  id: string;
  status: FixStatus;
  mode: FixMode;
  state: FixState;
};

const SEV_CONFIG = {
  critical: { label: "Critical", color: "var(--red)",     bg: "var(--red-dim)",    border: "rgba(248,113,113,0.25)" },
  warning:  { label: "Warning",  color: "var(--yellow)",  bg: "var(--yellow-dim)", border: "rgba(251,191,36,0.25)"  },
  info:     { label: "Review",   color: "var(--blue-hi)", bg: "var(--blue-dim)",   border: "rgba(96,165,250,0.25)"  },
  good:     { label: "Good",     color: "var(--green)",   bg: "var(--green-dim)",  border: "rgba(74,222,128,0.25)"  },
};

export default function StepDetailPage({ state, setState }: Props) {
  const item = state.selectedItem!;
  const cfg = SEV_CONFIG[item.severity];

  const [stepsState, setStepsState] = useState<Record<string, StepState>>({});
  const [analysing, setAnalysing] = useState(true);

  // Simulated analysis on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      const result: Record<string, StepState> = {};
      item.substeps.forEach(step => {
        const needsFix = Math.random() > 0.5;
        result[step.id] = {
          id: step.id,
          status: needsFix ? "needs_fix" : "ok",
          mode: null,
          state: needsFix ? "pending" : "done",
        };
      });
      setStepsState(result);
      setAnalysing(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [item]);

  // AI auto-fix simulation
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    Object.values(stepsState).forEach(step => {
      if (step.mode === "agent" && step.state === "ai-fixing") {
        const t = setTimeout(() => {
          setStepsState(prev => ({
            ...prev,
            [step.id]: { ...prev[step.id], state: "done" },
          }));
        }, 1400 + Math.random() * 600);
        timers.push(t);
      }
    });
    return () => timers.forEach(clearTimeout);
  }, [stepsState]);

  const setMode = (id: string, mode: FixMode) => {
    setStepsState(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        mode,
        state: mode === "agent" ? "ai-fixing" : "pending",
      },
    }));
  };

  const cancelMode = (id: string) => {
    setStepsState(prev => ({
      ...prev,
      [id]: { ...prev[id], mode: null, state: "pending" },
    }));
  };

  const markDone = (id: string) => {
    setStepsState(prev => ({
      ...prev,
      [id]: { ...prev[id], state: "done" },
    }));
  };

  const steps = Object.values(stepsState);
  const totalSteps = steps.length;
  const resolvedCount = steps.filter(s => s.state === "done").length;
  const progressPct = totalSteps > 0 ? Math.round((resolvedCount / totalSteps) * 100) : 0;
  const allResolved = totalSteps > 0 && resolvedCount === totalSteps;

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
        .sd-page {
          min-height: 100vh;
          padding: 64px 40px 80px;
          background: var(--bg);
          max-width: 820px;
          margin: 0 auto;
        }

        /* ── Back ── */
        .sd-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-faint);
          cursor: pointer;
          margin-bottom: 36px;
          background: none;
          border: none;
          padding: 0;
          transition: color 0.15s;
        }
        .sd-back:hover { color: var(--text); }

        /* ── Header ── */
        .sd-header {
          display: flex;
          align-items: flex-start;
          gap: 18px;
          margin-bottom: 28px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border);
        }

        .sd-icon {
          width: 52px;
          height: 52px;
          border-radius: 12px;
          background: var(--surface2);
          border: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          flex-shrink: 0;
        }

        .sd-sev-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 3px 9px;
          border-radius: 99px;
          margin-bottom: 8px;
          border: 1px solid;
        }

        .sd-title {
          font-size: 24px;
          font-weight: 800;
          color: var(--text);
          margin-bottom: 6px;
          line-height: 1.25;
        }

        .sd-desc {
          font-size: 13px;
          color: var(--text-dim);
          line-height: 1.6;
        }

        /* ── Progress ── */
        .sd-progress {
          margin-bottom: 28px;
        }

        .sd-progress-labels {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: var(--text-faint);
          margin-bottom: 8px;
        }

        .sd-progress-track {
          height: 3px;
          background: var(--surface2);
          border-radius: 99px;
          overflow: hidden;
        }

        .sd-progress-fill {
          height: 100%;
          background: var(--green);
          border-radius: 99px;
          transition: width 0.45s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* ── Steps ── */
        .sd-steps { display: flex; flex-direction: column; gap: 8px; }

        .sd-step {
          padding: 18px 20px;
          border: 1px solid var(--border);
          border-radius: 12px;
          background: var(--surface);
          transition: border-color 0.2s, background 0.2s;
        }
        .sd-step.step-resolved {
          border-color: rgba(74, 222, 128, 0.3);
          background: var(--green-dim);
        }
        .sd-step.step-fixing {
          border-color: rgba(96, 165, 250, 0.3);
        }

        .sd-step-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
        }

        .sd-step-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text);
        }

        .sd-step-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .sd-badge {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 3px 9px;
          border-radius: 99px;
          white-space: nowrap;
        }

        .sd-step-desc {
          font-size: 12px;
          color: var(--text-dim);
          line-height: 1.65;
          margin-bottom: 14px;
        }

        /* ── Actions ── */
        .sd-actions { display: flex; gap: 8px; align-items: center; }

        .sd-btn {
          font-size: 12px;
          font-weight: 500;
          padding: 7px 14px;
          border-radius: 8px;
          cursor: pointer;
          border: 1px solid var(--border);
          background: var(--surface2);
          color: var(--text);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: opacity 0.15s, transform 0.1s;
        }
        .sd-btn:hover { opacity: 0.85; }
        .sd-btn:active { transform: scale(0.97); }

        .sd-btn-ai {
          background: var(--grad);
          border-color: transparent;
          color: #fff;
        }

        .sd-btn-confirm {
          background: var(--green);
          border-color: transparent;
          color: #000;
        }

        .sd-btn-ghost {
          background: transparent;
          color: var(--text-faint);
          border-color: transparent;
        }
        .sd-btn-ghost:hover { color: var(--text); background: var(--surface2); }

        /* ── AI spinner ── */
        .sd-ai-spinner {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--blue-hi);
        }

        .sd-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid var(--blue-dim);
          border-top-color: var(--blue-hi);
          border-radius: 50%;
          animation: sd-spin 0.7s linear infinite;
          flex-shrink: 0;
        }
        @keyframes sd-spin { to { transform: rotate(360deg); } }

        /* ── Section done ── */
        .sd-section-done {
          margin-top: 28px;
          padding-top: 28px;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .sd-section-done-btn {
          font-size: 13px;
          font-weight: 700;
          padding: 10px 20px;
          border-radius: 8px;
          background: var(--green);
          color: #000;
          border: none;
          cursor: pointer;
          transition: opacity 0.15s, transform 0.1s;
        }
        .sd-section-done-btn:hover { opacity: 0.85; }
        .sd-section-done-btn:active { transform: scale(0.97); }

        .sd-section-done-hint {
          font-size: 12px;
          color: var(--text-faint);
        }

        /* ── Skeleton ── */
        .sd-skeleton {
          height: 80px;
          border-radius: 12px;
          background: var(--surface2);
          animation: sd-pulse 1.4s ease-in-out infinite;
        }
        @keyframes sd-pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.45; }
        }

        /* ── Fade-in ── */
        @keyframes sd-fade-up {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sd-step { animation: sd-fade-up 0.22s ease both; }
      `}</style>

      {/* Back */}
      <button className="sd-back" onClick={() => setState({ page: "roadmap", selectedItem: null })}>
        ← back to roadmap
      </button>

      {/* Header */}
      <div className="sd-header">
        <div className="sd-icon">{item.icon}</div>
        <div>
          <div
            className="sd-sev-pill"
            style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}
          >
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: cfg.color, display: "inline-block" }} />
            {cfg.label}
          </div>
          <div className="sd-title">{item.title}</div>
          <div className="sd-desc">{item.description}</div>
        </div>
      </div>

      {/* Progress bar */}
      {!analysing && (
        <div className="sd-progress">
          <div className="sd-progress-labels">
            <span>{allResolved ? "All resolved" : `${resolvedCount} of ${totalSteps} resolved`}</span>
            <span>{progressPct}%</span>
          </div>
          <div className="sd-progress-track">
            <div className="sd-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {/* Steps */}
      <div className="sd-steps">
        {analysing
          ? item.substeps.map(step => (
              <div key={step.id} className="sd-skeleton" />
            ))
          : item.substeps.map((step, i) => {
              const s = stepsState[step.id];
              if (!s) return null;

              const isResolved = s.state === "done";
              const isFixing  = s.state === "ai-fixing";
              const needsFix  = s.status === "needs_fix";

              const dotColor = isResolved
                ? "var(--green)"
                : isFixing
                ? "var(--blue-hi)"
                : needsFix
                ? "var(--yellow)"
                : "var(--green)";

              return (
                <div
                  key={step.id}
                  className={`sd-step${isResolved ? " step-resolved" : ""}${isFixing ? " step-fixing" : ""}`}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  {/* Top row */}
                  <div className="sd-step-top">
                    <div className="sd-step-label">
                      <span className="sd-step-dot" style={{ background: dotColor }} />
                      {step.label}
                    </div>

                    {isResolved && (
                      <span className="sd-badge" style={{ background: "var(--green-dim)", color: "var(--green)" }}>
                        Resolved
                      </span>
                    )}
                    {!isResolved && !isFixing && needsFix && s.mode === null && (
                      <span className="sd-badge" style={{ background: "var(--yellow-dim)", color: "var(--yellow)" }}>
                        Action required
                      </span>
                    )}
                    {!isResolved && !isFixing && needsFix && s.mode === "manual" && (
                      <span className="sd-badge" style={{ background: "var(--yellow-dim)", color: "var(--yellow)" }}>
                        Manual fix
                      </span>
                    )}
                    {isFixing && (
                      <span className="sd-badge" style={{ background: "var(--blue-dim)", color: "var(--blue-hi)" }}>
                        AI fixing…
                      </span>
                    )}
                    {!needsFix && !isFixing && (
                      <span className="sd-badge" style={{ background: "var(--green-dim)", color: "var(--green)" }}>
                        No issues
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <div className="sd-step-desc">{step.description}</div>

                  {/* Actions */}
                  {needsFix && !isResolved && (
                    <>
                      {s.mode === null && (
                        <div className="sd-actions">
                          <button className="sd-btn sd-btn-ai" onClick={() => setMode(step.id, "agent")}>
                            Let AI fix
                          </button>
                          <button className="sd-btn" onClick={() => setMode(step.id, "manual")}>
                            Fix manually
                          </button>
                        </div>
                      )}

                      {s.mode === "manual" && !isFixing && (
                        <div className="sd-actions">
                          <button className="sd-btn sd-btn-confirm" onClick={() => markDone(step.id)}>
                            Mark as fixed
                          </button>
                          <button className="sd-btn sd-btn-ghost" onClick={() => cancelMode(step.id)}>
                            Cancel
                          </button>
                        </div>
                      )}

                      {isFixing && (
                        <div className="sd-ai-spinner">
                          <div className="sd-spinner" />
                          Applying fix automatically…
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
      </div>

      {/* Section complete */}
      {allResolved && !analysing && (
        <div className="sd-section-done">
          <button className="sd-section-done-btn" onClick={markSectionDone}>
            Mark section as done
          </button>
          <span className="sd-section-done-hint">All items resolved. Nice work.</span>
        </div>
      )}
    </div>
  );
}
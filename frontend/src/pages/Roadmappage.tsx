import { useState } from "react";
import { ROADMAP_DATA } from "../data";
import type { AppState, RoadmapItem } from "../types";

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

const SEV_CONFIG = {
  critical: { label: "Critical", color: "var(--red)",     bg: "var(--red-dim)",    border: "rgba(248,113,113,0.25)" },
  warning:  { label: "Warning",  color: "var(--yellow)",  bg: "var(--yellow-dim)", border: "rgba(251,191,36,0.25)" },
  info:     { label: "Review",   color: "var(--blue-hi)", bg: "var(--blue-dim)",   border: "rgba(96,165,250,0.25)" },
  good:     { label: "Good",     color: "var(--green)",   bg: "var(--green-dim)",  border: "rgba(74,222,128,0.25)" },
};

const PHASES = [
  { label: "// phase 01 — foundation",          ids: ["config-env", "data-db", "code-structure"] },
  { label: "// phase 02 — quality & security",  ids: ["code-quality", "error-handling", "security"] },
  { label: "// phase 03 — performance & scale", ids: ["performance", "scalability"] },
  { label: "// phase 04 — ship readiness",      ids: ["testing", "deployment", "documentation"] },
];

type NodeStatus = "completed" | "active" | "locked";

export default function RoadmapPage({ state, setState }: Props) {
  const completedSections: Set<string> = new Set(state.completedSections ?? []);

  const getStatus = (item: RoadmapItem, globalIndex: number): NodeStatus => {
    if (completedSections.has(item.id)) return "completed";
    if (globalIndex === 0) return "active";
    const prev = ROADMAP_DATA[globalIndex - 1];
    if (completedSections.has(prev.id)) return "active";
    return "locked";
  };

  const openItem = (item: RoadmapItem, status: NodeStatus) => {
    if (status === "locked") return;
    setState({ page: "step-detail", selectedItem: item });
  };

  const completedCount = completedSections.size;
  const totalCount = ROADMAP_DATA.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="rm-page page-enter">
      <style>{`
        .rm-page {
          min-height: 100vh;
          padding: 80px 40px 60px;
          background: var(--bg);
          max-width: 1100px;
          margin: 0 auto;
        }
        .rm-eyebrow {
          font-size: 11px;
          color: var(--purple-hi);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .rm-eyebrow-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--green);
          animation: rmPulse 2s ease-in-out infinite;
        }
        @keyframes rmPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.8)} }
        .rm-title {
          font-family: 'Syne', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: var(--text);
          letter-spacing: -0.03em;
          margin-bottom: 8px;
          line-height: 1.1;
        }
        .rm-subtitle {
          font-size: 13px;
          color: var(--text-dim);
          font-weight: 300;
          margin-bottom: 24px;
        }
        .rm-subtitle strong { color: var(--text); font-weight: 500; }

        .rm-progress-wrap { margin-bottom: 36px; }
        .rm-progress-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 11px;
          color: var(--text-faint);
        }
        .rm-progress-pct {
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: var(--text);
        }
        .rm-progress-track {
          width: 100%;
          height: 4px;
          background: var(--surface2);
          border-radius: 2px;
          overflow: hidden;
        }
        .rm-progress-fill {
          height: 100%;
          background: var(--grad);
          border-radius: 2px;
          transition: width 0.5s ease;
        }

        .rm-timeline {
          position: relative;
          padding-left: 44px;
        }
        .rm-timeline-line {
          position: absolute;
          left: 15px;
          top: 8px;
          bottom: 8px;
          width: 2px;
          background: linear-gradient(180deg, var(--purple) 0%, var(--blue) 100%);
          opacity: 0.2;
          border-radius: 2px;
        }
        .rm-phase { margin-bottom: 36px; }
        .rm-phase-label {
          font-size: 10px;
          color: var(--text-faint);
          letter-spacing: 0.12em;
          text-transform: uppercase;
          margin-bottom: 14px;
          padding-left: 4px;
        }
        .rm-phase-row {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .rm-node {
          position: relative;
          flex: 1;
          min-width: 200px;
          max-width: 280px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: all 0.22s;
        }
        .rm-node::before {
          content: '';
          position: absolute;
          left: -31px;
          top: 50%;
          transform: translateY(-50%);
          width: 13px; height: 13px;
          border-radius: 50%;
          border: 2px solid var(--border);
          background: var(--bg);
          transition: all 0.2s;
        }

        .rm-node.status-active { cursor: pointer; }
        .rm-node.status-active:hover {
          border-color: var(--border-hi);
          transform: translateY(-2px) translateX(2px);
          box-shadow: 0 10px 36px rgba(0,0,0,0.4);
        }
        .rm-node.sev-critical.status-active::before { border-color: var(--red);     box-shadow: 0 0 6px rgba(248,113,113,0.5); }
        .rm-node.sev-warning.status-active::before  { border-color: var(--yellow);  box-shadow: 0 0 6px rgba(251,191,36,0.5); }
        .rm-node.sev-info.status-active::before     { border-color: var(--blue-hi); box-shadow: 0 0 6px rgba(96,165,250,0.5); }
        .rm-node.sev-good.status-active::before     { border-color: var(--green);   box-shadow: 0 0 6px rgba(74,222,128,0.5); }

        .rm-node.status-completed {
          cursor: pointer;
          border-color: rgba(74,222,128,0.25);
          background: rgba(74,222,128,0.05);
        }
        .rm-node.status-completed::before {
          border-color: var(--green);
          background: var(--green);
          box-shadow: 0 0 8px rgba(74,222,128,0.5);
        }
        .rm-node.status-completed:hover {
          border-color: rgba(74,222,128,0.5);
          transform: translateY(-2px) translateX(2px);
        }

        .rm-node.status-locked {
          cursor: not-allowed;
          opacity: 0.35;
          pointer-events: none;
        }

        .rm-node-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .rm-node-icon { font-size: 18px; line-height: 1; }

        .rm-badge {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 3px 8px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .rm-badge-dot { width: 5px; height: 5px; border-radius: 50%; }

        .rm-node-title {
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: var(--text);
          letter-spacing: -0.02em;
          line-height: 1.3;
        }
        .rm-node.status-completed .rm-node-title { color: var(--green); }

        .rm-node-desc {
          font-size: 11px;
          color: var(--text-dim);
          font-weight: 300;
          line-height: 1.55;
        }

        .rm-node-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 10px;
          border-top: 1px solid var(--border);
          margin-top: auto;
        }
        .rm-node.status-completed .rm-node-footer { border-top-color: rgba(74,222,128,0.15); }

        .rm-node-checks { font-size: 10px; color: var(--text-faint); }
        .rm-node-cta {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          font-weight: 500;
          transition: gap 0.15s;
        }
        .rm-node.status-active .rm-node-cta { color: var(--purple-hi); }
        .rm-node.status-completed .rm-node-cta { color: var(--green); }
        .rm-node.status-locked .rm-node-cta { color: var(--text-faint); }
        .rm-node.status-active:hover .rm-node-cta,
        .rm-node.status-completed:hover .rm-node-cta { gap: 7px; }
      `}</style>

      <div className="rm-eyebrow">
        <span className="rm-eyebrow-dot" />
        scan complete — {state.repoName}
      </div>
      <h1 className="rm-title">Production <span className="grad-text">Roadmap</span></h1>
      <p className="rm-subtitle">
        <strong>{totalCount} audit sections</strong> · Complete each section in order to unlock the next.
      </p>

      <div className="rm-progress-wrap">
        <div className="rm-progress-header">
          <span>{completedCount} of {totalCount} sections resolved</span>
          <span className="rm-progress-pct">{progressPct}%</span>
        </div>
        <div className="rm-progress-track">
          <div className="rm-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="rm-timeline">
        <div className="rm-timeline-line" />
        {PHASES.map(phase => {
          const items = phase.ids
            .map(id => ROADMAP_DATA.find(r => r.id === id))
            .filter((r): r is RoadmapItem => !!r);

          return (
            <div key={phase.label} className="rm-phase">
              <div className="rm-phase-label">{phase.label}</div>
              <div className="rm-phase-row">
                {items.map(item => {
                  const globalIndex = ROADMAP_DATA.findIndex(r => r.id === item.id);
                  const nodeStatus = getStatus(item, globalIndex);
                  const cfg = SEV_CONFIG[item.severity];

                  const badge = nodeStatus === "completed"
                    ? <div className="rm-badge" style={{ background: "var(--green-dim)", border: "1px solid rgba(74,222,128,0.3)", color: "var(--green)" }}>
                        <div className="rm-badge-dot" style={{ background: "var(--green)" }} /> Done
                      </div>
                    : nodeStatus === "locked"
                    ? <div className="rm-badge" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text-faint)" }}>
                        🔒 Locked
                      </div>
                    : <div className="rm-badge" style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
                        <div className="rm-badge-dot" style={{ background: cfg.color }} /> {cfg.label}
                      </div>;

                  const cta = nodeStatus === "locked"
                    ? "🔒 Locked"
                    : nodeStatus === "completed"
                    ? "Review ✓"
                    : <>Start checks <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></>;

                  return (
                    <div
                      key={item.id}
                      className={`rm-node sev-${item.severity} status-${nodeStatus}`}
                      onClick={() => openItem(item, nodeStatus)}
                    >
                      <div className="rm-node-top">
                        <span className="rm-node-icon">{item.icon}</span>
                        {badge}
                      </div>
                      <div className="rm-node-title">{item.title}</div>
                      <div className="rm-node-desc">{item.description}</div>
                      <div className="rm-node-footer">
                        <span className="rm-node-checks">{item.substeps.length} checks</span>
                        <span className="rm-node-cta">{cta}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
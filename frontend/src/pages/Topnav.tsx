import type { AppState } from "../types";

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

const CODE_ICON = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
  </svg>
);

const BREADCRUMBS: Partial<Record<AppState["page"], { label: string; page: AppState["page"] }[]>> = {
  "repo-connect": [{ label: "home", page: "repo-connect" }],
  "scanning":     [{ label: "home", page: "repo-connect" }, { label: "scanning", page: "scanning" }],
  "roadmap":      [{ label: "home", page: "repo-connect" }, { label: "roadmap", page: "roadmap" }],
  "step-detail":  [{ label: "home", page: "repo-connect" }, { label: "roadmap", page: "roadmap" }, { label: "detail", page: "step-detail" }],
};

export default function TopNav({ state, setState }: Props) {
  if (state.page === "auth") return null;

  const crumbs = BREADCRUMBS[state.page] || [];

  return (
    <nav className="topnav">
      <div className="topnav-logo">
        <div className="topnav-logo-icon">{CODE_ICON}</div>
        <span className="topnav-logo-text">Atlas Deployments</span>
        <span className="topnav-badge">BETA</span>
        {crumbs.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginLeft: "16px" }}>
            {crumbs.map((c, i) => (
              <span key={c.page} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                {i > 0 && <span style={{ color: "var(--text-faint)", fontSize: "12px" }}>/</span>}
                <button
                  onClick={() => c.page !== "scanning" && setState({ page: c.page, selectedItem: c.page !== "step-detail" ? null : state.selectedItem })}
                  style={{
                    background: "none", border: "none",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "11px",
                    color: i === crumbs.length - 1 ? "var(--purple-hi)" : "var(--text-faint)",
                    cursor: c.page !== "scanning" ? "pointer" : "default",
                    padding: 0,
                    transition: "color 0.15s",
                  }}
                >
                  {c.label}
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="topnav-right">
        {state.repoName && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--text-faint)" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
            <span style={{ color: "var(--text)", fontWeight: 500 }}>{state.repoName}</span>
          </div>
        )}
        <div className="topnav-user">
          <div className="avatar">
            {state.authMethod === "github" ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
            ) : "J"}
          </div>
          <span style={{ fontSize: "12px" }}>
            {state.authMethod === "github" ? "github user" : "dev@example.com"}
          </span>
        </div>
        <button
          onClick={() => setState({ page: "auth", authMethod: null, repoUrl: "", repoName: "", selectedItem: null })}
          style={{ background: "none", border: "1px solid var(--border)", borderRadius: "6px", padding: "5px 12px", fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "var(--text-faint)", cursor: "pointer", transition: "all 0.15s" }}
          onMouseOver={e => (e.currentTarget.style.borderColor = "var(--border-hi)", e.currentTarget.style.color = "var(--text)")}
          onMouseOut={e => (e.currentTarget.style.borderColor = "var(--border)", e.currentTarget.style.color = "var(--text-faint)")}
        >
          logout
        </button>
      </div>
    </nav>
  );
}
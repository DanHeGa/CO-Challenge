import { useState, useEffect } from "react";
import type { AppState } from "../types";
import { supabase } from "../supabaseClient";

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

const MOCK_REPOS = [
  { name: "my-saas-app", desc: "Full-stack SaaS starter", lang: "TypeScript", updated: "2h ago", private: false },
  { name: "api-gateway", desc: "REST/GraphQL gateway service", lang: "Go", updated: "1d ago", private: true },
  { name: "ml-pipeline", desc: "Data ingestion pipeline", lang: "Python", updated: "3d ago", private: false },
  { name: "mobile-client", desc: "React Native app", lang: "TypeScript", updated: "5d ago", private: false },
  { name: "infra-terraform", desc: "AWS infrastructure as code", lang: "HCL", updated: "1w ago", private: true },
];

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  Go: "#00add8",
  Python: "#3572a5",
  HCL: "#844fba",
  JavaScript: "#f1e05a",
};

export default function RepoConnectPage({ state, setState }: Props) {
  const isGithub = state.authMethod === "github";
  const [tab, setTab] = useState<"github" | "url">(isGithub ? "github" : "url");
  const [search, setSearch] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [urlError, setUrlError] = useState("");

  const [repos, setRepos] = useState([]);

  // Retrieve token fron localstorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("session");
    if (stored) {
      const session = JSON.parse(stored);
      if (session.provider === "github") {
        setState({ authMethod: "github", githubToken: session.provider_token });
      }
    }
  }, [setState]);

  useEffect(() => {
    const fetchGithubToken = async () => {
      let githubToken = null;

      // Intentar obtener el token desde Supabase
      try {
        const { data: session } = await supabase.auth.getSession();
        githubToken = session?.session?.provider_token;
      } catch (error) {
        console.error("Error fetching session from Supabase:", error);
      }

      // Si no se encuentra en Supabase, intentar desde localStorage
      if (!githubToken) {
        const stored = localStorage.getItem("session");
        if (stored) {
          const session = JSON.parse(stored);
          if (session.provider === "github") {
            githubToken = session.provider_token;
          }
        }
      }

      // Actualizar el estado global si se encuentra el token
      if (githubToken) {
        setState({ authMethod: "github", githubToken });
      } else {
        console.error("No GitHub token found.");
      }
    };

    if (isGithub && !state.githubToken) {
      fetchGithubToken();
    }
  }, [isGithub, state.githubToken, setState]);

  useEffect(() => {
    if (isGithub && state.githubToken) {
      fetch("https://api.github.com/user/repos", {
        headers: {
          Authorization: `Bearer ${state.githubToken}`,
        },
      })
        .then(res => {
          if (!res.ok) {
            throw new Error(`GitHub API error: ${res.status}`);
          }
          return res.json();
        })
        .then(data => {
          console.log("Fetched repos:", data);
          const mapped = data.map((r: any) => ({
            name: r.name,
            desc: r.description || "No description",
            lang: r.language || "Unknown",
            updated: r.pushed_at ? new Date(r.pushed_at).toLocaleDateString() : "Unknown",
            private: r.private,
          }));
          setRepos(mapped);
        })
        .catch(err => {
          console.error("Failed to fetch repos:", err);
        });
    }
  }, [isGithub, state.githubToken]);

  const filtered = repos.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.desc.toLowerCase().includes(search.toLowerCase())
  );

  const handleContinue = () => {
    if (tab === "github") {
      if (!selected) return;
      setState({ page: "scanning", repoName: selected, repoUrl: `https://github.com/user/${selected}`, scanStatus: "scanning" });
    } else {
      if (!urlInput.trim()) { setUrlError("Please enter a repository URL."); return; }
      if (!urlInput.startsWith("https://github.com/")) { setUrlError("Must be a valid github.com URL."); return; }
      const parts = urlInput.replace("https://github.com/", "").split("/").filter(Boolean);
      if (parts.length < 2) { setUrlError("URL must include owner and repo name."); return; }
      setState({ page: "scanning", repoName: parts[1], repoUrl: urlInput, scanStatus: "scanning" });
    }
  };

  const isValidGithubUrl = urlInput.startsWith("https://github.com/");

  const isButtonDisabled =
    tab === "github"
      ? !selected
      : !isValidGithubUrl;

  return (
    <div className="rcp-page page-enter">
      <style>{`
        .rcp-page {
          min-height: 100vh;
          padding: 80px 32px 48px;
          display: flex;
          flex-direction: column;
          align-items: center;
          background: var(--bg);
        }

        .rcp-hero { text-align: center; margin-bottom: 40px; max-width: 560px; }
        .rcp-eyebrow {
          font-size: 11px;
          color: var(--purple-hi);
          letter-spacing: 0.12em;
          text-transform: uppercase;
          margin-bottom: 12px;
        }
        .rcp-eyebrow span { color: var(--text-faint); margin: 0 6px; }
        .rcp-title {
          font-family: 'Syne', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: var(--text);
          letter-spacing: -0.03em;
          line-height: 1.15;
          margin-bottom: 12px;
        }
        .rcp-sub { font-size: 13px; color: var(--text-dim); font-weight: 300; line-height: 1.7; }

        .rcp-card {
          width: 100%;
          max-width: 640px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;

          display: flex;
          flex-direction: column;
          max-height: 70vh; 
        }

        .rcp-tabs {
          display: flex;
          border-bottom: 1px solid var(--border);
        }
        .rcp-tab {
          flex: 1;
          padding: 14px 16px;
          background: transparent;
          border: none;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          font-weight: 500;
          color: var(--text-faint);
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          letter-spacing: 0.03em;
          position: relative;
        }
        .rcp-tab + .rcp-tab { border-left: 1px solid var(--border); }
        .rcp-tab.active { color: var(--text); background: var(--purple-dim); }
        .rcp-tab.active::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 2px;
          background: var(--grad);
        }
        .rcp-tab-disabled { opacity: 0.35; cursor: not-allowed; }

        .rcp-body {
          padding: 24px;
          overflow-y: auto; 
          flex: 1; 
        }

        /* GitHub repo list */
        .rcp-search-wrap { position: relative; margin-bottom: 16px; }
        .rcp-search-icon {
          position: absolute;
          left: 12px; top: 50%;
          transform: translateY(-50%);
          color: var(--text-faint);
        }
        .rcp-search {
          width: 100%;
          padding: 10px 12px 10px 36px;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          font-weight: 300;
          color: var(--text);
          outline: none;
          transition: border-color 0.18s, box-shadow 0.18s;
        }
        .rcp-search::placeholder { color: var(--text-faint); }
        .rcp-search:focus {
          border-color: var(--purple-hi);
          box-shadow: 0 0 0 3px rgba(124,58,237,0.15);
        }

        .rcp-repo-list { display: flex; flex-direction: column; gap: 6px; max-height: 320px; overflow-y: auto; padding-right: 2px; }
        .rcp-repo-item {
          padding: 12px 14px;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.18s;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .rcp-repo-item:hover { border-color: var(--border-hi); background: var(--surface3); }
        .rcp-repo-item.selected {
          border-color: var(--purple-hi);
          background: var(--purple-dim);
          box-shadow: 0 0 0 3px rgba(124,58,237,0.1);
        }
        .rcp-repo-radio {
          width: 16px; height: 16px;
          border-radius: 50%;
          border: 1.5px solid var(--border-hi);
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
        }
        .rcp-repo-item.selected .rcp-repo-radio {
          border-color: var(--purple-hi);
          background: var(--purple-hi);
        }
        .rcp-repo-radio-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: white;
          opacity: 0;
          transition: opacity 0.15s;
        }
        .rcp-repo-item.selected .rcp-repo-radio-dot { opacity: 1; }

        .rcp-repo-info { flex: 1; min-width: 0; }
        .rcp-repo-name-row { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
        .rcp-repo-name { font-size: 13px; font-weight: 500; color: var(--text); }
        .rcp-lock-badge {
          font-size: 10px;
          color: var(--text-faint);
          border: 1px solid var(--border);
          padding: 1px 5px;
          border-radius: 3px;
          letter-spacing: 0.04em;
        }
        .rcp-repo-desc { font-size: 11px; color: var(--text-dim); font-weight: 300; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .rcp-repo-meta { display: flex; align-items: center; gap: 10px; margin-top: 5px; }
        .rcp-lang-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .rcp-lang-name { font-size: 11px; color: var(--text-faint); }
        .rcp-updated { font-size: 11px; color: var(--text-faint); }

        /* URL input panel */
        .rcp-url-section { display: flex; flex-direction: column; gap: 16px; }
        .rcp-url-hint {
          font-size: 12px;
          color: var(--text-dim);
          line-height: 1.6;
          padding: 12px 14px;
          background: var(--purple-dim);
          border: 1px solid rgba(124,58,237,0.2);
          border-radius: 8px;
        }
        .rcp-url-hint code {
          color: var(--cyan);
          background: rgba(34,211,238,0.1);
          padding: 1px 5px;
          border-radius: 3px;
          font-family: 'JetBrains Mono', monospace;
        }
        .rcp-field label {
          display: block;
          font-size: 11px;
          font-weight: 500;
          color: var(--text-faint);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .rcp-field input {
          width: 100%;
          padding: 11px 14px;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          font-weight: 300;
          color: var(--text);
          outline: none;
          transition: all 0.18s;
        }
        .rcp-field input::placeholder { color: var(--text-faint); }
        .rcp-field input:focus {
          border-color: var(--purple-hi);
          box-shadow: 0 0 0 3px rgba(124,58,237,0.15);
          background: rgba(120,80,255,0.05);
        }
        .rcp-field input.error-state { border-color: var(--red); box-shadow: 0 0 0 3px rgba(248,113,113,0.12); }
        .rcp-error { font-size: 11px; color: var(--red); margin-top: 5px; }

        /* Footer */
        .rcp-footer {
          padding: 16px 24px 24px;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;

          background: var(--surface); 
        }
        .rcp-footer-info { font-size: 11px; color: var(--text-faint); }
        .rcp-footer-info strong { color: var(--purple-hi); font-weight: 500; }

        .btn-primary {
          padding: 11px 24px;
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
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 28px var(--glow-p); }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
      `}</style>

      <div className="rcp-hero">
        <div className="rcp-eyebrow">step 01 <span>/</span> connect repository</div>
        <h1 className="rcp-title">
          Which repo are we<br /><span className="grad-text">auditing?</span>
        </h1>
        <p className="rcp-sub">
          Select a GitHub repository or paste a public URL.<br />
          We'll scan the codebase and build your production roadmap.
        </p>
      </div>

      <div className="rcp-card">
        <div className="rcp-tabs">
          <button
            className={`rcp-tab ${tab === "github" ? "active" : ""} ${!isGithub ? "rcp-tab-disabled" : ""}`}
            onClick={() => isGithub && setTab("github")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
            Your Repositories
            {!isGithub && <span style={{ fontSize: "10px", color: "var(--text-faint)", marginLeft: "4px" }}>(GitHub login required)</span>}
          </button>
          <button
            className={`rcp-tab ${tab === "url" ? "active" : ""}`}
            onClick={() => setTab("url")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
            Public URL
          </button>
        </div>

        <div className="rcp-body">
          {tab === "github" ? (
            <>
              <div className="rcp-search-wrap">
                <span className="rcp-search-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <input
                  className="rcp-search"
                  placeholder="Search repositories..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="rcp-repo-list">
                {filtered.map(repo => (
                  <div
                    key={repo.name}
                    className={`rcp-repo-item ${selected === repo.name ? "selected" : ""}`}
                    onClick={() => setSelected(repo.name)}
                  >
                    <div className="rcp-repo-radio">
                      <div className="rcp-repo-radio-dot" />
                    </div>
                    <div className="rcp-repo-info">
                      <div className="rcp-repo-name-row">
                        <span className="rcp-repo-name">{repo.name}</span>
                        {repo.private && <span className="rcp-lock-badge">private</span>}
                      </div>
                      <div className="rcp-repo-desc">{repo.desc}</div>
                      <div className="rcp-repo-meta">
                        <span className="rcp-lang-dot" style={{ background: LANG_COLORS[repo.lang] || "#888" }} />
                        <span className="rcp-lang-name">{repo.lang}</span>
                        <span className="rcp-updated">updated {repo.updated}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rcp-url-section">
              <div className="rcp-url-hint">
                Paste any public GitHub repository URL.<br />
                Example: <code>https://github.com/owner/repo-name</code>
              </div>
              <div className="rcp-field">
                <label>Repository URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/owner/repo"
                  value={urlInput}
                  className={urlError ? "error-state" : ""}
                  onChange={e => { setUrlInput(e.target.value); setUrlError(""); }}
                />
                {urlError && <div className="rcp-error">{urlError}</div>}
              </div>
            </div>
          )}
        </div>

        <div className="rcp-footer">
          <div className="rcp-footer-info">
            {tab === "github" && selected
              ? <>Selected: <strong>{selected}</strong></>
              : tab === "url" && urlInput
              ? <><strong>Ready</strong> to scan</>
              : "No repository selected"}
          </div>
          <button
            className="btn-primary"
            onClick={handleContinue}
            disabled={isButtonDisabled}
          >
            Start Audit
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
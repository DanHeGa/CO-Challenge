export const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=Syne:wght@400;600;700;800&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg:         #080810;
  --bg2:        #0c0c1d;
  --surface:    #0f0f20;
  --surface2:   #14142b;
  --surface3:   #1a1a35;
  --border:     rgba(120, 80, 255, 0.13);
  --border-hi:  rgba(120, 80, 255, 0.35);
  --purple:     #7c3aed;
  --purple-hi:  #a855f7;
  --purple-dim: rgba(124,58,237,0.15);
  --blue:       #3b82f6;
  --blue-hi:    #60a5fa;
  --blue-dim:   rgba(59,130,246,0.15);
  --cyan:       #22d3ee;
  --green:      #4ade80;
  --green-dim:  rgba(74,222,128,0.12);
  --yellow:     #fbbf24;
  --yellow-dim: rgba(251,191,36,0.12);
  --red:        #f87171;
  --red-dim:    rgba(248,113,113,0.12);
  --text:       #e2e0ff;
  --text-dim:   rgba(226,224,255,0.5);
  --text-faint: rgba(226,224,255,0.25);
  --glow-p:     rgba(124,58,237,0.28);
  --glow-b:     rgba(59,130,246,0.22);
  --grad:       linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%);
  --grad-text:  linear-gradient(135deg, #a855f7 0%, #60a5fa 100%);
}

html, body, #root { height: 100%; }
body {
  background: var(--bg);
  font-family: 'JetBrains Mono', monospace;
  color: var(--text);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

/* Scrollbar */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--border-hi); border-radius: 3px; }

/* Shared utilities */
.grad-text {
  background: var(--grad-text);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.glow-orb {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

button { cursor: pointer; }
a { color: inherit; text-decoration: none; }

/* Page transitions */
.page-enter {
  animation: pageIn 0.4s ease forwards;
}
@keyframes pageIn {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Shared nav */
.topnav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  height: 56px;
  background: rgba(8,8,16,0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.topnav-logo {
  display: flex;
  align-items: center;
  gap: 10px;
}
.topnav-logo-icon {
  width: 30px; height: 30px;
  background: var(--grad);
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
}
.topnav-logo-text {
  font-family: 'Syne', sans-serif;
  font-weight: 700;
  font-size: 16px;
  color: var(--text);
  letter-spacing: -0.02em;
}
.topnav-badge {
  font-size: 9px;
  color: var(--cyan);
  border: 1px solid rgba(34,211,238,0.3);
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.08em;
  margin-left: 4px;
}
.topnav-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
.topnav-user {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-dim);
}
.avatar {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: var(--grad);
  display: flex; align-items: center; justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
}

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
`;
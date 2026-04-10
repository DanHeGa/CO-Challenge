import { Auth } from "../context/AuthContext";
import type { AppState } from "../types";

interface Props {
  state: AppState;
  setState: (s: Partial<AppState>) => void;
}

export const SignOutButton = ({ setState }: Props) => {
    const { SignOut } = Auth();

    const handleSignOut = async () => {
        try{
            await SignOut();
            setState({
                page: "auth",
                authMethod: null,
                repoUrl: "",
                repoName: "",
                selectedItem: null,
                scanStatus: "idle",
            });
        } catch(err) {
            console.error(err);
        }
    }
    
    return(
        <>
            <button
                onClick={handleSignOut}
                style={{ background: "none", border: "1px solid var(--border)", borderRadius: "6px", padding: "5px 12px", fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "var(--text-faint)", cursor: "pointer", transition: "all 0.15s" }}
                onMouseOver={e => (e.currentTarget.style.borderColor = "var(--border-hi)", e.currentTarget.style.color = "var(--text)")}
                onMouseOut={e => (e.currentTarget.style.borderColor = "var(--border)", e.currentTarget.style.color = "var(--text-faint)")}
                >
                logout
            </button>
        </>
    )
}
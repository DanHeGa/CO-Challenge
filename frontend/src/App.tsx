import { useState, useEffect } from "react";
import type { AppState } from "./types";
import { GLOBAL_CSS } from "./styles";
import AuthPage from "./pages/AuthPage";
import RepoConnectPage from "./pages/Repoconnectpage";
import ScanningPage from "./pages/Scanningpage";
import RoadmapPage from "./pages/Roadmappage";
import StepDetailPage from "./pages/Stepdetailpage";
import TopNav from "./pages/Topnav";
import { Auth } from "./context/AuthContext";

const INITIAL_STATE: AppState = {
  page: "auth",
  authMethod: null,
  repoUrl: "",
  repoName: "",
  selectedItem: null,
  scanStatus: "idle",
  completedSections: [],
};

export default function App() {
  const { session } = Auth();
  const [state, setStateRaw] = useState<AppState>(INITIAL_STATE);
  const setState = (partial: Partial<AppState>) => setStateRaw(prev => ({ ...prev, ...partial }));

  const handleAuth = (method: "github" | "email") => {
    setState({ authMethod: method, page: "repo-connect", scanStatus: "idle" });
  };

  useEffect(() => {
    if (session && state.page === "auth") {
      setState({ authMethod: "github", page: "repo-connect" });
    }
  }, [session]);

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
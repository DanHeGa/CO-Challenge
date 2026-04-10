export interface SubStep {
  id: string;
  label: string;
  description: string;
  status: "pending" | "scanning" | "done" | "warn" | "fail";
}

export interface RoadmapItem {
  id: string;
  section: string;
  title: string;
  description: string;
  icon: string;
  severity: "critical" | "warning" | "info" | "good";
  substeps: SubStep[];
}

export interface AppState {
  page: "landing" | "roadmap" | "step-detail" | "scanning" | "repo-connect" | "auth";
  authMethod: "github" | "email" | null;
  repoUrl: string;
  repoName: string;
  scanStatus: "idle" | "scanning" | "done";
  selectedItem: RoadmapItem | null;
  /** IDs of sections the user has fully resolved and marked as done */
  completedSections: string[];
}
export type Variant = {
  id: number;
  name: string;
  description: string;
  tables: [string, string, string, string];
  labels: [string, string, string, string];
};
export type Task = {
  id: string;
  index: number;
  title: string;
  description: string;
  solution: string;
  ordered: boolean;
  level: number;
  hints: string[];
  explanation: string;
  skill: string;
  prerequisites: number[];
  theory: number;
  requirements: string[];
  maxScore: number;
  tables: string[];
};
export type Result = {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
  truncated?: boolean;
};
export type DbTable = {
  name: string;
  sql: string;
  fields: { name: string; type: string; pk: boolean; fk?: string }[];
};
export type Progress = {
  version: 2;
  schemaVersion: 2;
  topics: number[];
  solved: string[];
  attempts: Record<string, number>;
  drafts: Record<string, string>;
  variant: number;
  dark: boolean;
  primaryVariant: number;
  textSize: "normal" | "large";
  collapsed: boolean;
  lastPage: string;
  lastTopic: number;
  hints: Record<string, number>;
  viewedSolutions: string[];
  independentSolved: string[];
  quizzes: Record<
    string,
    { answers: number[]; score: number; total: number; at: string }
  >;
  activity: {
    id: string;
    title: string;
    at: string;
    type: "topic" | "task" | "quiz";
  }[];
  queryHistory: { query: string; variant: number; at: string }[];
  sandboxTabs: Record<string, { id: string; title: string; sql: string }[]>;
  legacySolved: string[];
};

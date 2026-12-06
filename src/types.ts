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
};
export type Result = {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
  truncated?: boolean;
};
export type Progress = {
  topics: number[];
  solved: string[];
  attempts: Record<string, number>;
  drafts: Record<string, string>;
  variant: number;
  dark: boolean;
};

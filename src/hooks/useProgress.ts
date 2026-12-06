import { useEffect, useState } from "react";
import type { Progress } from "../types";
export const initial: Progress = {
  topics: [],
  solved: [],
  attempts: {},
  drafts: {},
  variant: 1,
  dark: false,
};
export function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem("sql-lab-v1") || "null");
    if (!p || !Array.isArray(p.topics) || !Array.isArray(p.solved))
      return initial;
    return {
      topics: [
        ...new Set(
          p.topics.filter(
            (n: unknown) =>
              Number.isInteger(n) && Number(n) >= 0 && Number(n) < 20,
          ),
        ),
      ] as number[],
      solved: [
        ...new Set(
          p.solved.filter(
            (id: unknown) =>
              typeof id === "string" && /^[1-6]-(?:[1-9]|1[0-2])$/.test(id),
          ),
        ),
      ] as string[],
      attempts: Object.fromEntries(
        Object.entries(
          p.attempts && typeof p.attempts === "object" ? p.attempts : {},
        ).filter(
          (entry): entry is [string, number] =>
            typeof entry[1] === "number" &&
            Number.isInteger(entry[1]) &&
            entry[1] >= 0,
        ),
      ),
      drafts: Object.fromEntries(
        Object.entries(
          p.drafts && typeof p.drafts === "object" ? p.drafts : {},
        ).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      ),
      dark: p.dark === true,
      variant:
        Number.isInteger(p.variant) && p.variant >= 1 && p.variant <= 6
          ? p.variant
          : 1,
    };
  } catch {
    return initial;
  }
}
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem("sql-lab-v1", JSON.stringify(progress));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [progress]);
  return { progress, setProgress, storageError };
}

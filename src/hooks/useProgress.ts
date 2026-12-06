import { useEffect, useState } from "react";
import type { Progress } from "../types";
import { initial, normalizeProgress } from "../services/progress";
export { initial };
export function load(): Progress {
  try {
    return normalizeProgress(
      JSON.parse(localStorage.getItem("sql-lab-v1") || "null"),
    );
  } catch {
    return { ...initial };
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

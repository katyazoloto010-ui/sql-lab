import { migrateSql } from "../databases/metadata";
import type { Progress } from "../types";
export const initial: Progress = {
  version: 2,
  schemaVersion: 2,
  topics: [],
  solved: [],
  attempts: {},
  drafts: {},
  variant: 1,
  dark: false,
  primaryVariant: 1,
  textSize: "normal",
  collapsed: false,
  lastPage: "home",
  lastTopic: 0,
  hints: {},
  viewedSolutions: [],
  independentSolved: [],
  quizzes: {},
  activity: [],
  queryHistory: [],
  sandboxTabs: {},
  legacySolved: [],
};
const taskId = (s: unknown): s is string =>
  typeof s === "string" && /^[1-6]-(?:[1-9]|1[0-2])$/.test(s);
const record = (p: unknown): Record<string, unknown> =>
  p && typeof p === "object" && !Array.isArray(p)
    ? (p as Record<string, unknown>)
    : {};
const strings = (p: unknown) =>
  Array.isArray(p) ? [...new Set(p.filter(taskId))] : [];
const variant = (p: unknown) =>
  Number.isInteger(p) && Number(p) >= 1 && Number(p) <= 6 ? Number(p) : 1;
export function normalizeProgress(value: unknown): Progress {
  const p = record(value),
    drafts = Object.fromEntries(
      Object.entries(record(p.drafts)).filter(([, v]) => typeof v === "string"),
    ) as Record<string, string>;
  for (const [key, sql] of Object.entries(drafts)) {
    const id = Number(
      key.startsWith("sandbox-") ? key.slice(8) : key.split("-")[0],
    );
    if (p.schemaVersion !== 2 && id >= 1 && id <= 6)
      drafts[key] = migrateSql({ id }, sql);
  }
  return {
    ...initial,
    version: 2,
    topics: Array.isArray(p.topics)
      ? [
          ...new Set(
            p.topics.filter(
              (n): n is number => Number.isInteger(n) && n >= 0 && n < 20,
            ),
          ),
        ]
      : [],
    solved: [...new Set(strings(p.solved))],
    attempts: Object.fromEntries(
      Object.entries(record(p.attempts)).filter(
        ([, v]) => Number.isInteger(v) && Number(v) >= 0,
      ),
    ) as Record<string, number>,
    drafts,
    variant: variant(p.variant),
    primaryVariant: variant(p.primaryVariant ?? p.variant),
    dark: p.dark === true,
    textSize: p.textSize === "large" ? "large" : "normal",
    collapsed: p.collapsed === true,
    lastPage:
      typeof p.lastPage === "string" &&
      /^(home|theory|practice|variants|sandbox|progress|teacher|about)(\?.*)?$/.test(
        p.lastPage,
      )
        ? p.lastPage
        : "home",
    lastTopic:
      Number.isInteger(p.lastTopic) &&
      Number(p.lastTopic) >= 0 &&
      Number(p.lastTopic) < 20
        ? Number(p.lastTopic)
        : 0,
    hints: Object.fromEntries(
      Object.entries(record(p.hints)).filter(
        ([k, v]) =>
          taskId(k) && Number.isInteger(v) && Number(v) >= 0 && Number(v) <= 4,
      ),
    ) as Record<string, number>,
    viewedSolutions: strings(p.viewedSolutions),
    independentSolved: strings(p.independentSolved),
    legacySolved: p.version === 2 ? strings(p.legacySolved) : strings(p.solved),
    quizzes: Object.fromEntries(
      Object.entries(record(p.quizzes)).filter(
        ([k, v]) =>
          /^\d+$/.test(k) &&
          Number(k) < 20 &&
          Number(k) >= 0 &&
          v &&
          typeof v === "object" &&
          Array.isArray((v as any).answers) &&
          (v as any).answers.every(Number.isInteger) &&
          Number.isInteger((v as any).score) &&
          Number.isInteger((v as any).total) &&
          (v as any).score >= 0 &&
          (v as any).score <= (v as any).total &&
          typeof (v as any).at === "string",
      ),
    ) as Progress["quizzes"],
    activity: Array.isArray(p.activity)
      ? p.activity
          .filter(
            (v): v is Progress["activity"][number] =>
              v &&
              typeof v.id === "string" &&
              typeof v.title === "string" &&
              typeof v.at === "string" &&
              ["topic", "task", "quiz"].includes(v.type),
          )
          .slice(0, 200)
      : [],
    queryHistory: Array.isArray(p.queryHistory)
      ? p.queryHistory
          .filter(
            (v): v is Progress["queryHistory"][number] =>
              v &&
              typeof v.query === "string" &&
              Number.isInteger(v.variant) &&
              v.variant >= 1 &&
              v.variant <= 6 &&
              typeof v.at === "string",
          )
          .slice(0, 50)
      : [],
    sandboxTabs: Object.fromEntries(
      Object.entries(record(p.sandboxTabs)).filter(
        ([k, v]) =>
          /^[1-6]$/.test(k) &&
          Array.isArray(v) &&
          v.length >= 1 &&
          v.length <= 6 &&
          v.every(
            (t) =>
              t &&
              typeof t.id === "string" &&
              typeof t.title === "string" &&
              typeof t.sql === "string",
          ),
      ),
    ) as Progress["sandboxTabs"],
  };
}
export function progressFile(p: Progress) {
  return JSON.stringify(
    {
      format: "sql-lab-progress",
      version: 2,
      exportedAt: new Date().toISOString(),
      progress: p,
    },
    null,
    2,
  );
}
export function parseProgressFile(text: string): Progress {
  if (text.length > 2_000_000)
    throw new Error("Файл прогресса должен быть меньше 2 МБ.");
  let f: any;
  try {
    f = JSON.parse(text);
  } catch {
    throw new Error("Файл не является корректным JSON.");
  }
  if (
    f?.format !== "sql-lab-progress" ||
    f.version !== 2 ||
    f.progress?.version !== 2
  )
    throw new Error("Неподдерживаемый формат или версия файла прогресса.");
  const p = f.progress;
  if (
    !Array.isArray(p.topics) ||
    p.topics.some(
      (n: unknown) => !Number.isInteger(n) || Number(n) < 0 || Number(n) > 19,
    ) ||
    !Array.isArray(p.solved) ||
    p.solved.some((id: unknown) => !taskId(id)) ||
    typeof p.drafts !== "object" ||
    !p.drafts ||
    Object.values(p.drafts).some((v) => typeof v !== "string") ||
    typeof p.attempts !== "object" ||
    !p.attempts ||
    Object.values(p.attempts).some(
      (v) => !Number.isInteger(v) || Number(v) < 0,
    ) ||
    variant(p.variant) !== p.variant ||
    variant(p.primaryVariant) !== p.primaryVariant
  )
    throw new Error(
      "Структура прогресса повреждена: проверьте темы, задания, варианты и черновики.",
    );
  const obj = (v: unknown) => v && typeof v === "object" && !Array.isArray(v);
  const ids = (v: unknown) => Array.isArray(v) && v.every(taskId);
  if (p.schemaVersion !== undefined && p.schemaVersion !== 2)
    throw new Error("Неподдерживаемая версия учебных схем.");
  if (
    !obj(p.hints) ||
    Object.entries(p.hints).some(
      ([k, v]) =>
        !taskId(k) || !Number.isInteger(v) || Number(v) < 0 || Number(v) > 4,
    ) ||
    !ids(p.viewedSolutions) ||
    !ids(p.independentSolved) ||
    !ids(p.legacySolved) ||
    !obj(p.quizzes) ||
    Object.entries(p.quizzes).some(([k, v]) => {
      const q = v as any;
      return (
        !/^\d+$/.test(k) ||
        Number(k) > 19 ||
        !q ||
        !Array.isArray(q.answers) ||
        q.answers.length !== 3 ||
        q.answers.some(
          (a: unknown) =>
            !Number.isInteger(a) || Number(a) < 0 || Number(a) > 2,
        ) ||
        q.total !== 3 ||
        !Number.isInteger(q.score) ||
        q.score < 0 ||
        q.score > 3 ||
        !Number.isFinite(Date.parse(q.at))
      );
    }) ||
    !Array.isArray(p.queryHistory) ||
    p.queryHistory.some(
      (h: any) =>
        !h ||
        typeof h.query !== "string" ||
        variant(h.variant) !== h.variant ||
        !Number.isFinite(Date.parse(h.at)),
    ) ||
    !Array.isArray(p.activity) ||
    p.activity.some(
      (a: any) =>
        !a ||
        typeof a.id !== "string" ||
        typeof a.title !== "string" ||
        !["topic", "task", "quiz"].includes(a.type) ||
        !Number.isFinite(Date.parse(a.at)),
    ) ||
    !obj(p.sandboxTabs) ||
    Object.entries(p.sandboxTabs).some(
      ([k, t]) =>
        !/^[1-6]$/.test(k) ||
        !Array.isArray(t) ||
        t.length < 1 ||
        t.length > 6 ||
        t.some(
          (x: any) =>
            !x ||
            typeof x.id !== "string" ||
            typeof x.title !== "string" ||
            typeof x.sql !== "string",
        ),
    )
  )
    throw new Error(
      "Структура файла повреждена: неверные подсказки, вопросы, история или вкладки.",
    );
  return normalizeProgress(p);
}
export function activity(
  type: Progress["activity"][number]["type"],
  title: string,
): Progress["activity"][number] {
  const at = new Date().toISOString();
  return {
    id: `${at}-${Math.random().toString(36).slice(2, 7)}`,
    at,
    title,
    type,
  };
}

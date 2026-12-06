import { variants, schemaFor } from "../databases";
import { tasksFor } from "../tasks";
import type { Task, Variant } from "../types";
export function selectWork(
  variant: number,
  level: number,
  topics: number[],
  count: number,
) {
  const v = variants[variant - 1];
  if (!v) throw new Error("Выберите существующий вариант.");
  const available = tasksFor(v).filter(
    (t) =>
      (!level || t.level === level) &&
      (!topics.length || topics.some((i) => t.prerequisites.includes(i))),
  );
  if (!Number.isInteger(count) || count < 1 || count > 12)
    throw new Error("Количество заданий должно быть от 1 до 12.");
  if (available.length < count)
    throw new Error(
      `По выбранным условиям доступно ${available.length} заданий. Уменьшите количество или расширьте фильтр.`,
    );
  return {
    variant: v,
    tasks: available.slice(0, count),
    maxScore: available.slice(0, count).reduce((a, t) => a + t.maxScore, 0),
  };
}
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function worksheetHtml(v: Variant, tasks: Task[], answers = false) {
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>SQL Lab — ${answers ? "Ответы" : "Практическая работа"}</title><style>body{font:17px/1.65 system-ui;color:#1d2a24;max-width:950px;margin:40px auto;padding:20px}h1{font-size:30px}h2{font-size:23px}pre{white-space:pre-wrap;background:#f4f7f5;padding:16px;border:1px solid #dce5df}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border:1px solid #dce5df;padding:9px;text-align:left}section{break-inside:avoid}@media print{body{margin:0;max-width:none}}</style></head><body><h1>${answers ? "Комплект ответов" : "Практическая работа"}: ${escape(v.name)}</h1><p>SQL Lab · SQLite · ${tasks.length} заданий · максимум ${tasks.reduce((a, t) => a + t.maxScore, 0)} баллов.</p><p>${escape(v.description)}</p><p>Выполняйте запросы в базе соответствующего варианта. Проверяются столбцы, значения, кратность и указанный в условии порядок. Результат объясните преподавателю. Персональные данные для работы не нужны.</p>${tasks.map((t, i) => `<section><h2>${i + 1}. ${escape(t.title)} · ${t.maxScore} б.</h2><p>${escape(t.description)}</p><p>Навык: ${escape(t.skill)}</p>${answers ? `<pre>${escape(t.solution)}</pre><p>${escape(t.explanation)}</p>` : ""}</section>`).join("")}<h2>Словарь данных</h2>${schemaFor(
    v,
  )
    .map(
      (t) =>
        `<h3>${escape(t.name)} — ${escape(t.label)}</h3><table><tr><th>Поле</th><th>Тип</th><th>Назначение</th></tr>${t.fields.map((f) => `<tr><td>${escape(f.name)} ${f.key || ""}</td><td>${escape(f.type)}</td><td>${escape(f.description)}${f.references ? " → " + escape(f.references) : ""}</td></tr>`).join("")}</table>`,
    )
    .join(
      "",
    )}<h2>Оценивание</h2><p>За каждое задание начисляется указанное количество баллов при верном результате. Общую шкалу для выбранного комплекта преподаватель устанавливает заранее; шкала 23 балла полного варианта не переносится автоматически на сокращённую работу.</p></body></html>`;
}

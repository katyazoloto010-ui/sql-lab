import { activity } from "../services/progress";
import { lessons } from "../curriculum";
import { useEffect, useState } from "react";
import {
  Play,
  Square,
  RotateCcw,
  Copy,
  Trash2,
  Check,
  Download,
  Upload,
  ChevronRight,
  Lightbulb,
  Table2,
} from "lucide-react";
import { Editor } from "../components/Editor";
import { ResultTable } from "../components/ResultTable";
import { request as engineRequest, cancel } from "../services/client";
import { variants, fieldHelp } from "../databases";
import { tasksFor, levelNames } from "../tasks";
import { csv } from "../utils/compare";
import type { Progress, Result } from "../types";
export function Workspace({
  sandbox,
  progress,
  update,
}: {
  sandbox: boolean;
  progress: Progress;
  update: React.Dispatch<React.SetStateAction<Progress>>;
}) {
  const request = (payload: Record<string, unknown>) =>
    engineRequest({ ...payload, context: sandbox ? "sandbox" : "practice" });
  const v = variants[progress.variant - 1],
    tasks = tasksFor(v);
  const [index, setIndex] = useState(0),
    [hints, setHints] = useState(0),
    [results, setResults] = useState<Result[]>([]),
    [tables, setTables] = useState<Result>(),
    [message, setMessage] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState<"result" | "schema">("result");
  const task = tasks[index],
    key = sandbox ? `sandbox-${v.id}` : task.id,
    value =
      progress.drafts[key] ??
      (sandbox
        ? `SELECT * FROM ${v.tables[1]};`
        : "-- Напишите ваш SQL-запрос\n");
  const setValue = (sql: string) =>
    update((p) => ({ ...p, drafts: { ...p.drafts, [key]: sql } }));
  useEffect(() => {
    setResults([]);
    setMessage("");
    setHints(progress.hints[task.id] || 0);
    setBusy(true);
    request({ action: "schema", variant: v.id }).then((r) => {
      setTables(r.tables);
      if (r.message) setMessage(r.message);
      setBusy(false);
    });
  }, [v.id, sandbox]);
  useEffect(() => {
    setHints(0);
    setResults([]);
    setMessage("");
  }, [index, v.id]);
  async function run(check = false) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setResults([]);
    if (check)
      update((p) => ({
        ...p,
        attempts: { ...p.attempts, [task.id]: (p.attempts[task.id] || 0) + 1 },
      }));
    const r = await request({
      action: check ? "check" : "run",
      variant: v.id,
      index,
      query: value,
    });
    setStatus(r.status || "done");
    setMessage(
      r.message ||
        "Запрос выполнен. " + (r.results?.length ? "" : "Изменения применены."),
    );
    if (r.results) setResults(r.results);
    if (r.tables) setTables(r.tables);
    if (r.status === "correct")
      update((p) => ({
        ...p,
        solved: [...new Set([...p.solved, task.id])],
        independentSolved: !p.viewedSolutions.includes(task.id)
          ? [...new Set([...p.independentSolved, task.id])]
          : p.independentSolved,
        activity: [
          activity("task", v.name + ": " + task.title),
          ...p.activity,
        ].slice(0, 200),
      }));
    setBusy(false);
    setTab("result");
  }
  async function reset() {
    if (
      sandbox &&
      !confirm("Восстановить базу? Все изменения в песочнице будут потеряны.")
    )
      return;
    setBusy(true);
    const r = await request({ action: "reset", variant: v.id });
    setTables(r.tables);
    setResults([]);
    setMessage(r.message || "Исходная база восстановлена.");
    setValue(
      sandbox
        ? `SELECT * FROM ${v.tables[1]};`
        : "-- Напишите ваш SQL-запрос\n",
    );
    setBusy(false);
  }
  function download() {
    if (!results.length) return;
    const url = URL.createObjectURL(
      new Blob([csv(results[results.length - 1])], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "sql-lab-result.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {sandbox ? "СВОБОДНЫЙ ЭКСПЕРИМЕНТ" : "УЧИМСЯ НА ПРАКТИКЕ"}
          </div>
          <h1>{sandbox ? "SQL-песочница" : "Практикум"}</h1>
          <p>
            {sandbox
              ? "Исследуйте данные, создавайте таблицы и проверяйте идеи."
              : "От первого запроса к самостоятельному анализу данных."}
          </p>
        </div>
        <select
          aria-label="Учебная база"
          value={v.id}
          disabled={busy}
          onChange={(e) => {
            update((p) => ({ ...p, variant: Number(e.target.value) }));
            setIndex(0);
          }}
        >
          {variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.id}. {v.name}
            </option>
          ))}
        </select>
      </div>
      {!sandbox && (
        <div className="task-navigation">
          {tasks.map((t, i) => (
            <button
              disabled={busy}
              className={
                index === i
                  ? "selected"
                  : progress.solved.includes(t.id)
                    ? "solved"
                    : ""
              }
              key={t.id}
              title={t.title}
              aria-label={`Задание ${i + 1}`}
              onClick={() => setIndex(i)}
            >
              {progress.solved.includes(t.id) ? <Check size={15} /> : i + 1}
            </button>
          ))}
        </div>
      )}
      <div className="workspace">
        <section className="panel assignment">
          <div className="panel-title">
            <span>
              {sandbox ? "Учебная база" : `Задание ${index + 1} из 12`}
            </span>
            <span className="tag">
              {sandbox ? "SQLite" : levelNames[task.level]}
            </span>
          </div>
          <h2>{sandbox ? v.name : task.title}</h2>
          <p>{sandbox ? v.description : task.description}</p>
          <div className="callout">
            {sandbox
              ? "Изменения живут в памяти текущей сессии. Смена базы, перезагрузка, остановка или тайм-аут восстанавливают исходные данные. Практические задания используют независимые копии."
              : `Критерий: точный набор столбцов и значений${task.ordered ? ", включая порядок строк" : ""}. ${task.level} ${task.level === 1 ? "балл" : "балла"}. Проверка на двух наборах данных.`}
          </div>
          {!sandbox && (
            <>
              <h3>
                <Lightbulb size={17} /> Подсказки
              </h3>
              {task.hints.slice(0, hints).map((h, i) =>
                i === 3 ? (
                  <div key={i}>
                    <pre>{h}</pre>
                    <p>{task.explanation}</p>
                  </div>
                ) : (
                  <p className="hint" key={i}>
                    {i + 1}. {h}
                  </p>
                ),
              )}
              {hints < 4 && (
                <button
                  className="button secondary"
                  onClick={() => {
                    const n = hints + 1;
                    setHints(n);
                    update((p) => ({
                      ...p,
                      hints: { ...p.hints, [task.id]: n },
                      viewedSolutions:
                        n === 4
                          ? [...new Set([...p.viewedSolutions, task.id])]
                          : p.viewedSolutions,
                    }));
                  }}
                >
                  {hints === 3 ? "Открыть решение" : "Следующая подсказка"}
                </button>
              )}
              <p className="muted">
                Попыток: {progress.attempts[task.id] || 0} ·{" "}
                {progress.solved.includes(task.id)
                  ? "Выполнено"
                  : "Ещё не выполнено"}
              </p>
              <button
                disabled={busy || index === 11}
                className="text-button"
                onClick={() => setIndex((i) => i + 1)}
              >
                Следующее задание <ChevronRight size={16} />
              </button>
            </>
          )}
          <h3>
            <Table2 size={17} /> Таблицы
          </h3>
          <p className="muted">Нажмите на таблицу для просмотра.</p>
          <div className="schema-list">
            {tables?.values.map(([name, sql]) => (
              <details key={String(name)}>
                <summary>
                  <button
                    disabled={busy}
                    onClick={async (e) => {
                      e.preventDefault();
                      setBusy(true);
                      const r = await request({
                        action: "run",
                        variant: v.id,
                        query: `SELECT * FROM "${String(name).replaceAll('"', '""')}" LIMIT 100;`,
                      });
                      setResults(r.results || []);
                      setMessage(r.message || "Просмотр первых 100 записей");
                      setTab("result");
                      setBusy(false);
                    }}
                  >
                    {String(name)}
                  </button>
                  <span>схема ↴</span>
                </summary>
                <pre>{String(sql)}</pre>
              </details>
            ))}
          </div>
          <details>
            <summary>Словарь столбцов</summary>
            {Object.entries(fieldHelp).map(([k, v]) => (
              <p className="muted" key={k}>
                <code>{k}</code> — {v}
              </p>
            ))}
          </details>
        </section>
        <div className="query-area">
          <section className="panel editor-panel">
            <div className="panel-title">
              <span>SQL-редактор</span>
              <span className="muted">SQLite · Ctrl / ⌘ + Enter</span>
            </div>
            <Editor
              value={value}
              onChange={setValue}
              onRun={() => void run()}
            />
            <div className="editor-actions">
              <button
                className="button primary"
                disabled={busy}
                onClick={() => void run()}
              >
                <Play size={16} />
                Выполнить
              </button>
              {!sandbox && (
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() => void run(true)}
                >
                  <Check size={16} />
                  Проверить
                </button>
              )}
              {busy && (
                <button className="button danger" onClick={() => cancel()}>
                  <Square size={15} />
                  Прервать
                </button>
              )}
              <div className="spacer" />
              <button
                className="icon-button"
                title="Копировать код"
                onClick={() =>
                  navigator.clipboard
                    .writeText(value)
                    .then(() => setMessage("Код скопирован."))
                    .catch(() =>
                      setMessage(
                        "Буфер обмена недоступен. Выделите текст в редакторе.",
                      ),
                    )
                }
              >
                <Copy size={17} />
              </button>
              <button
                className="icon-button"
                title="Очистить редактор"
                onClick={() => setValue("")}
              >
                <Trash2 size={17} />
              </button>
              <button
                className="icon-button"
                disabled={busy}
                title="Восстановить исходное состояние"
                onClick={() => void reset()}
              >
                <RotateCcw size={17} />
              </button>
            </div>
          </section>
          <section className="panel result-panel">
            <div className="panel-title">
              <div className="tabs">
                <button
                  className={tab === "result" ? "active" : ""}
                  onClick={() => setTab("result")}
                >
                  Результат
                </button>
                <button
                  className={tab === "schema" ? "active" : ""}
                  onClick={() => setTab("schema")}
                >
                  Структура
                </button>
              </div>
              {results.length > 0 && (
                <button className="text-button" onClick={download}>
                  <Download size={15} /> CSV
                </button>
              )}
            </div>
            {message && (
              <div role="status" className={`feedback ${status}`}>
                {message}
              </div>
            )}
            {busy && <p className="empty">SQLite выполняет запрос…</p>}
            {tab === "result" ? (
              results.length ? (
                results.map((r, i) => <ResultTable key={i} result={r} />)
              ) : (
                !busy && (
                  <div className="result-empty">
                    <Table2 size={30} />
                    <h3>Здесь появятся данные</h3>
                    <p>Напишите запрос и нажмите «Выполнить».</p>
                  </div>
                )
              )
            ) : (
              <div className="schema-code">
                {tables?.values.map(([name, sql]) => (
                  <pre key={String(name)}>{String(sql)};</pre>
                ))}
              </div>
            )}
          </section>
          {sandbox && (
            <div className="sandbox-actions">
              <label className="button secondary">
                <Upload size={16} />
                Загрузить SQLite
                <input
                  aria-label="Загрузить SQLite"
                  type="file"
                  accept=".db,.sqlite,.sqlite3"
                  disabled={busy}
                  hidden
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 10 * 1024 * 1024) {
                      setMessage("Максимальный размер файла — 10 МБ.");
                      return;
                    }
                    setBusy(true);
                    const r = await request({
                      action: "import",
                      variant: v.id,
                      bytes: await file.arrayBuffer(),
                    });
                    setTables(r.tables);
                    setMessage(r.message || "База загружена.");
                    setResults([]);
                    setBusy(false);
                    e.target.value = "";
                  }}
                />
              </label>
              <span className="muted">
                До 10 МБ · CSV экспортирует последнюю таблицу результата
              </span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

import { useEffect, useMemo, useState, useRef } from "react";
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
  ChevronLeft,
  Lightbulb,
  Table2,
  Maximize2,
  Minimize2,
  Plus,
  X,
  History,
} from "lucide-react";
import { activity } from "../services/progress";
import { lessons } from "../curriculum";
import { Editor } from "../components/Editor";
import { ResultTable } from "../components/ResultTable";
import { sqlClients } from "../services/client";
import { variants, schemaFor } from "../databases";
import { DatabaseSchema } from "../components/DatabaseSchema";
import { tasksFor, levelNames } from "../tasks";
import { csv } from "../utils/compare";
import type { Progress, Result, DbTable } from "../types";
export function Workspace({
  sandbox,
  progress,
  update,
}: {
  sandbox: boolean;
  progress: Progress;
  update: React.Dispatch<React.SetStateAction<Progress>>;
}) {
  const bench = useRef<HTMLDivElement>(null);
  const client = useMemo(
    () => sqlClients[sandbox ? "sandbox" : "practice"],
    [sandbox],
  );
  const request = (payload: Record<string, unknown>) =>
    client.request({ ...payload, context: sandbox ? "sandbox" : "practice" });
  const v = variants[progress.variant - 1],
    tasks = tasksFor(v);
  const [index, setIndex] = useState(0),
    [hints, setHints] = useState(0),
    [results, setResults] = useState<Result[]>([]),
    [tables, setTables] = useState<Result>(),
    [structure, setStructure] = useState<DbTable[]>([]),
    [message, setMessage] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(true),
    [tab, setTab] = useState<"result" | "schema">("result"),
    [elapsed, setElapsed] = useState<number>(),
    [full, setFull] = useState(false),
    [pane, setPane] = useState(33),
    [activeTab, setActiveTab] = useState("tab-1");
  const task = tasks[index],
    tabs = progress.sandboxTabs[v.id] || [
      {
        id: "tab-1",
        title: "Запрос 1",
        sql:
          progress.drafts["sandbox-" + v.id] ?? `SELECT * FROM ${v.tables[1]};`,
      },
    ],
    currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];
  const value = sandbox
    ? currentTab.sql
    : (progress.drafts[task.id] ?? "-- Напишите ваш SQL-запрос\n");
  const schema = Object.fromEntries(
    structure.map((t) => [t.name, t.fields.map((f) => f.name)]),
  );
  const setValue = (sql: string) =>
    update((p) =>
      sandbox
        ? {
            ...p,
            sandboxTabs: {
              ...p.sandboxTabs,
              [v.id]: tabs.map((t) =>
                t.id === currentTab.id ? { ...t, sql } : t,
              ),
            },
          }
        : { ...p, drafts: { ...p.drafts, [task.id]: sql } },
    );
  function apply(r: any) {
    if (r.tables) setTables(r.tables);
    if (r.structure) setStructure(r.structure);
    if (r.results) setResults(r.results);
    setElapsed(r.elapsedMs);
    setStatus(r.status || "done");
    setMessage(r.message || "Запрос выполнен.");
  }
  useEffect(() => {
    setResults([]);
    setMessage("");
    setBusy(true);
    setActiveTab("tab-1");
    request({ action: "schema", variant: v.id }).then((r) => {
      if (r.tables) setTables(r.tables);
      if (r.structure) setStructure(r.structure);
      if (r.message) setMessage(r.message);
      setBusy(false);
    });
    return () => {
      if (client.isBusy()) client.cancel();
    };
  }, [v.id, sandbox]);
  useEffect(() => {
    setHints(progress.hints[task.id] || 0);
    setResults([]);
    setMessage("");
  }, [index, v.id]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  useEffect(() => {
    if (full) bench.current?.focus();
  }, [full]);
  async function run(check = false, query = value) {
    if (busy) return;
    setBusy(true);
    setResults([]);
    setMessage("");
    update((p) => ({
      ...p,
      attempts: check
        ? { ...p.attempts, [task.id]: (p.attempts[task.id] || 0) + 1 }
        : p.attempts,
      queryHistory: [
        { query, variant: v.id, at: new Date().toISOString() },
        ...p.queryHistory,
      ].slice(0, 50),
    }));
    const r = await request({
      action: check ? "check" : "run",
      variant: v.id,
      index,
      query,
    });
    apply(r);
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
    apply(r);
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
      new Blob([csv(results.at(-1)!)], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "sql-lab-result.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  function addTab() {
    const next = {
      id: "tab-" + Date.now(),
      title: "Запрос " + (tabs.length + 1),
      sql: `SELECT * FROM ${v.tables[1]};`,
    };
    update((p) => ({
      ...p,
      sandboxTabs: { ...p.sandboxTabs, [v.id]: [...tabs, next] },
    }));
    setActiveTab(next.id);
  }
  function showHint() {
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
  }
  return (
    <div
      ref={bench}
      tabIndex={-1}
      role={full ? "dialog" : undefined}
      aria-modal={full ? true : undefined}
      aria-label={full ? "Полноэкранная SQL-среда" : undefined}
      onKeyDown={(e) => {
        if (!full || e.key !== "Tab") return;
        const nodes = [
          ...e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[contenteditable="true"]',
          ),
        ].filter((n) => n.offsetParent !== null);
        if (!nodes.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last ||
            document.activeElement === bench.current)
        ) {
          e.preventDefault();
          first.focus();
        }
      }}
      className={full ? "sql-workbench workspace-fullscreen" : "sql-workbench"}
    >
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            {sandbox ? "СВОБОДНЫЙ ЭКСПЕРИМЕНТ" : "УЧИМСЯ НА ПРАКТИКЕ"}
          </div>
          <h1>{sandbox ? "SQL-песочница" : "Практикум"}</h1>
          <p>
            {sandbox
              ? "Несколько запросов, одна экспериментальная база."
              : "Читайте условие, исследуйте схему и проверяйте результат."}
          </p>
        </div>
        <div className="toolbar">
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
          <button
            className="icon-button"
            aria-label={
              full ? "Выйти из полноэкранного режима" : "Полноэкранный режим"
            }
            title="Полноэкранный режим · Esc для выхода"
            onClick={() => setFull((x) => !x)}
          >
            {full ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
        </div>
      </div>
      {!sandbox && (
        <div className="task-navigation" aria-label="Навигация по заданиям">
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
              aria-current={index === i ? "step" : undefined}
              onClick={() => setIndex(i)}
            >
              {progress.solved.includes(t.id) ? <Check size={17} /> : i + 1}
            </button>
          ))}
        </div>
      )}
      <label className="panel-resizer">
        Ширина панели условия{" "}
        <input
          aria-label="Ширина панели условия"
          type="range"
          min={26}
          max={45}
          value={pane}
          onChange={(e) => setPane(Number(e.target.value))}
        />
        <span>{pane}%</span>
      </label>
      <div
        className="workspace workspace-v2"
        style={{ "--pane-width": pane + "%" } as React.CSSProperties}
      >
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
              ? "Изменения базы живут в памяти этой сессии. Переход к теории и заданиям не смешивает данные. Перезагрузка, смена базы, отмена и тайм-аут восстанавливают её."
              : "Критерий: точный результат на двух наборах данных. " +
                task.maxScore +
                " балла. " +
                (task.ordered
                  ? "Порядок строк проверяется."
                  : "Порядок произвольный.")}
          </div>
          {!sandbox && (
            <>
              <details className="task-requirements">
                <summary>Навык, теория и требования</summary>
                <p>
                  <strong>{task.skill}</strong>
                </p>
                <p>
                  Предварительные знания:{" "}
                  {task.prerequisites.map((i) => lessons[i].title).join(", ")}
                </p>
                <a href={"#theory?topic=" + task.theory}>
                  Изучить тему «{lessons[task.theory].title}»
                </a>
                <ul>
                  {task.requirements.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p>
                  Состав таблиц: {task.tables.join(", ")}. Баллы за верный
                  результат; подсказки учитываются отдельно.
                </p>
              </details>
              <h3>
                <Lightbulb size={20} />
                Подсказки ({hints}/4)
              </h3>
              {task.hints.slice(0, hints).map((h, i) =>
                i >= 2 ? (
                  <div key={i}>
                    <pre>{h}</pre>
                    {i === 3 && <p>{task.explanation}</p>}
                  </div>
                ) : (
                  <p className="hint" key={i}>
                    {i + 1}. {h}
                  </p>
                ),
              )}
              {hints < 4 && (
                <button className="button secondary" onClick={showHint}>
                  {hints === 3 ? "Открыть решение" : "Следующая подсказка"}
                </button>
              )}
              <p className="muted">
                Попыток: {progress.attempts[task.id] || 0} ·{" "}
                {progress.solved.includes(task.id)
                  ? "Выполнено"
                  : "Ещё не выполнено"}
                {progress.viewedSolutions.includes(task.id) &&
                  " · Эталон просмотрен"}
              </p>
              <div className="toolbar">
                <button
                  disabled={busy || index === 0}
                  className="text-button"
                  onClick={() => setIndex((i) => i - 1)}
                >
                  <ChevronLeft size={17} />
                  Назад
                </button>
                <button
                  disabled={busy || index === 11}
                  className="text-button"
                  onClick={() => setIndex((i) => i + 1)}
                >
                  Следующее задание <ChevronRight size={17} />
                </button>
              </div>
            </>
          )}
          <h3>
            <Table2 size={20} />
            Дерево базы данных
          </h3>
          <p className="muted">
            Название таблицы открывает первые 100 строк. Стрелка раскрывает
            столбцы.
          </p>
          <div className="schema-list db-tree">
            {structure.map((t) => (
              <details key={t.name}>
                <summary>
                  <button
                    disabled={busy}
                    onClick={(e) => {
                      e.preventDefault();
                      void run(
                        false,
                        `SELECT * FROM "${t.name.replaceAll('"', '""')}" LIMIT 100;`,
                      );
                    }}
                  >
                    {t.name}
                  </button>
                  <span>{t.fields.length} поля ↴</span>
                </summary>
                <ul>
                  {t.fields.map((f) => (
                    <li key={f.name}>
                      <code>{f.name}</code>
                      <span>
                        {f.type} {f.pk ? "PK" : ""} {f.fk ? "FK → " + f.fk : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
          <details>
            <summary>Словарь столбцов</summary>
            {schemaFor(v)
              .filter((t) => structure.some((s) => s.name === t.name))
              .map((t) => (
                <section key={t.name}>
                  <h4>{t.name}</h4>
                  {t.fields.map((f) => (
                    <p className="muted" key={f.name}>
                      <code>{f.name}</code> — {f.description} · {f.type}
                    </p>
                  ))}
                </section>
              ))}
          </details>
        </section>
        <div className="query-area">
          {sandbox && (
            <div
              className="query-tabs"
              role="tablist"
              aria-label="Вкладки SQL-запросов"
            >
              {tabs.map((t) => (
                <div
                  className={currentTab.id === t.id ? "active" : ""}
                  key={t.id}
                >
                  <button
                    role="tab"
                    aria-selected={currentTab.id === t.id}
                    onClick={() => setActiveTab(t.id)}
                  >
                    {t.title}
                  </button>
                  {tabs.length > 1 && (
                    <button
                      aria-label={"Закрыть " + t.title}
                      onClick={() => {
                        const next = tabs.filter((x) => x.id !== t.id);
                        update((p) => ({
                          ...p,
                          sandboxTabs: { ...p.sandboxTabs, [v.id]: next },
                        }));
                        if (t.id === currentTab.id) setActiveTab(next[0].id);
                      }}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
              <button
                className="icon-button"
                aria-label="Добавить вкладку запроса"
                disabled={tabs.length >= 6}
                onClick={addTab}
              >
                <Plus size={19} />
              </button>
            </div>
          )}
          <section className="panel editor-panel">
            <div className="panel-title">
              <span>SQL-редактор</span>
              <span className="muted">SQLite · Ctrl / ⌘ + Enter</span>
            </div>
            <Editor
              value={value}
              onChange={setValue}
              onRun={() => void run()}
              schema={schema}
            />
            <div className="editor-actions">
              <button
                className="button primary"
                disabled={busy}
                onClick={() => void run()}
              >
                <Play size={17} />
                Выполнить
              </button>
              {!sandbox && (
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() => void run(true)}
                >
                  <Check size={17} />
                  Проверить
                </button>
              )}
              {busy && (
                <button
                  className="button danger"
                  onClick={() => client.cancel()}
                >
                  <Square size={17} />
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
                <Copy size={18} />
              </button>
              <button
                className="icon-button"
                title="Очистить редактор"
                onClick={() => setValue("")}
              >
                <Trash2 size={18} />
              </button>
              <button
                className="icon-button"
                title="Восстановить исходное состояние"
                disabled={busy}
                onClick={() => void reset()}
              >
                <RotateCcw size={18} />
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
                  <Download size={17} />
                  CSV
                </button>
              )}
            </div>
            {message && (
              <div role="status" className={`feedback ${status}`}>
                {message}
              </div>
            )}
            {elapsed !== undefined && (
              <p className="execution-meta">
                Обработка: {(elapsed / 1000).toFixed(3)} с · Строк:{" "}
                {results.reduce((a, r) => a + r.values.length, 0)}
              </p>
            )}
            {busy && (
              <p className="empty">
                SQLite выполняет запрос… Можно прервать выполнение.
              </p>
            )}
            {tab === "result" ? (
              results.length ? (
                results.map((r, i) => <ResultTable result={r} key={i} />)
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
                {structure.some((t) => v.tables.includes(t.name)) && (
                  <DatabaseSchema variant={v} />
                )}
              </div>
            )}
          </section>
          <details className="panel query-history">
            <summary>
              <History size={18} />
              История запросов (
              {progress.queryHistory.filter((h) => h.variant === v.id).length})
            </summary>
            {progress.queryHistory
              .filter((h) => h.variant === v.id)
              .map((h, i) => (
                <button key={h.at + "-" + i} onClick={() => setValue(h.query)}>
                  <time>{new Date(h.at).toLocaleString("ru-RU")}</time>
                  <code>{h.query}</code>
                </button>
              ))}
            {!progress.queryHistory.some((h) => h.variant === v.id) && (
              <p>
                История пока пуста. Здесь появятся фактически отправленные
                запросы.
              </p>
            )}
          </details>
          {sandbox && (
            <div className="sandbox-actions">
              <label className="button secondary">
                <Upload size={17} />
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
                    apply(r);
                    if (!r.message) setMessage("База загружена.");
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
    </div>
  );
}

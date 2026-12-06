import { useEffect, useMemo, useState } from "react";
import { Play, Copy, RotateCcw, Square } from "lucide-react";
import { Editor } from "../components/Editor";
import { ResultTable } from "../components/ResultTable";
import { createSqlClient } from "../services/client";
import type { Result } from "../types";
export function InteractiveExample({
  initial,
  solution,
  onSolved,
  structural = false,
}: {
  initial: string;
  solution?: string;
  onSolved?: () => void;
  structural?: boolean;
}) {
  const client = useMemo(createSqlClient, []),
    [code, setCode] = useState(initial),
    [results, setResults] = useState<Result[]>([]),
    [message, setMessage] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => () => client.cancel(), [client]);
  async function run(check = false) {
    if (busy) return;
    setBusy(true);
    setResults([]);
    const r = await client.request({
      context: "theory",
      variant: 1,
      action: check ? "lessonCheck" : "run",
      query: code,
      solution,
      structural,
    });
    setResults(r.results || []);
    setStatus(r.status || "done");
    setMessage(r.message || "Запрос выполнен в отдельной учебной базе.");
    if (check && r.status === "correct") onSolved?.();
    setBusy(false);
  }
  return (
    <section
      className="interactive-example panel"
      aria-label={
        solution ? "Практическое закрепление" : "Интерактивный пример"
      }
    >
      <div className="panel-title">Библиотека · изолированная база</div>
      <Editor value={code} onChange={setCode} onRun={() => void run()} />
      <div className="editor-actions">
        <button
          className="button primary"
          disabled={busy}
          onClick={() => void run()}
        >
          <Play size={16} />
          Выполнить пример
        </button>
        {solution && (
          <button
            className="button secondary"
            disabled={busy}
            onClick={() => void run(true)}
          >
            Проверить закрепление
          </button>
        )}
        <button
          className="icon-button"
          title="Копировать пример"
          onClick={() =>
            navigator.clipboard
              .writeText(code)
              .then(() => setMessage("Код скопирован."))
              .catch(() =>
                setMessage("Буфер обмена недоступен. Выделите текст вручную."),
              )
          }
        >
          <Copy size={18} />
        </button>
        <button
          className="icon-button"
          title="Восстановить пример"
          disabled={busy}
          onClick={() => {
            setCode(initial);
            setResults([]);
            setMessage("Исходный запрос восстановлен.");
          }}
        >
          <RotateCcw size={18} />
        </button>
        {busy && (
          <button className="button danger" onClick={() => client.cancel()}>
            <Square size={16} />
            Прервать пример
          </button>
        )}
      </div>
      {message && (
        <div role="status" className={`feedback ${status}`}>
          {message}
        </div>
      )}
      {results.map((r, i) => (
        <ResultTable key={i} result={r} />
      ))}
      {!results.length && !message && (
        <p className="empty">
          Измените запрос или выполните исходный пример. Каждый запуск получает
          новую копию базы.
        </p>
      )}
    </section>
  );
}

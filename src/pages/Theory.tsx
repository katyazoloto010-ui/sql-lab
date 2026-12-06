import { useState } from "react";
import { Check, ArrowRight, ExternalLink } from "lucide-react";
import { lessons, modules } from "../curriculum";
import type { Progress } from "../types";
export function Theory({
  progress,
  update,
}: {
  progress: Progress;
  update: React.Dispatch<React.SetStateAction<Progress>>;
}) {
  const [selected, setSelected] = useState(0),
    [search, setSearch] = useState("");
  const l = lessons[selected];
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ПОСЛЕДОВАТЕЛЬНЫЙ КУРС</div>
          <h1>Теория</h1>
          <p>Понимание начинается с основ. Двигайтесь в своём темпе.</p>
        </div>
        <span className="tag">
          {progress.topics.length} / {lessons.length} изучено
        </span>
      </div>
      <div className="theory-layout">
        <aside className="panel lesson-list">
          <input
            aria-label="Поиск темы"
            placeholder="Найти тему…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {modules.map((m) => (
            <div key={m.title}>
              <h4>{m.title}</h4>
              {lessons.map(
                (t, i) =>
                  i >= m.start &&
                  i < m.end &&
                  t.title.toLowerCase().includes(search.toLowerCase()) && (
                    <button
                      className={selected === i ? "active" : ""}
                      key={t.title}
                      onClick={() => setSelected(i)}
                    >
                      <span className="lesson-num">
                        {progress.topics.includes(i) ? (
                          <Check size={14} />
                        ) : (
                          String(i + 1).padStart(2, "0")
                        )}
                      </span>
                      {t.title}
                    </button>
                  ),
              )}
            </div>
          ))}
        </aside>
        <article className="panel article">
          <div className="eyebrow">
            ТЕМА {selected + 1} / {lessons.length}
          </div>
          <h2>{l.title}</h2>
          <p className="definition">{l.definition}</p>
          <h3>Разберёмся по шагам</h3>
          <p>{l.explanation}</p>
          <h3>Основные понятия</h3>
          <p>{l.concepts}</p>
          {[2, 5, 6, 16].includes(selected) && (
            <div className="relation-diagram">
              <span>
                authors
                <br />
                <small>PK id</small>
              </span>
              <b>1 → N</b>
              <span>
                books
                <br />
                <small>PK id · FK group_id</small>
              </span>
              <b>1 → N</b>
              <span>
                loans
                <br />
                <small>FK item_id · FK person_id</small>
              </span>
              <b>N ← 1</b>
              <span>
                readers
                <br />
                <small>PK id</small>
              </span>
            </div>
          )}
          <h3>Синтаксис на примере</h3>
          <p className="muted">
            Примеры рассчитаны на базу «Библиотека». Для эксперимента выберите
            её в песочнице.
          </p>
          <pre>{l.example}</pre>
          <h3>Как читается запрос</h3>
          <ol>
            {l.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          <div className="callout warning">
            <strong>Типичная ошибка</strong>
            <p>{l.mistake}</p>
          </div>
          <h3>Попробуйте самостоятельно</h3>
          <p>{l.exercise}</p>
          <h3>Проверьте понимание</h3>
          <ol>
            {l.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          <div className="sources">
            <h4>Официальные источники</h4>
            {l.source.map((url) => (
              <a target="_blank" rel="noreferrer" href={url} key={url}>
                SQLite · {url.split("/").pop()} <ExternalLink size={13} />
              </a>
            ))}
          </div>
          <div className="article-footer">
            <button
              className="button primary"
              onClick={() =>
                update((p) => ({
                  ...p,
                  topics: [...new Set([...p.topics, selected])],
                }))
              }
            >
              <Check size={16} />
              {progress.topics.includes(selected)
                ? "Тема изучена"
                : "Отметить изученной"}
            </button>
            <button
              disabled={selected === 19}
              className="text-button"
              onClick={() => {
                setSelected((s) => s + 1);
                window.scrollTo({ top: 0 });
              }}
            >
              Следующая тема <ArrowRight size={16} />
            </button>
          </div>
        </article>
      </div>
    </>
  );
}

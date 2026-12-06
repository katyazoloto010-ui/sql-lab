import { lazy, Suspense, useState, useEffect } from "react";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { lessons, modules } from "../curriculum";
import { activity } from "../services/progress";
import { ResultTable } from "../components/ResultTable";
import type { Progress } from "../types";
const InteractiveExample = lazy(() =>
  import("../features/InteractiveExample").then((m) => ({
    default: m.InteractiveExample,
  })),
);
export function Theory({
  progress,
  update,
}: {
  progress: Progress;
  update: React.Dispatch<React.SetStateAction<Progress>>;
}) {
  const requested = Number(
    new URLSearchParams(location.hash.split("?")[1]).get("topic") ??
      progress.lastTopic,
  );
  const [selected, setSelected] = useState(
      Number.isInteger(requested) && requested >= 0 && requested < 20
        ? requested
        : 0,
    ),
    [search, setSearch] = useState(""),
    [answers, setAnswers] = useState<number[]>([]),
    [feedback, setFeedback] = useState("");
  useEffect(() => {
    update((p) => ({
      ...p,
      lastTopic: selected,
      lastPage: "theory?topic=" + selected,
    }));
  }, [selected]);
  useEffect(() => {
    const on = () => {
      const t = Number(
        new URLSearchParams(location.hash.split("?")[1]).get("topic"),
      );
      if (
        location.hash.startsWith("#theory?") &&
        Number.isInteger(t) &&
        t >= 0 &&
        t < 20
      ) {
        setSelected(t);
        setAnswers([]);
        setFeedback("");
      }
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const l = lessons[selected],
    quiz = progress.quizzes[selected];
  function select(i: number) {
    setSelected(i);
    setAnswers([]);
    setFeedback("");
    update((p) => ({ ...p, lastTopic: i }));
    history.replaceState(null, "", "#theory?topic=" + i);
    window.scrollTo({ top: 0 });
  }
  const sections = [
    ["purpose", "Цель и значимость"],
    ["definition", "Определение"],
    ["explanation", "Объяснение"],
    ["terms", "Основные понятия"],
    ["visual", "Наглядный пример"],
    ["syntax", "Синтаксис"],
    ["example", "Интерактивный пример"],
    ["mistakes", "Типичные ошибки"],
    ["practice", "Закрепление"],
    ["quiz", "Контрольные вопросы"],
    ["summary", "Резюме и источники"],
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ПОСЛЕДОВАТЕЛЬНЫЙ КУРС</div>
          <h1>Теория</h1>
          <p>
            Понимание начинается с основ. Изучение отмечаете вы; проверка знаний
            учитывается отдельно.
          </p>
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
          {modules.map((m, mi) => {
            const done = progress.topics.filter(
              (i) => i >= m.start && i < m.end,
            ).length;
            return (
              <details
                key={m.title}
                open={search ? true : selected >= m.start && selected < m.end}
                className="module-lessons"
              >
                <summary>
                  {m.title}{" "}
                  <span>
                    {done}/{m.end - m.start}
                  </span>
                </summary>
                <progress max={m.end - m.start} value={done} />
                {lessons.map(
                  (t, i) =>
                    i >= m.start &&
                    i < m.end &&
                    t.title.toLowerCase().includes(search.toLowerCase()) && (
                      <button
                        className={selected === i ? "active" : ""}
                        key={t.title}
                        aria-current={selected === i ? "step" : undefined}
                        onClick={() => select(i)}
                      >
                        <span
                          className={
                            progress.topics.includes(i)
                              ? "lesson-num learned"
                              : "lesson-num"
                          }
                        >
                          {progress.topics.includes(i) ? (
                            <Check size={18} />
                          ) : (
                            String(i + 1).padStart(2, "0")
                          )}
                        </span>
                        <span>{t.title}</span>
                        {progress.quizzes[i]?.score ===
                          progress.quizzes[i]?.total &&
                          progress.quizzes[i] && (
                            <ShieldCheck
                              size={18}
                              aria-label="Контроль пройден"
                            />
                          )}
                      </button>
                    ),
                )}
              </details>
            );
          })}
          {search &&
            !lessons.some((t) =>
              t.title.toLowerCase().includes(search.toLowerCase()),
            ) && <p>Темы не найдены. Измените запрос.</p>}
          <details className="lesson-toc" open>
            <summary>Оглавление темы</summary>
            {sections.map(([id, text]) => (
              <a
                href={"#lesson-" + id}
                key={id}
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("lesson-" + id)
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {text}
              </a>
            ))}
          </details>
        </aside>
        <article className="panel article lesson-article">
          <div className="eyebrow">ТЕМА {selected + 1} / 20</div>
          <h2>{l.title}</h2>
          <section id="lesson-purpose">
            <h3>Цель и практическая значимость</h3>
            <p>
              <strong>После темы вы сможете:</strong> {l.goal}
            </p>
            <p>{l.why}</p>
          </section>
          <section id="lesson-definition">
            <h3>Определение</h3>
            <p className="definition">{l.definition}</p>
          </section>
          <section id="lesson-explanation">
            <h3>Разберёмся по шагам</h3>
            <p>{l.explanation}</p>
            <p>{l.deep}</p>
          </section>
          <section id="lesson-terms">
            <h3>Основные понятия</h3>
            <dl className="glossary">
              {l.terms.map(([term, text]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            <details>
              <summary>Дополнительные понятия исходного урока</summary>
              <p>{l.concepts}</p>
            </details>
          </section>
          <section id="lesson-visual">
            <h3>Наглядный пример</h3>
            {selected < 5 ? (
              <>
                <p>
                  В каждой строке — одна синтетическая книга. name — свойство, а
                  значение «Тихий берег» относится к конкретной записи. Порядок
                  показа не определяет ключ.
                </p>
                <ResultTable
                  result={{
                    columns: ["id", "name", "price"],
                    values: [
                      [1, "Тихий берег", 400],
                      [2, "Мир алгоритмов", 1200],
                      [3, "Лесные истории", 600],
                    ],
                  }}
                />
              </>
            ) : (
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
                  <small>FK author_id</small>
                </span>
                <b>1 → N</b>
                <span>
                  loans
                  <br />
                  <small>FK book_id · reader_id</small>
                </span>
                <b>N ← 1</b>
                <span>
                  readers
                  <br />
                  <small>PK id</small>
                </span>
              </div>
            )}
          </section>
          <section id="lesson-syntax">
            <h3>Синтаксис и структура</h3>
            <pre>{l.syntax}</pre>
          </section>
          <section id="lesson-example">
            <h3>Интерактивный пример</h3>
            <p>
              {selected < 8
                ? "Наблюдайте за результатом готовой команды. Подробный синтаксис SQL будет объяснён в следующих темах."
                : "Выполните запрос, затем измените одно условие и сравните результат."}{" "}
              Пример не изменяет практикум и песочницу.
            </p>
            <Suspense
              fallback={<p role="status">Загрузка редактора примера…</p>}
            >
              <InteractiveExample
                key={"example-" + selected}
                initial={l.example}
              />
            </Suspense>
            <h4>Построчный разбор</h4>
            <ol>
              {l.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <p>
              Результат интерпретируется по выбранным столбцам и операциям:{" "}
              {l.goal} Если набор пуст, проверьте границы условий; для изменения
              данных отсутствие таблицы результата само по себе не означает
              ошибку.
            </p>
          </section>
          <section id="lesson-mistakes" className="callout warning">
            <h3>Типичная ошибка</h3>
            <p>{l.mistake}</p>
          </section>
          <section id="lesson-practice">
            <h3>Практическое закрепление</h3>
            <p>{l.practicePrompt}</p>
            <Suspense fallback={<p>Загрузка закрепления…</p>}>
              <InteractiveExample
                key={"practice-" + selected}
                initial={
                  selected < 8
                    ? l.practiceSolution
                    : "-- Составьте запрос по условию\n"
                }
                solution={l.practiceSolution}
                structural={selected === 17 || selected === 18}
                onSolved={() =>
                  setFeedback(
                    "Практическое закрепление выполнено. Ответьте также на контрольные вопросы.",
                  )
                }
              />
            </Suspense>
            <details>
              <summary>Дополнительное задание</summary>
              <p>{l.exercise}</p>
            </details>
          </section>
          <section id="lesson-quiz">
            <h3>Проверьте понимание</h3>
            <p>
              Три вопроса проверяются по выбранным ответам. Просмотр страницы не
              считается усвоением.
            </p>
            {l.quiz.map((q, qi) => (
              <fieldset key={selected + "-" + qi}>
                <legend>
                  {qi + 1}. {q.text}
                </legend>
                {q.options.map((o, oi) => (
                  <label className="quiz-option" key={o}>
                    <input
                      type="radio"
                      name={"quiz-" + qi}
                      checked={answers[qi] === oi}
                      onChange={() =>
                        setAnswers((a) => {
                          const next = [...a];
                          next[qi] = oi;
                          return next;
                        })
                      }
                    />
                    {o}
                  </label>
                ))}
                {quiz && (
                  <p className="quiz-explanation">
                    {quiz.answers[qi] === q.correct
                      ? "Верно."
                      : "Стоит повторить. "}
                    {q.explanation}
                  </p>
                )}
              </fieldset>
            ))}
            <button
              className="button primary"
              disabled={l.quiz.some((_, i) => answers[i] === undefined)}
              onClick={() => {
                const score = l.quiz.filter(
                  (q, i) => answers[i] === q.correct,
                ).length;
                update((p) => ({
                  ...p,
                  quizzes: {
                    ...p.quizzes,
                    [selected]: {
                      answers,
                      score,
                      total: l.quiz.length,
                      at: new Date().toISOString(),
                    },
                  },
                  activity: [
                    activity(
                      "quiz",
                      l.title + ": " + score + "/" + l.quiz.length,
                    ),
                    ...p.activity,
                  ].slice(0, 200),
                }));
                setFeedback(
                  "Контрольные вопросы: " + score + " из " + l.quiz.length,
                );
              }}
            >
              Проверить ответы
            </button>
            {quiz && (
              <p className="tag">
                Последний результат: {quiz.score}/{quiz.total}
              </p>
            )}
            <ol>
              {l.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
            {feedback && <p role="status">{feedback}</p>}
          </section>
          <section id="lesson-summary">
            <h3>Краткое резюме</h3>
            <p>{l.summary}</p>
            <div className="sources">
              <h4>Официальные источники</h4>
              {l.source.map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  SQLite · {url.split("/").pop()} <ExternalLink size={16} />
                </a>
              ))}
            </div>
          </section>
          <div className="article-footer">
            <button
              disabled={selected === 0}
              className="button secondary"
              onClick={() => select(selected - 1)}
            >
              <ArrowLeft size={17} />
              Предыдущая тема
            </button>
            <button
              className="button primary"
              onClick={() =>
                update((p) => ({
                  ...p,
                  topics: [...new Set([...p.topics, selected])],
                  lastTopic: selected,
                  activity: p.topics.includes(selected)
                    ? p.activity
                    : [activity("topic", l.title), ...p.activity].slice(0, 200),
                }))
              }
            >
              <Check size={17} />
              {progress.topics.includes(selected)
                ? "Тема изучена"
                : "Отметить изученной"}
            </button>
            <button
              disabled={selected === lessons.length - 1}
              className="button secondary"
              onClick={() => select(selected + 1)}
            >
              Следующая тема <ArrowRight size={17} />
            </button>
          </div>
        </article>
      </div>
    </>
  );
}

import { useState } from "react";
import {
  Download,
  Upload,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Lightbulb,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { lessons, modules } from "../curriculum";
import { variants } from "../databases";
import { tasksFor, levelNames } from "../tasks";
import { initial, progressFile, parseProgressFile } from "../services/progress";
import type { Progress as State } from "../types";
function Ring({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const percent = Math.round((value / max) * 100);
  return (
    <div className="ring-stat">
      <div
        className="progress-ring"
        style={
          { "--progress-angle": percent * 3.6 + "deg" } as React.CSSProperties
        }
        role="img"
        aria-label={`${label}: ${value} из ${max}, ${percent}%`}
      >
        <strong>{percent}%</strong>
      </div>
      <div>
        <h3>{label}</h3>
        <p>
          {value} / {max}
        </p>
      </div>
    </div>
  );
}
export function Progress({
  progress,
  update,
}: {
  progress: State;
  update: React.Dispatch<React.SetStateAction<State>>;
}) {
  const [message, setMessage] = useState(""),
    [error, setError] = useState(false);
  const v = variants[progress.primaryVariant - 1],
    main = tasksFor(v),
    solved = main.filter((t) => progress.solved.includes(t.id)),
    score = solved.reduce((a, t) => a + t.maxScore, 0),
    all = variants.flatMap(tasksFor),
    additional = all.filter((t) => !main.some((x) => x.id === t.id)),
    extraSolved = additional.filter((t) => progress.solved.includes(t.id)),
    quizzes = Object.values(progress.quizzes),
    passed = quizzes.filter((q) => q.score === q.total).length,
    attempts = Object.values(progress.attempts).reduce((a, b) => a + b, 0),
    nextTopic = lessons.findIndex((_, i) => !progress.topics.includes(i)),
    weak = Object.entries(progress.quizzes)
      .filter(([, q]) => q.score < q.total)
      .map(([id]) => Number(id));
  function goTopic(i: number) {
    location.hash = "theory?topic=" + Math.max(0, i);
  }
  function exportProgress() {
    const url = URL.createObjectURL(
      new Blob([progressFile(progress)], {
        type: "application/json;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "sql-lab-progress-v2.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ВАША ТРАЕКТОРИЯ</div>
          <h1>Мой прогресс</h1>
          <p>
            Основной вариант: {v.name}. Отметки изучения и результаты проверок
            учитываются отдельно.
          </p>
        </div>
        <div className="toolbar">
          <button className="button secondary" onClick={exportProgress}>
            <Download size={18} />
            Экспортировать прогресс
          </button>
          <label className="button secondary">
            <Upload size={18} />
            Импортировать прогресс
            <input
              hidden
              type="file"
              accept=".json,application/json"
              aria-label="Импортировать прогресс"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  if (f.size > 2_000_000)
                    throw new Error("Файл должен быть меньше 2 МБ.");
                  const p = parseProgressFile(await f.text());
                  if (
                    confirm(
                      "Заменить текущий прогресс данными из файла? Сначала экспортируйте текущие результаты, если хотите сохранить их отдельно.",
                    )
                  ) {
                    update(p);
                    setMessage("Прогресс импортирован.");
                    setError(false);
                  }
                } catch (err) {
                  setMessage(String(err));
                  setError(true);
                }
                e.target.value = "";
              }}
            />
          </label>
          <button
            className="button danger"
            onClick={() => {
              if (
                confirm(
                  "Удалить все изученные темы, результаты, попытки и черновики? Отменить это действие нельзя.",
                )
              ) {
                update({
                  ...initial,
                  dark: progress.dark,
                  textSize: progress.textSize,
                  collapsed: progress.collapsed,
                });
                setMessage("Прогресс сброшен. Настройки читаемости сохранены.");
                setError(false);
              }
            }}
          >
            <RotateCcw size={18} />
            Сбросить прогресс
          </button>
        </div>
      </div>
      {message && (
        <div
          role="status"
          className={`feedback ${error ? "error" : "correct"}`}
        >
          {message}
        </div>
      )}
      <div className="progress-overview">
        <section className="panel">
          <Ring
            value={progress.topics.length}
            max={20}
            label="Теоретический курс"
          />
        </section>
        <section className="panel">
          <Ring value={solved.length} max={12} label="Основной вариант" />
        </section>
        <section className="panel stat">
          <strong>
            {score}
            <small> / 23</small>
          </strong>
          <span>Баллы основного варианта</span>
          <p>
            {score >= 20
              ? "Ориентир «5»"
              : score >= 16
                ? "Ориентир «4»"
                : score >= 11
                  ? "Ориентир «3»"
                  : "Продолжайте практику"}
          </p>
        </section>
        <section className="panel stat">
          <strong>{attempts}</strong>
          <span>Попыток проверки</span>
          <p>Фактические отправки решений</p>
        </section>
      </div>
      <div className="two-columns progress-columns">
        <section className="panel padded">
          <h2>Учебные модули</h2>
          {modules.map((m) => {
            const n = progress.topics.filter(
                (i) => i >= m.start && i < m.end,
              ).length,
              q = Object.entries(progress.quizzes).filter(
                ([k, v]) =>
                  Number(k) >= m.start &&
                  Number(k) < m.end &&
                  v.score === v.total,
              ).length;
            return (
              <div className="progress-item" key={m.title}>
                <div>
                  <strong>{m.title}</strong>
                  <span>
                    {n}/{m.end - m.start} изучено
                  </span>
                </div>
                <progress max={m.end - m.start} value={n} />
                <p className="muted">
                  Контроль пройден: {q}/{m.end - m.start} тем
                </p>
              </div>
            );
          })}
          <h3>Практика по сложности</h3>
          {[1, 2, 3].map((l) => (
            <div className="progress-item" key={l}>
              <div>
                <span>{levelNames[l]}</span>
                <span>
                  {solved.filter((t) => t.level === l).length}/
                  {main.filter((t) => t.level === l).length}
                </span>
              </div>
              <progress
                max={main.filter((t) => t.level === l).length}
                value={solved.filter((t) => t.level === l).length}
              />
            </div>
          ))}
          <a href="#variants">Изменить основной вариант</a>
        </section>
        <section className="panel padded">
          <h2>Следующий шаг</h2>
          <div className="callout recommendation">
            <BookOpen size={24} />
            <div>
              <h3>
                {weak.length
                  ? "Повторите тему с неточными ответами"
                  : nextTopic >= 0
                    ? "Продолжите последовательный курс"
                    : "Закрепите курс самостоятельной практикой"}
              </h3>
              <p>
                {weak.length
                  ? lessons[weak[0]].title
                  : nextTopic >= 0
                    ? lessons[nextTopic].title
                    : "Перейдите к следующему нерешённому заданию."}
              </p>
              <button
                className="text-button"
                onClick={() => goTopic(weak[0] ?? nextTopic)}
              >
                Продолжить обучение <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <div className="learning-metrics">
            <p>
              <CheckCircle2 size={20} />
              Контрольные вопросы:{" "}
              <strong>
                {quizzes.reduce((s, q) => s + q.score, 0)}/
                {lessons.reduce((s, l) => s + l.quiz.length, 0)}
              </strong>
            </p>
            <p>Полностью пройдено: {passed}/20 проверок</p>
            <p>
              <Lightbulb size={20} />
              Открыто уровней подсказок:{" "}
              <strong>
                {Object.values(progress.hints).reduce((a, b) => a + b, 0)}
              </strong>
            </p>
            <p>
              <Eye size={20} />
              Просмотрено эталонов:{" "}
              <strong>{progress.viewedSolutions.length}</strong>
            </p>
            <p>
              Выполнено до просмотра эталона:{" "}
              {progress.independentSolved.length}
            </p>
          </div>
          <div className="toolbar">
            <button
              className="button secondary"
              onClick={() => goTopic(weak[0] ?? 9)}
            >
              Повторить сложные темы
            </button>
            <button
              className="button primary"
              onClick={() => {
                update((p) => ({ ...p, variant: p.primaryVariant }));
                location.hash = "practice";
              }}
            >
              Практика основного варианта
            </button>
          </div>
          {progress.legacySolved.length > 0 && (
            <p className="muted">
              Сохранены исторические прохождения из предыдущей версии:{" "}
              {progress.legacySolved.length}. Навыки AND/OR и DISTINCT/LIMIT
              расширены; при необходимости повторите задания 5–6.
            </p>
          )}
        </section>
      </div>
      <div className="two-columns progress-columns">
        <section className="panel padded">
          <h2>Дополнительная практика</h2>
          <p>
            {extraSolved.length}/{additional.length} заданий вне основного
            варианта · {extraSolved.reduce((a, t) => a + t.maxScore, 0)} баллов
          </p>
          {variants.map((v) => (
            <p className="split" key={v.id}>
              <span>
                {v.name}
                {v.id === progress.primaryVariant ? " · основной" : ""}
              </span>
              <strong>
                {tasksFor(v)
                  .filter((t) => progress.solved.includes(t.id))
                  .reduce((a, t) => a + t.maxScore, 0)}{" "}
                / 23 б.
              </strong>
            </p>
          ))}
          <div className="callout">
            Данные хранятся только в этом браузере. Экспортируйте прогресс перед
            переходом на другой компьютер. Файл содержит учебные результаты и
            SQL-черновики; персональные данные для работы не нужны.
          </div>
        </section>
        <section className="panel padded">
          <h2>История обучения</h2>
          {progress.activity.length ? (
            <ol className="activity-list">
              {progress.activity.slice(0, 20).map((a) => (
                <li key={a.id}>
                  <span className="tag">
                    {a.type === "topic"
                      ? "Теория"
                      : a.type === "quiz"
                        ? "Контроль"
                        : "Практика"}
                  </span>
                  <strong>{a.title}</strong>
                  <time dateTime={a.at}>
                    {new Date(a.at).toLocaleString("ru-RU")}
                  </time>
                </li>
              ))}
            </ol>
          ) : (
            <p>
              История пока пуста. Здесь появятся отметки изучения, результаты
              вопросов и выполненные задания.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

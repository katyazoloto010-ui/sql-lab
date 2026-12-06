import { lessons, modules } from "../curriculum";
import { variants } from "../databases";
import { tasksFor, levelNames } from "../tasks";
import { initial } from "../hooks/useProgress";
import type { Progress as State } from "../types";
export function Progress({
  progress,
  update,
}: {
  progress: State;
  update: React.Dispatch<React.SetStateAction<State>>;
}) {
  const all = variants.flatMap(tasksFor),
    solved = all.filter((t) => progress.solved.includes(t.id)),
    score = solved.reduce((a, t) => a + t.level, 0);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ВАША ТРАЕКТОРИЯ</div>
          <h1>Мой прогресс</h1>
          <p>Каждая изученная тема и решённая задача — следующий шаг.</p>
        </div>
        <span className="tag">Только в этом браузере</span>
      </div>
      <div className="stats">
        <div className="panel stat">
          <strong>
            {Math.round((progress.topics.length / lessons.length) * 100)}%
          </strong>
          <span>теории изучено</span>
        </div>
        <div className="panel stat">
          <strong>
            {solved.length}
            <small> / {all.length}</small>
          </strong>
          <span>заданий выполнено</span>
        </div>
        <div className="panel stat">
          <strong>
            {score}
            <small> / {all.reduce((a, t) => a + t.level, 0)}</small>
          </strong>
          <span>баллов за все варианты</span>
        </div>
        <div className="panel stat">
          <strong>
            {Object.values(progress.attempts).reduce((a, b) => a + b, 0)}
          </strong>
          <span>попыток проверки</span>
        </div>
      </div>
      <div className="two-columns">
        <section className="panel padded">
          <h2>Учебные модули</h2>
          {modules.map((m) => {
            const n = progress.topics.filter(
              (i) => i >= m.start && i < m.end,
            ).length;
            return (
              <div className="progress-item" key={m.title}>
                <div>
                  <strong>{m.title}</strong>
                  <span>
                    {n} / {m.end - m.start}
                  </span>
                </div>
                <progress max={m.end - m.start} value={n} />
              </div>
            );
          })}
          <h3>Практика по уровню</h3>
          {[1, 2, 3].map((l) => (
            <div className="progress-item" key={l}>
              <div>
                <span>{levelNames[l]}</span>
                <span>
                  {solved.filter((t) => t.level === l).length} /{" "}
                  {all.filter((t) => t.level === l).length}
                </span>
              </div>
              <progress
                max={all.filter((t) => t.level === l).length}
                value={solved.filter((t) => t.level === l).length}
              />
            </div>
          ))}
        </section>
        <section className="panel padded">
          <h2>Следующий шаг</h2>
          <p>
            {progress.topics.length < 9
              ? "Разберитесь с таблицами и ключами, затем переходите к SELECT."
              : solved.length < 4
                ? "Закрепите выборку и фильтрацию в первых четырёх заданиях своего варианта."
                : "Попробуйте GROUP BY и JOIN, а затем составьте собственный сводный отчёт."}
          </p>
          <h3>Результаты вариантов</h3>
          {variants.map((v) => (
            <p className="split" key={v.id}>
              <span>{v.name}</span>
              <strong>
                {tasksFor(v)
                  .filter((t) => progress.solved.includes(t.id))
                  .reduce((a, t) => a + t.level, 0)}{" "}
                / 23 б.
              </strong>
            </p>
          ))}
          <div className="callout">
            Прогресс, настройки и черновики хранятся в localStorage текущего
            браузера. Они не синхронизируются между компьютерами и могут
            исчезнуть при очистке данных сайта.
          </div>
          <button
            className="button danger"
            onClick={() => {
              if (
                confirm(
                  "Удалить все изученные темы, результаты, попытки и черновики? Отменить это действие нельзя.",
                )
              )
                update({ ...initial, dark: progress.dark });
            }}
          >
            Сбросить прогресс
          </button>
        </section>
      </div>
    </>
  );
}

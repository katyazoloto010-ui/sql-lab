import {
  ArrowRight,
  Database,
  Braces,
  ChartNoAxesCombined,
  Layers,
  ArrowUpRight,
  Check,
  Terminal,
} from "lucide-react";
import { lessons, modules } from "../curriculum";
import { variants } from "../databases";
import { tasksFor } from "../tasks";
import type { Progress } from "../types";
export function Home({
  progress,
  navigate,
}: {
  progress: Progress;
  navigate: (s: string) => void;
}) {
  const all = variants.flatMap(tasksFor),
    percent = Math.round(
      ((progress.topics.length + progress.solved.length) /
        (lessons.length + all.length)) *
        100,
    ),
    icons = [Database, Braces, ChartNoAxesCombined, Layers];
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ВАШЕ ПРОСТРАНСТВО ДЛЯ ПРАКТИКИ</div>
          <h1>Лаборатория данных</h1>
          <p>Изучайте SQL. Исследуйте связи. Находите ответы.</p>
        </div>
        <span className="local-badge">
          <span /> Локальное обучение
        </span>
      </div>
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-label">
            ОТ ПЕРВОЙ ТАБЛИЦЫ К СЛОЖНЫМ ЗАПРОСАМ
          </span>
          <h2>
            Большие открытия
            <br />
            начинаются с <em>SELECT.</em>
          </h2>
          <p>
            Понятная теория и настоящие базы данных.
            <br />
            Всё, чтобы научиться говорить на языке SQL.
          </p>
          <div className="hero-actions">
            <button className="button light" onClick={() => navigate("theory")}>
              Начать обучение <ArrowRight size={17} />
            </button>
            <button
              className="button ghost"
              onClick={() => navigate("practice")}
            >
              Открыть практикум
            </button>
          </div>
        </div>
        <div className="hero-code">
          <div className="code-top">
            <span />
            <span />
            <span />
            <small>первое_открытие.sql</small>
          </div>
          <code>
            <span className="code-comment">-- Всё начинается с вопроса</span>
            <br />
            <b>SELECT</b> name, value
            <br />
            <b>FROM</b> books
            <br />
            <b>WHERE</b> value &gt; 700
            <br />
            <b>ORDER BY</b> value <b>DESC</b>;
          </code>
          <div className="code-success">
            <Check size={14} /> Готовы исследовать данные?
          </div>
        </div>
      </section>
      <div className="stats">
        <div className="panel stat">
          <span className="stat-label">ПОСЛЕДОВАТЕЛЬНЫЙ КУРС</span>
          <strong>
            {lessons.length}
            <small> тем</small>
          </strong>
          <span>От основ до объединения таблиц</span>
        </div>
        <div className="panel stat">
          <span className="stat-label">НАСТОЯЩАЯ ПРАКТИКА</span>
          <strong>
            {all.length}
            <small> задания</small>
          </strong>
          <span>Три уровня сложности</span>
        </div>
        <div className="panel stat">
          <span className="stat-label">УЧЕБНЫЕ БАЗЫ</span>
          <strong>
            {variants.length}
            <small> вариантов</small>
          </strong>
          <span>Разные предметные области</span>
        </div>
        <div className="panel stat">
          <span className="stat-label">ВАШ ПРОГРЕСС</span>
          <strong>
            {percent}
            <small>%</small>
          </strong>
          <progress max="100" value={percent} />
          <span>
            {progress.topics.length} тем · {progress.solved.length} решений
          </span>
        </div>
      </div>
      <div className="section-heading">
        <div>
          <h2>Ваш учебный маршрут</h2>
          <p>Четыре модуля — одна прочная основа.</p>
        </div>
        <button className="text-button" onClick={() => navigate("theory")}>
          Весь курс <ArrowRight size={16} />
        </button>
      </div>
      <div className="module-grid">
        {modules.map((m, i) => {
          const Icon = icons[i];
          return (
            <button
              className="panel module-card"
              onClick={() => navigate("theory")}
              key={m.title}
            >
              <div className="card-top">
                <span className={`module-icon color-${i}`}>
                  <Icon size={22} />
                </span>
                <span className="muted">
                  0{i + 1} <ArrowUpRight size={16} />
                </span>
              </div>
              <h3>{m.title}</h3>
              <p>{m.caption}</p>
              <div className="module-bottom">
                <span>{m.end - m.start} тем</span>
                <span>
                  {
                    progress.topics.filter((n) => n >= m.start && n < m.end)
                      .length
                  }{" "}
                  изучено
                </span>
              </div>
              <progress
                max={m.end - m.start}
                value={
                  progress.topics.filter((n) => n >= m.start && n < m.end)
                    .length
                }
              />
            </button>
          );
        })}
      </div>
      <div className="two-columns home-bottom">
        <section className="panel padded">
          <h2>Три шага к результату</h2>
          {[
            [
              "Разберитесь в теории",
              "Определения, примеры и разбор каждой строки.",
            ],
            [
              "Проверьте себя на практике",
              "Выберите вариант и выполните настоящий SQL-запрос.",
            ],
            [
              "Двигайтесь дальше",
              "Получите обратную связь и отслеживайте прогресс.",
            ],
          ].map(([title, text], i) => (
            <div className="step" key={title}>
              <span>{i + 1}</span>
              <div>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </section>
        <section className="panel padded sandbox-promo">
          <span className="module-icon">
            <Terminal size={24} />
          </span>
          <h2>Есть идея для запроса?</h2>
          <p>
            В песочнице можно экспериментировать без оценок: создавать таблицы,
            менять данные и пробовать новые решения.
          </p>
          <button className="text-button" onClick={() => navigate("sandbox")}>
            Перейти в песочницу <ArrowRight size={17} />
          </button>
          <div className="callout">
            Работает прямо в браузере.
            <br />
            Без регистрации и передачи ваших решений на сервер.
          </div>
        </section>
      </div>
    </>
  );
}

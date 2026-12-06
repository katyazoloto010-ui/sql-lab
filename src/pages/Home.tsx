import {
  ArrowRight,
  Database,
  Braces,
  ChartNoAxesCombined,
  Layers,
  ArrowUpRight,
  Check,
  Terminal,
  Play,
} from "lucide-react";
import { modules } from "../curriculum";
import { DataMotif } from "../components/DataMotif";
import { DashboardStats } from "../components/DashboardStats";

import type { Progress } from "../types";
export function Home({
  progress,
  navigate,
}: {
  progress: Progress;
  navigate: (s: string) => void;
}) {
  const icons = [Database, Braces, ChartNoAxesCombined, Layers];
  return (
    <div className="dashboard">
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
            <button
              className="button primary"
              onClick={() => navigate("theory")}
            >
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
        <div className="hero-visual">
          <DataMotif />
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
              <b>SELECT</b> name, price
              <br />
              <b>FROM</b> books
              <br />
              <b>WHERE</b> price &gt; 700
              <br />
              <b>ORDER BY</b> price <b>DESC</b>;
            </code>
            <div className="code-success">
              <Check size={14} /> Готовы исследовать данные?
            </div>
          </div>
        </div>
      </section>
      <DashboardStats progress={progress} />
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
              className={`panel module-card module-${i}`}
              onClick={() => navigate("theory?topic=" + m.start)}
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
        <section className="panel padded steps-panel">
          <div className="section-kicker">ОТ ЗНАНИЙ К НАВЫКУ</div>
          <h2>Три шага к результату</h2>
          <DataMotif compact />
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
          <div className="sandbox-preview">
            <div className="code-top">
              <span />
              <span />
              <span />
              <small>ваш_эксперимент.sql</small>
            </div>
            <code>
              <span>
                <i>1</i>
                <b>SELECT</b> *
              </span>
              <span>
                <i>2</i>
                <b>FROM</b> books
              </span>
              <span>
                <i>3</i>
                <b>WHERE</b> price &gt; 700;
              </span>
            </code>
            <button
              aria-label="Открыть SQL-песочницу"
              onClick={() => navigate("sandbox")}
            >
              <Play size={19} fill="currentColor" />
            </button>
          </div>
          <span className="sandbox-footnote">
            Без регистрации · SQLite прямо в браузере
          </span>
        </section>
      </div>
    </div>
  );
}

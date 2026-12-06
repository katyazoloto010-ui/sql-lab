import { useEffect, useState } from "react";
import {
  LibraryBig,
  ShoppingCart,
  Car,
  Hotel,
  Plane,
  Dumbbell,
  ArrowRight,
  Star,
  ArrowLeft,
} from "lucide-react";
import { variants } from "../databases";
import { tasksFor, levelNames } from "../tasks";
import { DatabaseSchema } from "../components/DatabaseSchema";
import type { Progress } from "../types";
const icons = [LibraryBig, ShoppingCart, Car, Hotel, Plane, Dumbbell];
export function Variants({
  choose,
  progress,
  update,
}: {
  choose: (id: number) => void;
  progress: Progress;
  update: React.Dispatch<React.SetStateAction<Progress>>;
}) {
  const read = () =>
    Number(new URLSearchParams(location.hash.split("?")[1]).get("id")) || 0;
  const [selected, setSelected] = useState(read);
  useEffect(() => {
    const on = () => setSelected(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const v = variants[selected - 1];
  if (v)
    return (
      <>
        <div className="page-heading">
          <div>
            <div className="eyebrow">ВАРИАНТ {v.id}</div>
            <h1>{v.name}</h1>
            <p>{v.description}</p>
          </div>
          <button
            className="button secondary"
            onClick={() => {
              location.hash = "variants";
              setSelected(0);
            }}
          >
            <ArrowLeft size={17} />
            Все варианты
          </button>
        </div>
        <div className="panel padded">
          <div className="toolbar">
            <button className="button primary" onClick={() => choose(v.id)}>
              Открыть практикум <ArrowRight size={17} />
            </button>
            <button
              className="button secondary"
              onClick={() => update((p) => ({ ...p, primaryVariant: v.id }))}
            >
              <Star size={17} />
              {progress.primaryVariant === v.id
                ? "Основной вариант"
                : "Сделать основным"}
            </button>
            <span>
              12 заданий · 23 балла · 4 базовых / 5 средних / 3 повышенных
            </span>
          </div>
          <DatabaseSchema variant={v} />
          <h3>Задания</h3>
          {tasksFor(v).map((t) => (
            <details key={t.id} className="solution">
              <summary>
                {t.index + 1}. {t.title} · {levelNames[t.level]} · {t.maxScore}{" "}
                б.
              </summary>
              <p>{t.description}</p>
              <p>
                <strong>Навык:</strong> {t.skill}
              </p>
              <a href={"#theory?topic=" + t.theory}>
                Изучить соответствующую тему
              </a>
            </details>
          ))}
        </div>
      </>
    );
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ШЕСТЬ ПРЕДМЕТНЫХ ОБЛАСТЕЙ</div>
          <h1>Индивидуальные варианты</h1>
          <p>
            Одна матрица навыков, разные данные. Основной вариант определяет
            вашу учебную траекторию.
          </p>
        </div>
        <span className="tag">{variants.flatMap(tasksFor).length} задания</span>
      </div>
      <div className="variant-grid">
        {variants.map((v, i) => {
          const Icon = icons[i],
            tasks = tasksFor(v),
            done = tasks.filter((t) => progress.solved.includes(t.id)).length;
          return (
            <article
              className={
                "panel variant-card domain-" +
                i +
                (progress.primaryVariant === v.id ? " main-variant" : "")
              }
              key={v.id}
            >
              <div className="card-top">
                <span className="domain-icon">
                  <Icon size={28} />
                </span>
                <span className="muted">
                  Вариант 0{v.id}
                  {progress.primaryVariant === v.id && (
                    <Star size={17} aria-label="Основной" />
                  )}
                </span>
              </div>
              <h2>{v.name}</h2>
              <p>{v.description}</p>
              <p className="variant-meta">
                {v.tables.length} таблицы · {tasks.length} заданий ·{" "}
                {tasks.reduce((a, t) => a + t.maxScore, 0)} балла
              </p>
              <p className="muted">4 базовых · 5 средних · 3 повышенных</p>
              <progress
                aria-label={"Прогресс " + v.name}
                max={12}
                value={done}
              />
              <p className="split">
                <span>{done}/12 выполнено</span>
                <strong>{Math.round((done / 12) * 100)}%</strong>
              </p>
              <button
                className="button primary full"
                onClick={() => {
                  location.hash = "variants?id=" + v.id;
                  setSelected(v.id);
                }}
              >
                {done ? "Продолжить вариант" : "Открыть вариант"}{" "}
                <ArrowRight size={17} />
              </button>
              <button
                className="text-button"
                aria-pressed={progress.primaryVariant === v.id}
                onClick={() => update((p) => ({ ...p, primaryVariant: v.id }))}
              >
                <Star size={16} />
                {progress.primaryVariant === v.id
                  ? "Основной вариант"
                  : "Выбрать основным"}
              </button>
            </article>
          );
        })}
      </div>
      <div className="callout">
        Все базы содержат вымышленные данные. Основной вариант можно изменить,
        остальные доступны для дополнительной практики. Большие схемы и словарь
        доступны внутри варианта.
      </div>
    </>
  );
}

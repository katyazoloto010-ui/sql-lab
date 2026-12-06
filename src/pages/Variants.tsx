import { Database, ArrowUpRight } from "lucide-react";
import { variants } from "../databases";
import { tasksFor, levelNames } from "../tasks";
export function Variants({ choose }: { choose: (id: number) => void }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ШЕСТЬ ПРЕДМЕТНЫХ ОБЛАСТЕЙ</div>
          <h1>Индивидуальные варианты</h1>
          <p>Разные данные. Одинаковые навыки. Выберите свою задачу.</p>
        </div>
        <span className="tag">72 задания</span>
      </div>
      <div className="variant-grid">
        {variants.map((v) => (
          <article className="panel variant-card" key={v.id}>
            <div className="card-top">
              <span className="module-icon">
                <Database size={22} />
              </span>
              <span className="muted">ВАРИАНТ 0{v.id}</span>
            </div>
            <h2>{v.name}</h2>
            <p>{v.description}</p>
            <div className="er-diagram">
              <span>
                {v.tables[0]} <small>PK id</small>
              </span>
              <b>1 ↓ N</b>
              <span>
                {v.tables[1]} <small>FK group_id</small>
              </span>
              <b>1 ↓ N</b>
              <span>
                {v.tables[3]} <small>FK item_id · person_id</small>
              </span>
              <b>N ↑ 1</b>
              <span>
                {v.tables[2]} <small>PK id</small>
              </span>
            </div>
            <p className="muted">4 таблицы · 12 заданий · 23 балла</p>
            <details>
              <summary>Содержание и критерии</summary>
              {tasksFor(v).map((t) => (
                <p key={t.id}>
                  {t.index + 1}. {t.title} — {levelNames[t.level]}, {t.level} б.
                </p>
              ))}
              <p>
                4 базовых, 5 средних и 3 повышенных задания. Проверяются
                точность результата и обязательная сортировка. Все имена и
                записи синтетические.
              </p>
            </details>
            <button
              className="button secondary full"
              onClick={() => choose(v.id)}
            >
              Открыть вариант <ArrowUpRight size={17} />
            </button>
          </article>
        ))}
      </div>
      <div className="callout">
        Учебные схемы намеренно используют общие имена столбцов: group_id —
        родительская связь, item_id — объект, person_id — участник (в
        автосервисе — услуга), value — числовой показатель. Это позволяет
        сопоставлять сложность вариантов. Расшифровка доступна в практикуме.
      </div>
    </>
  );
}

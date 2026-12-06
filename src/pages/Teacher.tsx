import { Printer } from "lucide-react";
import { schedule, teacherNotes } from "../data/teacher";
import { variants, columns } from "../databases";
import { tasksFor } from "../tasks";
export function Teacher() {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ОТКРЫТАЯ МЕТОДИЧЕСКАЯ МАСТЕРСКАЯ</div>
          <h1>Преподавателю</h1>
          <p>Готовая основа занятия и материалы для осмысленной практики.</p>
        </div>
        <button className="button secondary" onClick={() => window.print()}>
          <Printer size={16} />
          Версия для печати
        </button>
      </div>
      <article className="panel article teacher">
        <div className="eyebrow">МЕТОДИЧЕСКАЯ РАЗРАБОТКА · 90 МИНУТ</div>
        <h2>
          Основы SQL.
          <br />
          Выборка и фильтрация данных
        </h2>
        {teacherNotes.slice(0, 6).map(([title, text]) => (
          <section key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </section>
        ))}
        <h3>Структура занятия</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Время</th>
                <th>Этап</th>
                <th>Действия преподавателя и студентов</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((row) => (
                <tr key={row[0]}>
                  {row.map((c) => (
                    <td key={c}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {teacherNotes.slice(6).map(([title, text]) => (
          <section key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </section>
        ))}
        <h3>Каталог баз и эталонных решений</h3>
        <p>
          Раздел открыт студентам. Доступ к эталонам не является защитой от
          списывания; понимание решения проверяется обсуждением.
        </p>
        {variants.map((v) => (
          <details className="solution" key={v.id}>
            <summary>
              {v.id}. {v.name} — 12 решений
            </summary>
            <p>{v.description}</p>
            <p>
              Связи: {v.tables[0]}.id → {v.tables[1]}.{columns(v).parent};{" "}
              {v.tables[1]}.id → {v.tables[3]}.{columns(v).item}; {v.tables[2]}
              .id → {v.tables[3]}.{columns(v).person}.
            </p>
            {tasksFor(v).map((t) => (
              <section key={t.id}>
                <h4>
                  {t.index + 1}. {t.title} · {t.level} б.
                </h4>
                <p>{t.description}</p>
                <pre>{t.solution}</pre>
                <p>{t.explanation}</p>
              </section>
            ))}
          </details>
        ))}
        <h3>Использование ИИ</h3>
        <p>
          Преподаватель определяет цели и критерии, отбирает источники,
          проверяет SQL и корректность формулировок. ИИ помогает создавать код и
          материалы. Любой новый материал требует проверки на реальном движке и
          экспертного прочтения перед использованием на занятии.
        </p>
      </article>
    </>
  );
}

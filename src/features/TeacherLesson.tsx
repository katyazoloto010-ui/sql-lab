import { schedule, teacherNotes } from "../data/teacher";
export function TeacherLesson() {
  return (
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
      <h3>Использование ИИ</h3>
      <p>
        Преподаватель определяет цели и критерии, отбирает источники, проверяет
        SQL и корректность формулировок. ИИ помогает создавать код и материалы.
        Любой новый материал требует проверки на реальном движке и экспертного
        прочтения перед использованием на занятии.
      </p>
    </article>
  );
}

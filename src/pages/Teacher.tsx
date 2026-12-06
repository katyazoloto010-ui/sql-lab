import type { Progress } from "../types";
import { useState } from "react";
import {
  Printer,
  Download,
  BookOpen,
  SlidersHorizontal,
  ClipboardList,
  CheckSquare,
  LibraryBig,
  ExternalLink,
} from "lucide-react";
import { TeacherLesson } from "../features/TeacherLesson";
import { variants } from "../databases";
import { tasksFor, levelNames } from "../tasks";
import { lessons, sources } from "../curriculum";
import { teacherNotes } from "../data/teacher";
import { selectWork, worksheetHtml } from "../services/worksheet";
const tabs = [
  ["lesson", "План занятия", ClipboardList],
  ["plan", "Тематический план", BookOpen],
  ["bank", "Банк заданий", LibraryBig],
  ["builder", "Конструктор", SlidersHorizontal],
  ["criteria", "Критерии", CheckSquare],
  ["resources", "Ресурсы", ExternalLink],
] as const;
export function Teacher({
  update,
}: {
  update: React.Dispatch<React.SetStateAction<Progress>>;
}) {
  const [tab, setTab] = useState<string>("lesson"),
    [bankV, setBankV] = useState(0),
    [bankLevel, setBankLevel] = useState(0),
    [bankTopic, setBankTopic] = useState(-1),
    [variant, setVariant] = useState(1),
    [level, setLevel] = useState(0),
    [topics, setTopics] = useState<number[]>([]),
    [count, setCount] = useState(4),
    [work, setWork] = useState<ReturnType<typeof selectWork>>(),
    [message, setMessage] = useState(""),
    [answers, setAnswers] = useState(false);
  const bank = variants
    .flatMap((v) => tasksFor(v).map((t) => ({ ...t, variant: v })))
    .filter(
      (t) =>
        (!bankV || t.variant.id === bankV) &&
        (!bankLevel || t.level === bankLevel) &&
        (bankTopic < 0 || t.prerequisites.includes(bankTopic)),
    );
  function save(withAnswers: boolean) {
    if (!work) return;
    const url = URL.createObjectURL(
      new Blob([worksheetHtml(work.variant, work.tasks, withAnswers)], {
        type: "text/html;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = withAnswers
      ? "sql-lab-answers.html"
      : "sql-lab-worksheet.html";
    a.click();
    URL.revokeObjectURL(url);
  }
  function print() {
    const details = [
      ...document.querySelectorAll<HTMLDetailsElement>(
        ".teacher-content details",
      ),
    ];
    const open = details.map((d) => d.open);
    details.forEach((d) => (d.open = true));
    window.addEventListener(
      "afterprint",
      () => details.forEach((d, i) => (d.open = open[i])),
      { once: true },
    );
    window.print();
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ОТКРЫТАЯ МЕТОДИЧЕСКАЯ МАСТЕРСКАЯ</div>
          <h1>Преподавателю</h1>
          <p>
            Планы, проверенный банк и конструктор практических работ. Раздел
            открыт всем посетителям.
          </p>
        </div>
        <button className="button secondary" onClick={print}>
          <Printer size={18} />
          Версия для печати
        </button>
      </div>
      <div
        className="teacher-tabs"
        role="tablist"
        aria-label="Методические материалы"
      >
        {tabs.map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
      </div>
      <div className="teacher-content">
        {tab === "lesson" ? (
          <TeacherLesson />
        ) : tab === "plan" ? (
          <section className="panel padded">
            <h2>Тематический план курса</h2>
            <p>
              Последовательность соответствует четырём учебным модулям. Темп и
              распределение учебных часов преподаватель адаптирует к группе.
              Коды компетенций ФГОС без подтверждённых документов не
              назначаются.
            </p>
            <div className="table-wrap course-plan">
              <table>
                <thead>
                  <tr>
                    <th>Тема</th>
                    <th>Планируемый результат</th>
                    <th>Практическое закрепление</th>
                  </tr>
                </thead>
                <tbody>
                  {lessons.map((l, i) => (
                    <tr key={l.title}>
                      <td>
                        <a href={"#theory?topic=" + i}>
                          {i + 1}. {l.title}
                        </a>
                      </td>
                      <td>{l.goal}</td>
                      <td>{l.practicePrompt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : tab === "bank" ? (
          <section className="panel padded">
            <h2>Банк практических заданий</h2>
            <div className="bank-filters">
              <label>
                Предметная область
                <select
                  aria-label="Фильтр банка: область"
                  value={bankV}
                  onChange={(e) => setBankV(Number(e.target.value))}
                >
                  <option value={0}>Все варианты</option>
                  {variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Сложность
                <select
                  aria-label="Фильтр банка: сложность"
                  value={bankLevel}
                  onChange={(e) => setBankLevel(Number(e.target.value))}
                >
                  <option value={0}>Все уровни</option>
                  {[1, 2, 3].map((l) => (
                    <option key={l} value={l}>
                      {levelNames[l]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Учебная тема
                <select
                  aria-label="Фильтр банка: тема"
                  value={bankTopic}
                  onChange={(e) => setBankTopic(Number(e.target.value))}
                >
                  <option value={-1}>Все темы</option>
                  {lessons.map((l, i) => (
                    <option value={i} key={l.title}>
                      {l.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p>Найдено: {bank.length} заданий.</p>
            {bank.map((t) => (
              <details
                className="solution"
                key={t.id}
                onToggle={(e) => {
                  if (e.currentTarget.open)
                    update((p) => ({
                      ...p,
                      viewedSolutions: [
                        ...new Set([...p.viewedSolutions, t.id]),
                      ],
                    }));
                }}
              >
                <summary>
                  {t.variant.name} · {t.index + 1}. {t.title} ·{" "}
                  {levelNames[t.level]} · {t.maxScore} б.
                </summary>
                <p>{t.description}</p>
                <p>
                  <strong>Навык:</strong> {t.skill}
                </p>
                <a href={"#theory?topic=" + t.theory}>Теория по задаче</a>
                <h4>Эталон и объяснение</h4>
                <pre>{t.solution}</pre>
                <p>{t.explanation}</p>
                <h4>Четыре уровня подсказок</h4>
                <ol>
                  {t.hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ol>
              </details>
            ))}
            {!bank.length && (
              <p>Заданий с такими условиями нет. Измените фильтры.</p>
            )}
            <div className="callout">
              DDL/DML закрепляются в интерактивных темах{" "}
              <a href="#theory?topic=17">18</a> и{" "}
              <a href="#theory?topic=18">19</a> с проверкой конечного состояния.
              Банк 72 индивидуальных заданий посвящён выборкам.
            </div>
          </section>
        ) : tab === "builder" ? (
          <section className="panel padded worksheet-builder">
            <h2>Конструктор практической работы</h2>
            <p>
              Отбор из существующего банка, без генерации непроверенных заданий
              и внешних API. При одинаковых параметрах набор воспроизводим;
              порядок соответствует нарастанию учебных навыков.
            </p>
            <div className="bank-filters no-print">
              <label>
                Область
                <select
                  aria-label="Область работы"
                  value={variant}
                  onChange={(e) => setVariant(Number(e.target.value))}
                >
                  {variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Сложность
                <select
                  aria-label="Сложность работы"
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value))}
                >
                  <option value={0}>Смешанные уровни</option>
                  {[1, 2, 3].map((l) => (
                    <option key={l} value={l}>
                      {levelNames[l]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Количество
                <input
                  aria-label="Количество заданий"
                  type="number"
                  min={1}
                  max={12}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                />
              </label>
            </div>
            <details className="no-print">
              <summary>Выбрать темы ({topics.length || "все"})</summary>
              <div className="topic-checklist">
                {lessons.map((l, i) => (
                  <label key={l.title}>
                    <input
                      type="checkbox"
                      checked={topics.includes(i)}
                      onChange={() =>
                        setTopics((t) =>
                          t.includes(i) ? t.filter((n) => n !== i) : [...t, i],
                        )
                      }
                    />
                    {l.title}
                  </label>
                ))}
              </div>
            </details>
            <button
              className="button primary no-print"
              onClick={() => {
                try {
                  setWork(selectWork(variant, level, topics, count));
                  setAnswers(false);
                  setMessage("Работа сформирована из проверенного банка.");
                } catch (e) {
                  setWork(undefined);
                  setMessage(String(e));
                }
              }}
            >
              Сформировать работу
            </button>
            {message && <p role="status">{message}</p>}
            {work && (
              <div className="generated-work">
                <div className="toolbar no-print">
                  <button
                    className="button secondary"
                    onClick={() => save(false)}
                  >
                    <Download size={18} />
                    Скачать работу (HTML)
                  </button>
                  <button
                    className="button secondary"
                    onClick={() => save(true)}
                  >
                    <Download size={18} />
                    Скачать ответы (HTML)
                  </button>
                  <button
                    className="text-button"
                    aria-pressed={answers}
                    onClick={() => {
                      if (!answers)
                        update((p) => ({
                          ...p,
                          viewedSolutions: [
                            ...new Set([
                              ...p.viewedSolutions,
                              ...work.tasks.map((t) => t.id),
                            ]),
                          ],
                        }));
                      setAnswers((a) => !a);
                    }}
                  >
                    {answers
                      ? "Показать работу студента"
                      : "Показать отдельные ответы"}
                  </button>
                </div>
                <h3>
                  {answers ? "Комплект ответов" : "Практическая работа"}:{" "}
                  {work.variant.name}
                </h3>
                <p>
                  {work.tasks.length} задания · Максимум {work.maxScore} баллов
                </p>
                {work.tasks.map((t, i) => (
                  <section key={t.id}>
                    <h4>
                      {i + 1}. {t.title} · {t.maxScore} б.
                    </h4>
                    <p>{t.description}</p>
                    {answers && (
                      <>
                        <pre>{t.solution}</pre>
                        <p>{t.explanation}</p>
                      </>
                    )}
                  </section>
                ))}
                <p>
                  Оценивание: точный результат по каждому условию. Шкала для
                  сокращённой работы определяется преподавателем до начала
                  занятия.
                </p>
              </div>
            )}
          </section>
        ) : tab === "criteria" ? (
          <section className="panel article">
            <h2>Оценивание и преподавание</h2>
            {teacherNotes.slice(6, 11).map(([title, text]) => (
              <section key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </section>
            ))}
            <p>
              Просмотр эталона и использование подсказок учитываются отдельно от
              факта верного результата. Отметка «выполнено до просмотра эталона»
              фиксирует последовательность действий в этом браузере и не
              доказывает авторство решения.
            </p>
            <a href="#variants">Каталог индивидуальных вариантов и схем</a>
          </section>
        ) : (
          <section className="panel article">
            <h2>Проверенные источники и материалы</h2>
            {Object.values(sources).map((url) => (
              <p key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  {url}
                </a>
              </p>
            ))}
            {teacherNotes.slice(11).map(([title, text]) => (
              <section key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </section>
            ))}
            <h3>Самостоятельная работа и печать</h3>
            <p>
              Теория содержит закрепление и вопросы каждой темы. Конструктор
              скачивает самостоятельные HTML-файлы работы и ответов: откройте
              файл в браузере и выберите печать или сохранение в PDF. Кнопка
              «Версия для печати» печатает текущую вкладку, предварительно
              раскрывая методические подробности.
            </p>
            <p>
              Эффективность платформы не подтверждена педагогическим
              экспериментом. Перед использованием преподаватель проверяет
              формулировки и соответствие своей программе.
            </p>
          </section>
        )}
      </div>
    </>
  );
}

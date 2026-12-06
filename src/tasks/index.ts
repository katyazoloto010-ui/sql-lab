import { explanations } from "./explanations";
import type { Variant, Task } from "../types";
export function tasksFor(v: Variant): Task[] {
  const [a, b, c, d] = v.tables;
  const specs: [string, string, string, boolean?][] = [
    [
      "Все записи",
      `Выведите все столбцы таблицы ${b}. Порядок строк произвольный.`,
      `SELECT * FROM ${b};`,
    ],
    [
      "Проекция",
      `Выведите только name и value из ${b}, в этом порядке.`,
      `SELECT name, value FROM ${b};`,
    ],
    [
      "Фильтр",
      `Выведите все столбцы ${b}, где value больше 700.`,
      `SELECT * FROM ${b} WHERE value > 700;`,
    ],
    [
      "Сортировка",
      `Выведите name и value из ${b}: сначала по убыванию value, при равенстве — по возрастанию id.`,
      `SELECT name, value FROM ${b} ORDER BY value DESC, id ASC;`,
      true,
    ],
    [
      "Два условия",
      `Выведите все столбцы ${b}, где group_id равен 1 и value не меньше 500.`,
      `SELECT * FROM ${b} WHERE group_id = 1 AND value >= 500;`,
    ],
    [
      "Уникальные города",
      `Выведите различные city из ${c}, исключая NULL.`,
      `SELECT DISTINCT city FROM ${c} WHERE city IS NOT NULL;`,
    ],
    [
      "Статистика",
      `Выведите количество записей и среднее value таблицы ${b}, в этом порядке.`,
      `SELECT COUNT(*), AVG(value) FROM ${b};`,
    ],
    [
      "Группировка",
      `Для каждой group_id в ${b} выведите group_id и число записей.`,
      `SELECT group_id, COUNT(*) FROM ${b} GROUP BY group_id;`,
    ],
    [
      "Связанные записи",
      `Выведите название объекта и название его группы (два столбца) из ${b} и ${a}.`,
      `SELECT b.name, a.name FROM ${b} b INNER JOIN ${a} a ON a.id=b.group_id;`,
    ],
    [
      "Отбор групп",
      `Выведите group_id и сумму value из ${b} только для групп с суммой больше 1000.`,
      `SELECT group_id, SUM(value) FROM ${b} GROUP BY group_id HAVING SUM(value)>1000;`,
    ],
    [
      "Нулевые связи",
      `Для каждой записи ${a} выведите её id и количество связанных записей ${b}, включая нулевое количество.`,
      `SELECT a.id, COUNT(b.id) FROM ${a} a LEFT JOIN ${b} b ON a.id=b.group_id GROUP BY a.id;`,
    ],
    [
      "Сводный отчёт",
      `Для каждого участника из ${c}, у которого есть события в ${d}, выведите его id и общую сумму quantity * value связанных объектов ${b}. Сортируйте по сумме по убыванию, при равенстве — по id по возрастанию.`,
      `SELECT c.id, SUM(d.quantity*b.value) AS total FROM ${c} c JOIN ${d} d ON d.person_id=c.id JOIN ${b} b ON b.id=d.item_id GROUP BY c.id ORDER BY total DESC, c.id ASC;`,
      true,
    ],
  ];
  return specs.map(([title, description, solution, ordered], index) => ({
    id: `${v.id}-${index + 1}`,
    index,
    title,
    description,
    solution,
    ordered: !!ordered,
    level: index < 4 ? 1 : index < 9 ? 2 : 3,
    hints: [
      index < 4
        ? "Определите нужные столбцы и исходную таблицу."
        : "Сначала определите строки, затем способ их объединения или группировки.",
      `Используйте ${solution.includes("JOIN") ? "JOIN с условием связи по внешнему ключу" : solution.includes("GROUP BY") ? "GROUP BY; агрегат вычисляется внутри каждой группы" : solution.includes("DISTINCT") ? "DISTINCT и IS NOT NULL" : solution.includes("AVG") ? "COUNT(*) и AVG(value)" : solution.includes("ORDER BY") ? "ORDER BY; второй ключ устраняет неоднозначность" : solution.includes("WHERE") ? "WHERE для отбора строк" : "SELECT и FROM"}.`,
      solution,
    ],
    explanation: explanations(v.tables)[index],
  }));
}
export const levelNames = ["", "Базовый", "Средний", "Повышенный"];

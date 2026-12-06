import type { Database, SqlJsStatic } from "sql.js";
import { variants, seed } from "../databases";
import { tasksFor } from "../tasks";
import { equalResults } from "../utils/compare";
import type { Result } from "../types";
/** Step statements so a large result is never fully allocated. */
export function execute(db: Database, sql: string, limit = 500): Result[] {
  const results: Result[] = [];
  let statements = 0,
    rows = 0;
  for (const stmt of db.iterateStatements(sql)) {
    try {
      if (++statements > 50)
        throw new Error("В одном запуске допускается до 50 SQL-инструкций.");
      const columns = stmt.getColumnNames(),
        values: Result["values"] = [];
      let truncated = false;
      while (stmt.step()) {
        if (rows >= limit) {
          truncated = true;
          break;
        }
        values.push(stmt.get() as Result["values"][number]);
        rows++;
      }
      if (columns.length) {
        if (results.length >= 10)
          throw new Error(
            "В одном запуске допускается до 10 таблиц результата.",
          );
        results.push({ columns, values, truncated });
      }
    } finally {
      stmt.free();
    }
  }
  return results;
}
export function check(
  SQL: SqlJsStatic,
  variantId: number,
  taskIndex: number,
  query: string,
) {
  const v = variants[variantId - 1],
    task = tasksFor(v)[taskIndex];
  if (!query.trim() || !query.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, "").trim())
    return {
      status: "incomplete",
      message: "Неполное решение: введите SQL-запрос.",
    };
  let display: Result[] = [];
  for (const extra of [false, true]) {
    const student = new SQL.Database(),
      reference = new SQL.Database();
    try {
      student.run(seed(v, extra));
      reference.run(seed(v, extra));
      const actual = execute(student, query, 2000),
        expected = execute(reference, task.solution, 2000);
      if (!extra) display = actual;
      if (
        actual.length !== 1 ||
        actual[0].truncated ||
        !equalResults(actual[0], expected[0], task.ordered)
      )
        return {
          status: "wrong",
          message:
            "Запрос выполнен, но результат не соответствует условию. " +
            diagnose(actual, expected, task.ordered),
          results: display,
        };
      const snapshot = (db: Database) => [
        db.exec(
          "SELECT type,name,tbl_name,sql FROM sqlite_master ORDER BY type,name",
        ),
        ...v.tables.map((t) => db.exec(`SELECT * FROM ${t} ORDER BY id`)),
      ];
      if (
        JSON.stringify(snapshot(student)) !==
        JSON.stringify(snapshot(reference))
      )
        return {
          status: "wrong",
          message: "В заданиях на выборку нельзя изменять исходную базу.",
          results: display,
        };
    } finally {
      student.close();
      reference.close();
    }
  }
  return {
    status: "correct",
    message:
      "Задание выполнено верно. Решение проверено на двух наборах данных.",
    results: display,
  };
}

/** Theory exercises run in fresh databases, including DML/DDL state checks. */
export function checkExercise(
  SQL: SqlJsStatic,
  variantId: number,
  query: string,
  solution: string,
  structural = false,
) {
  const a = new SQL.Database(),
    b = new SQL.Database();
  try {
    a.run(seed(variants[variantId - 1]));
    b.run(seed(variants[variantId - 1]));
    const actual = execute(a, query, 2000),
      expected = execute(b, solution, 2000);
    const lastA = actual.at(-1),
      lastB = expected.at(-1);
    const tables = (db: Database) =>
      db
        .exec(
          "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
        )[0]
        ?.values.map((r) => String(r[0])) || [];
    const snapshot = (db: Database) =>
      tables(db).map((t) => [
        t,
        db.exec(`PRAGMA table_info("${t}")`),
        db.exec(`PRAGMA foreign_key_list("${t}")`),
        db.exec(`SELECT * FROM "${t}" ORDER BY 1`),
      ]);
    const correct =
      actual.length === expected.length &&
      !actual.some((r) => r.truncated) &&
      equalResults(lastA, lastB, /ORDER BY/i.test(solution)) &&
      (!structural ||
        JSON.stringify(snapshot(a)) === JSON.stringify(snapshot(b)));
    return {
      status: correct ? "correct" : "wrong",
      message: correct
        ? "Закрепление выполнено верно."
        : "Результат или конечное состояние базы отличается от условия. Проверьте столбцы, ограничения и изменённые строки.",
      results: actual,
    };
  } finally {
    a.close();
    b.close();
  }
}

function diagnose(actual: Result[], expected: Result[], ordered: boolean) {
  if (actual.length !== 1)
    return (
      "Требуется одна таблица результата; получено: " + actual.length + "."
    );
  const a = actual[0],
    b = expected[0];
  if (a.truncated) return "Превышен объём выдачи проверки. Уточните фильтр.";
  if (a.columns.length !== b.columns.length)
    return (
      "Число столбцов: " +
      a.columns.length +
      ", требуется " +
      b.columns.length +
      ". Проверьте список SELECT."
    );
  if (a.values.length !== b.values.length)
    return (
      "Число строк: " +
      a.values.length +
      ", требуется " +
      b.values.length +
      ". Проверьте WHERE, JOIN и кратность строк."
    );
  if (ordered && equalResults(a, b, false))
    return "Значения и кратность совпали; нарушен порядок строк. Проверьте ORDER BY и второй ключ.";
  return "Число строк и столбцов совпало, но значения или их кратность отличаются. Проверьте NULL, агрегаты и условия.";
}

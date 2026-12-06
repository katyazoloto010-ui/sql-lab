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
            "Запрос выполнен, но результат не соответствует условию. Проверьте столбцы, строки и сортировку.",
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

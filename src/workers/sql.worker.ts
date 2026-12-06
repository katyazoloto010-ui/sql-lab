import initSqlJs from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { execute, check, checkExercise } from "../services/engine";
import { seed, variants } from "../databases";
import type { Database } from "sql.js";
const ready = initSqlJs({ locateFile: () => wasmUrl });
let db: Database | undefined;
let current = 0;
let currentContext = "";
self.onmessage = async (e) => {
  const {
    id,
    action,
    variant = 1,
    query,
    index,
    bytes,
    solution,
    structural,
    context = "sandbox",
  } = e.data;
  try {
    const SQL = await ready;
    if (
      !db ||
      current !== variant ||
      currentContext !== context ||
      action === "reset" ||
      (["practice", "theory"].includes(context) && action === "run")
    ) {
      db?.close();
      db = new SQL.Database();
      db.run(seed(variants[variant - 1]));
      current = variant;
      currentContext = context;
    }
    if (action === "import") {
      const imported = new SQL.Database(new Uint8Array(bytes));
      try {
        imported.exec("PRAGMA integrity_check");
        imported.run("PRAGMA foreign_keys=ON");
      } catch (error) {
        imported.close();
        throw error;
      }
      db.close();
      db = imported;
    }
    if (action === "lessonCheck") {
      self.postMessage({
        id,
        ...checkExercise(SQL, variant, query, solution, structural),
      });
      return;
    }
    if (action === "check") {
      self.postMessage({ id, ...check(SQL, variant, index, query) });
      return;
    }
    const results = action === "run" ? execute(db, query) : [];
    const tables = db.exec(
      "SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    );
    self.postMessage({
      id,
      results,
      tables: tables[0] || { columns: ["name", "sql"], values: [] },
    });
  } catch (err) {
    const message = String(err);
    const help = message.includes("no such table")
      ? "Таблица не найдена. Проверьте выбранную базу и имя таблицы."
      : message.includes("no such column")
        ? "Столбец не найден. Проверьте структуру и псевдонимы."
        : message.includes("constraint")
          ? "Нарушено ограничение целостности: проверьте ключи и допустимые значения."
          : "Проверьте синтаксис: запятые, кавычки, имена таблиц и порядок операторов.";
    self.postMessage({ id, status: "error", message: `${message}\n${help}` });
  }
};

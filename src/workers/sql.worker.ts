import { explainSqlError } from "../services/errors";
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
  const started = performance.now();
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
        elapsedMs: performance.now() - started,
      });
      return;
    }
    if (action === "check") {
      self.postMessage({
        id,
        ...check(SQL, variant, index, query),
        elapsedMs: performance.now() - started,
      });
      return;
    }
    const results = action === "run" ? execute(db, query) : [];
    const tables = db.exec(
      "SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    );
    const structure = (tables[0]?.values || []).map(([name, sql]) => {
      const safe = String(name).replaceAll('"', '""');
      const fields = db!.exec(`PRAGMA table_info("${safe}")`)[0]?.values || [];
      const fks =
        db!.exec(`PRAGMA foreign_key_list("${safe}")`)[0]?.values || [];
      return {
        name: String(name),
        sql: String(sql),
        fields: fields.map((r) => ({
          name: String(r[1]),
          type: String(r[2]),
          pk: !!r[5],
          fk: fks.find((k) => k[3] === r[1])?.[2],
        })),
      };
    });
    self.postMessage({
      id,
      structure,
      elapsedMs: performance.now() - started,
      results,
      tables: tables[0] || { columns: ["name", "sql"], values: [] },
    });
  } catch (err) {
    const { technical, explanation } = explainSqlError(err);
    self.postMessage({
      id,
      status: "error",
      technical,
      message: explanation + "\nSQLite: " + technical,
      elapsedMs: performance.now() - started,
    });
  }
};

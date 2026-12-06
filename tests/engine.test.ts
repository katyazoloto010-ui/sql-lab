import { beforeAll, describe, it, expect } from "vitest";
import initSqlJs from "sql.js";
import type { SqlJsStatic } from "sql.js";
import { variants, seed, columns } from "../src/databases";
import { tasksFor } from "../src/tasks";
import { check, execute } from "../src/services/engine";
import { equalResults, csv } from "../src/utils/compare";
let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await initSqlJs();
});
describe("Шесть вариантов и 72 эталона", () => {
  for (const v of variants) {
    it(`${v.name}: схема, внешние ключи, данные и уровни`, () => {
      const db = new SQL.Database();
      try {
        db.run(seed(v));
        expect(db.exec("PRAGMA foreign_keys")[0].values[0][0]).toBe(1);
        expect(db.exec("PRAGMA foreign_key_check")).toEqual([]);
        expect(
          db.exec("SELECT name FROM sqlite_master WHERE type='table'")[0]
            .values,
        ).toHaveLength(4);
        expect(() =>
          db.run(`INSERT INTO ${v.tables[1]} VALUES(99,'Ошибка',999,10)`),
        ).toThrow();
        expect(tasksFor(v).map((t) => t.level)).toEqual([
          1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3,
        ]);
        for (const t of v.tables)
          expect(
            db.exec(`SELECT COUNT(*) FROM ${t}`)[0].values[0][0],
          ).toBeGreaterThan(0);
      } finally {
        db.close();
      }
    });
    for (const t of tasksFor(v))
      it(`${v.id}-${t.index + 1}: ${t.title}`, () =>
        expect(check(SQL, v.id, t.index, t.solution).status).toBe("correct"));
  }
});
for (const v of variants)
  it(`${v.name}: альтернативные выборки, DISTINCT, JOIN и нулевые связи`, () => {
    const [a, b, c] = v.tables,
      m = columns(v);
    for (const [i, sql] of [
      [0, `SELECT b.* FROM ${b} b`],
      [2, `SELECT * FROM ${b} WHERE NOT(${m.value} <= 700)`],
      [
        5,
        `SELECT city FROM ${c} WHERE city IS NOT NULL GROUP BY city ORDER BY city LIMIT 3`,
      ],
      [8, `SELECT b.name,a.name FROM ${a} a,${b} b WHERE a.id=b.${m.parent}`],
      [
        10,
        `SELECT a.id,(SELECT COUNT(*) FROM ${b} b WHERE b.${m.parent}=a.id) FROM ${a} a`,
      ],
    ] as const)
      expect(check(SQL, v.id, i, sql).status).toBe("correct");
  });
it("Принимает альтернативный способ и другие псевдонимы", () => {
  expect(
    check(
      SQL,
      1,
      2,
      "SELECT id,name,author_id,price FROM books WHERE NOT(price <= 700)",
    ).status,
  ).toBe("correct");
  expect(
    check(
      SQL,
      1,
      8,
      "SELECT b.name AS x,a.name AS y FROM authors a, books b WHERE b.author_id=a.id",
    ).status,
  ).toBe("correct");
});
it("Отклоняет неверные данные, порядок, изменение базы и пустое решение", () => {
  expect(check(SQL, 1, 0, "SELECT * FROM books WHERE id=1").status).toBe(
    "wrong",
  );
  expect(
    check(SQL, 1, 3, "SELECT name,price FROM books ORDER BY price ASC,id")
      .status,
  ).toBe("wrong");
  expect(
    check(SQL, 1, 0, "UPDATE books SET price=1; SELECT * FROM books").status,
  ).toBe("wrong");
  expect(check(SQL, 1, 0, "").status).toBe("incomplete");
  expect(() => check(SQL, 1, 0, "SELEC * FROM books")).toThrow();
});
it("Дополнительный набор обнаруживает запрос с жёстко заданными id", () =>
  expect(
    check(SQL, 1, 2, "SELECT * FROM books WHERE id IN (2,4,6)").status,
  ).toBe("wrong"));
it("Сравнивает мультимножества, NULL, числа и пустые результаты", () => {
  const r = (values: any[][]) => ({ columns: ["x"], values });
  expect(equalResults(r([[1], [1], [null]]), r([[null], [1], [1]]))).toBe(true);
  expect(equalResults(r([[1], [1]]), r([[1], [2]]))).toBe(false);
  expect(equalResults(r([[1]]), r([["1"]]))).toBe(false);
  expect(equalResults(r([[null]]), r([[0]]))).toBe(false);
  expect(equalResults(r([[0.1 + 0.2]]), r([[0.3]]))).toBe(true);
  expect(equalResults(r([]), r([]))).toBe(true);
  const db = new SQL.Database();
  db.run(seed(variants[0]));
  expect(execute(db, "SELECT * FROM books WHERE id=-1")[0].values).toEqual([]);
  db.close();
});
it("Изолирует песочницу и проверки", () => {
  const a = new SQL.Database(),
    b = new SQL.Database();
  a.run(seed(variants[0]));
  b.run(seed(variants[0]));
  a.run("UPDATE books SET price=0");
  expect(b.exec("SELECT SUM(price) FROM books")[0].values[0][0]).toBe(5000);
  expect(check(SQL, 1, 0, tasksFor(variants[0])[0].solution).status).toBe(
    "correct",
  );
  a.close();
  b.close();
});
it("CSV экранирует разделители, кавычки, переводы строк и формулы", () => {
  const s = csv({
    columns: ["тест"],
    values: [["=1+1"], ['a,"b"\nc'], [null], ["  @SUM(1)"]],
  });
  expect(s).toContain('"\'=1+1"');
  expect(s).toContain('"a,""b""\nc"');
  expect(s).toContain('"\'  @SUM(1)"');
});

import { beforeAll, it, expect } from "vitest";
import initSqlJs from "sql.js";
import type { SqlJsStatic } from "sql.js";
import { lessons } from "../src/curriculum";
import { variants, seed } from "../src/databases";
import { execute, checkExercise } from "../src/services/engine";
let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await initSqlJs();
});
for (const [i, l] of lessons.entries()) {
  it(`Тема ${i + 1}: исполняемый пример`, () => {
    const db = new SQL.Database();
    try {
      db.run(seed(variants[0]));
      expect(() => execute(db, l.example)).not.toThrow();
    } finally {
      db.close();
    }
  });
  it(`Тема ${i + 1}: закрепление и полноценная структура`, () => {
    expect(
      checkExercise(
        SQL,
        1,
        l.practiceSolution,
        l.practiceSolution,
        i === 17 || i === 18,
      ).status,
    ).toBe("correct");
    expect(l.quiz).toHaveLength(3);
    expect(l.terms.length).toBeGreaterThanOrEqual(3);
    expect(l.deep.length).toBeGreaterThan(200);
    expect(l.goal).toBeTruthy();
    expect(l.why).toBeTruthy();
    expect(l.source.every((s) => s.startsWith("https://www.sqlite.org/"))).toBe(
      true,
    );
  });
}
it("DDL/DML требуют нужного состояния, а не только похожего результата", () => {
  expect(
    checkExercise(
      SQL,
      1,
      "SELECT * FROM readers WHERE id=90",
      lessons[17].practiceSolution,
      true,
    ).status,
  ).toBe("wrong");
  expect(
    checkExercise(
      SQL,
      1,
      "CREATE TABLE exercise(id INTEGER,name TEXT); PRAGMA table_info(exercise)",
      lessons[18].practiceSolution,
      true,
    ).status,
  ).toBe("wrong");
});

import { it, expect } from "vitest";
import initSqlJs from "sql.js";
import { check } from "../src/services/engine";
import { explainSqlError } from "../src/services/errors";
it("Диагностика различает столбцы, строки и обязательный порядок", async () => {
  const SQL = await initSqlJs();
  expect(check(SQL, 1, 1, "SELECT * FROM books").message).toContain(
    "Число столбцов",
  );
  expect(check(SQL, 1, 0, "SELECT * FROM books WHERE id=1").message).toContain(
    "Число строк",
  );
  expect(
    check(SQL, 1, 3, "SELECT name,price FROM books ORDER BY price ASC,id")
      .message,
  ).toContain("порядок");
});
it("Русские пояснения не теряют исходную техническую ошибку", () => {
  for (const text of [
    "no such table: missing",
    "no such column: bad",
    "UNIQUE constraint failed: books.id",
    "FOREIGN KEY constraint failed",
    "ambiguous column name: id",
  ]) {
    const r = explainSqlError(text);
    expect(r.technical).toBe(text);
    expect(r.explanation.length).toBeGreaterThan(30);
  }
});

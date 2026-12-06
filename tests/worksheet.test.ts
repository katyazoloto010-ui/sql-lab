import { it, expect } from "vitest";
import { selectWork, worksheetHtml } from "../src/services/worksheet";
it("Конструктор отбирает реальный банк по области, темам, сложности и количеству", () => {
  const work = selectWork(2, 2, [13, 14, 16], 3);
  expect(work.tasks).toHaveLength(3);
  expect(work.tasks.every((t) => t.level === 2 && t.id.startsWith("2-"))).toBe(
    true,
  );
  expect(work.maxScore).toBe(6);
  expect(() => selectWork(1, 3, [], 4)).toThrow("доступно 3");
});
it("Комплект студента и ответы разделены, HTML экранирован", () => {
  const w = selectWork(1, 0, [], 2);
  const student = worksheetHtml(w.variant, w.tasks),
    answers = worksheetHtml(w.variant, w.tasks, true);
  expect(student).not.toContain("SELECT * FROM books;");
  expect(answers).toContain("SELECT * FROM books;");
  expect(
    worksheetHtml(w.variant, [
      { ...w.tasks[0], description: "<script>bad</script>" },
    ]),
  ).toContain("&lt;script&gt;");
});

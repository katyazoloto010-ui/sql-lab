import { it, expect } from "vitest";
import { variants, columns, schemaFor } from "../src/databases";
import { tasksFor, skillMatrix } from "../src/tasks";
it("Шесть схем предметны, а 72 задания используют одну матрицу навыков", () => {
  expect(variants.flatMap(tasksFor)).toHaveLength(72);
  for (const v of variants) {
    const m = columns(v),
      tasks = tasksFor(v);
    expect(
      schemaFor(v)[1].fields.some((f) => f.name === m.parent && f.key === "FK"),
    ).toBe(true);
    expect(tasks.reduce((s, t) => s + t.maxScore, 0)).toBe(23);
    for (const t of tasks) {
      expect(t.skill).toBe(skillMatrix[t.index].skill);
      expect(t.hints).toHaveLength(4);
      expect(t.hints[3]).toBe(t.solution);
      expect(t.solution).not.toMatch(/\b(group_id|item_id|person_id|value)\b/);
      expect(t.requirements.length).toBeGreaterThan(1);
    }
    expect(tasks[4].solution).toContain(" OR ");
    expect(tasks[5].solution).toContain("LIMIT 3");
  }
});

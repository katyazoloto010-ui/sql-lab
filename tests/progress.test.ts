import { describe, it, expect } from "vitest";
import {
  initial,
  normalizeProgress,
  progressFile,
  parseProgressFile,
} from "../src/services/progress";
describe("Совместимость и перенос прогресса", () => {
  it("Мигрирует старый формат без потери выполненных работ и черновиков", () => {
    const p = normalizeProgress({
      topics: [0, 1],
      solved: ["2-1"],
      variant: 2,
      drafts: { "2-1": "SELECT * FROM products" },
      attempts: { "2-1": 3 },
      dark: true,
    });
    expect(p.version).toBe(2);
    expect(p.primaryVariant).toBe(2);
    expect(p.solved).toEqual(["2-1"]);
    expect(p.legacySolved).toEqual(["2-1"]);
    expect(p.drafts["2-1"]).toContain("products");
    expect(p.attempts["2-1"]).toBe(3);
  });
  it("Экспорт и импорт сохраняют независимые метрики", () => {
    const p = {
      ...initial,
      hints: { "1-1": 2 },
      viewedSolutions: ["1-1"],
      independentSolved: ["2-2"],
      primaryVariant: 3,
      quizzes: {
        "0": {
          answers: [0, 1, 2],
          score: 2,
          total: 3,
          at: "2026-12-06T09:00:00Z",
        },
      },
    };
    expect(parseProgressFile(progressFile(p))).toEqual(p);
  });
  it("Отклоняет неверную версию и повреждённую структуру", () => {
    expect(() => parseProgressFile("{}")).toThrow("версия");
    const f = JSON.parse(progressFile(initial));
    f.progress.solved = ["8-90"];
    expect(() => parseProgressFile(JSON.stringify(f))).toThrow("Структура");
    expect(
      normalizeProgress({ topics: [-1, 0, 20], solved: ["bad"], variant: 1.5 })
        .topics,
    ).toEqual([0]);
  });
});

import { test, expect } from "@playwright/test";
import initSqlJs from "sql.js";
test("Кнопки редактора, подсказки, таблицы и выбор варианта", async ({
  page,
}) => {
  await page.goto("#practice");
  await expect(
    page.getByRole("button", { name: "Выполнить", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Следующая подсказка" }).click();
  await expect(
    page.getByText("1. Определите нужные столбцы и исходную таблицу."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Следующая подсказка" }).click();
  await page.getByRole("button", { name: "Следующая подсказка" }).click();
  await page.getByRole("button", { name: "Открыть решение" }).click();
  await expect(page.locator(".assignment pre").first()).toContainText(
    "SELECT * FROM books",
  );
  await page.getByRole("button", { name: "Следующее задание" }).click();
  await expect(
    page.getByRole("heading", { name: "Проекция", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Задание 3", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Фильтр", exact: true }),
  ).toBeVisible();
  await page.locator(".cm-content").fill("SELECT 1");
  await page.getByTitle("Очистить редактор").click();
  await expect(page.locator(".cm-content")).toHaveText("");
  await page.getByTitle("Восстановить исходное состояние").click();
  await expect(page.locator(".cm-content")).toContainText("Напишите ваш SQL");
  await page.getByRole("button", { name: "books", exact: true }).click();
  await expect(
    page.getByRole("cell", { name: "Тихий берег", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Структура", exact: true }).click();
  await expect(page.locator(".schema-code")).toContainText("CREATE TABLE");
  await page.getByLabel("Учебная база").selectOption("2");
  await expect(
    page.getByRole("heading", { name: "Все записи", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "products", exact: true }),
  ).toBeVisible();
  await page.locator(".cm-content").fill("SELECT * FROM products");
  await page.locator(".cm-content").press("Control+Enter");
  await expect(
    page.getByRole("cell", { name: "Клавиатура", exact: true }),
  ).toBeVisible();
});
test("Импорт SQLite и скачивание CSV", async ({ page }) => {
  const SQL = await initSqlJs(),
    db = new SQL.Database();
  db.run(
    "CREATE TABLE custom(id INTEGER, note TEXT);INSERT INTO custom VALUES(1,'=1+1');",
  );
  const bytes = db.export();
  db.close();
  await page.goto("#sandbox");
  await expect(
    page.getByRole("button", { name: "Выполнить", exact: true }),
  ).toBeEnabled();
  await page.getByLabel("Загрузить SQLite", { exact: true }).setInputFiles({
    name: "учебная.sqlite",
    mimeType: "application/octet-stream",
    buffer: Buffer.from(bytes),
  });
  await expect(page.getByRole("status")).toContainText("База загружена");
  await page.locator(".cm-content").fill("SELECT * FROM custom");
  await page.getByRole("button", { name: "Выполнить", exact: true }).click();
  await expect(
    page.getByRole("cell", { name: "=1+1", exact: true }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSV", exact: true }).click();
  expect((await download).suggestedFilename()).toBe("sql-lab-result.csv");
});
test("Планшет, светлая и тёмная главная, печать", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("");
  await page.screenshot({
    path: "test-results/dashboard-light.png",
    fullPage: true,
  });
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width === 390)
      await page.screenshot({
        path: "test-results/dashboard-mobile-light.png",
        fullPage: true,
      });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole("button", { name: "Тёмная тема" }).click();
  await page.screenshot({
    path: "test-results/dashboard-dark.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 768, height: 1024 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Открыть SQL-песочницу", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "SQL-песочница", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Выполнить", exact: true }),
  ).toBeEnabled();
  await page.getByRole("link", { name: "Преподавателю", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Преподавателю", exact: true }),
  ).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sidebar")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Структура занятия" }),
  ).toBeVisible();
});

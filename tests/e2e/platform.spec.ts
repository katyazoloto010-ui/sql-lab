import { test, expect } from "@playwright/test";
test("Маршруты, теория, практика, localStorage и темы", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await page.goto("");
  await expect(
    page.getByRole("heading", { name: "Лаборатория данных" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Начать обучение" }).click();
  await page.getByRole("button", { name: "Отметить изученной" }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Тема изучена" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Практикум", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Практикум", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Выполнить", exact: true }),
  ).toBeEnabled();
  await page.locator(".cm-content").fill("SELECT * FROM books;");
  await page.getByRole("button", { name: "Выполнить", exact: true }).click();
  await expect(
    page.getByRole("cell", { name: "Тихий берег", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Проверить", exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "Задание выполнено верно",
  );
  await page.reload();
  await expect(page.locator(".cm-content")).toContainText(
    "SELECT * FROM books",
  );
  await page.getByRole("link", { name: "Мой прогресс", exact: true }).click();
  await expect(page.getByText("1 / 23 б.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Тёмная тема" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Светлая тема" }).click();
  for (const name of [
    "Индивидуальные варианты",
    "Преподавателю",
    "О платформе",
    "Главная",
  ]) {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.locator("h1")).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test("Песочница: изменения, пустой результат, ошибка, сброс и изоляция", async ({
  page,
}) => {
  await page.goto("#sandbox");
  const editor = page.locator(".cm-content");
  const run = page.getByRole("button", { name: "Выполнить", exact: true });
  await expect(run).toBeEnabled();
  await editor.fill(
    "CREATE TABLE notes(id INTEGER PRIMARY KEY, text TEXT); INSERT INTO notes VALUES(1,'тест'); SELECT * FROM notes;",
  );
  await run.click();
  await expect(
    page.getByRole("cell", { name: "тест", exact: true }),
  ).toBeVisible();
  await editor.fill("SELECT * FROM books WHERE id=-1");
  await run.click();
  await expect(
    page.getByText("Запрос выполнен: результат пуст, 0 строк."),
  ).toBeVisible();
  await editor.fill("SELEC * FROM books");
  await run.click();
  await expect(page.getByRole("status")).toContainText("Проверьте синтаксис");
  await page.getByRole("link", { name: "Практикум", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Практикум", exact: true }),
  ).toBeVisible();
  await expect(run).toBeEnabled();
  await editor.fill("SELECT * FROM books");
  await page.getByRole("button", { name: "Проверить", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("выполнено верно");
  await page.getByRole("link", { name: "SQL-песочница", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "SQL-песочница", exact: true }),
  ).toBeVisible();
  await expect(run).toBeEnabled();
  page.once("dialog", (d) => d.accept());
  await page.getByTitle("Восстановить исходное состояние").click();
  await expect(page.getByRole("status")).toContainText("восстановлена");
});
test("Мобильная навигация и отсутствие горизонтального переполнения", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("");
  await expect(
    page.getByRole("heading", { name: "Лаборатория данных" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Открыть меню" }).click();
  await page.getByRole("link", { name: "Практикум", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Практикум", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Выполнить", exact: true }),
  ).toBeEnabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
});
test("Лимит выдачи и остановка долгого запроса", async ({ page }) => {
  await page.goto("#sandbox");
  const run = page.getByRole("button", { name: "Выполнить", exact: true });
  await expect(run).toBeEnabled();
  await page
    .locator(".cm-content")
    .fill(
      "WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n WHERE x<700) SELECT x FROM n;",
    );
  await run.click();
  await expect(page.getByText(/Показаны первые 500/)).toBeVisible();
  await page
    .locator(".cm-content")
    .fill(
      "WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n) SELECT sum(x) FROM n;",
    );
  await run.click();
  await page.getByRole("button", { name: "Прервать", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("прерван");
  await run.click();
  await expect(page.getByRole("status")).toContainText("Превышено время", {
    timeout: 10000,
  });
});

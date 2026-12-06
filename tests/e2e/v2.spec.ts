import { test, expect } from "@playwright/test";
import { initial, progressFile } from "../../src/services/progress";
test("Карточки маршрута открывают начало соответствующего модуля", async ({
  page,
}) => {
  for (const [i, title] of [
    "Понятие базы данных",
    "Основы языка SQL",
    "Агрегатные функции",
    "Добавление, изменение и удаление данных",
  ].entries()) {
    await page.goto("#home");
    await page.locator(".module-card").nth(i).click();
    await expect(page.locator(".lesson-article h2")).toContainText(title);
  }
});
test("Преподавателю: фильтрация банка и отдельные комплекты конструктора", async ({
  page,
}) => {
  await page.goto("#teacher");
  await page.getByRole("tab", { name: "Банк заданий", exact: true }).click();
  await page.getByLabel("Фильтр банка: область").selectOption("4");
  await page.getByLabel("Фильтр банка: сложность").selectOption("3");
  await expect(
    page.getByText("Найдено: 3 заданий.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Конструктор", exact: true }).click();
  await page.getByLabel("Область работы").selectOption("4");
  await page.getByLabel("Сложность работы").selectOption("3");
  await page.getByLabel("Количество заданий").fill("4");
  await page.getByRole("button", { name: "Сформировать работу" }).click();
  await expect(page.getByRole("status")).toContainText("доступно 3");
  await page.getByLabel("Количество заданий").fill("3");
  await page.getByRole("button", { name: "Сформировать работу" }).click();
  await expect(page.locator(".generated-work")).toContainText(
    "Максимум 9 баллов",
  );
  await expect(page.locator(".generated-work pre")).toHaveCount(0);
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Скачать работу (HTML)", exact: true })
    .click();
  expect((await download).suggestedFilename()).toBe("sql-lab-worksheet.html");
  await page.getByRole("button", { name: "Показать отдельные ответы" }).click();
  await expect(page.locator(".generated-work pre")).toHaveCount(3);
  await expect(page.locator(".generated-work")).toContainText("nightly_rate");
});
test("Временная демонстрация увеличивает текст и переключает примеры без изменения настроек", async ({
  page,
}) => {
  await page.goto("#theory?topic=8");
  await expect(page.locator(".lesson-article h2")).toHaveText(
    "Оператор SELECT",
  );
  await page
    .getByRole("button", { name: "Режим демонстрации", exact: true })
    .click();
  await expect(page.locator(".demo-toolbar")).toBeVisible();
  await expect(page.locator(".sidebar")).toBeHidden();
  expect(
    await page
      .locator(".lesson-article p")
      .first()
      .evaluate((e) => getComputedStyle(e).fontSize),
  ).toBe("24px");
  await page.getByLabel("Быстрый переход к примеру").selectOption("9");
  await expect(page.locator(".lesson-article h2")).toContainText("WHERE");
  await page.keyboard.press("Escape");
  await expect(page.locator(".demo-toolbar")).toHaveCount(0);
  expect(
    await page
      .locator(".lesson-article p")
      .first()
      .evaluate((e) => getComputedStyle(e).fontSize),
  ).toBe("18px");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("sql-lab-v1")!).textSize,
    ),
  ).toBe("normal");
  await page.reload();
  await expect(page.locator(".app")).not.toHaveClass(/demo-mode/);
});
test("Прогресс: выбор основного варианта, экспорт и проверяемый импорт", async ({
  page,
}) => {
  await page.goto("#variants");
  const card = page.locator(".variant-card").nth(1);
  await card
    .getByRole("button", { name: "Выбрать основным", exact: true })
    .click();
  await page.getByRole("link", { name: "Мой прогресс", exact: true }).click();
  await expect(
    page.getByText("Основной вариант: Интернет-магазин.", { exact: false }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Экспортировать прогресс", exact: true })
    .click();
  expect((await download).suggestedFilename()).toBe("sql-lab-progress-v2.json");
  await page
    .getByLabel("Импортировать прогресс", { exact: true })
    .setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await expect(page.getByRole("status")).toContainText("версия");
  page.once("dialog", (d) => d.accept());
  await page
    .getByLabel("Импортировать прогресс", { exact: true })
    .setInputFiles({
      name: "progress.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        progressFile({
          ...initial,
          topics: [0, 1],
          solved: ["3-1"],
          primaryVariant: 3,
          variant: 3,
        }),
      ),
    });
  await expect(page.getByRole("status")).toContainText("импортирован");
  await expect(
    page.getByText("Основной вариант: Автосервис.", { exact: false }),
  ).toBeVisible();
  await page.reload();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("sql-lab-v1")!).topics,
    ),
  ).toEqual([0, 1]);
});
test("Теория: отдельные примеры, закрепление и вопросы без автоматической отметки изучения", async ({
  page,
}) => {
  await page.goto("#theory?topic=9");
  const example = page.locator(".interactive-example").first(),
    practice = page.locator(".interactive-example").last();
  await example
    .getByRole("button", { name: "Выполнить пример", exact: true })
    .click();
  await expect(
    example.getByRole("cell", { name: "Основы SQL", exact: true }),
  ).toBeVisible();
  await practice
    .locator(".cm-content")
    .fill("SELECT * FROM readers WHERE city IS NULL");
  await practice.getByRole("button", { name: "Проверить закрепление" }).click();
  await expect(practice.getByRole("status")).toContainText("выполнено верно");
  for (const [i, answer] of [1, 0, 2].entries())
    await page
      .locator("fieldset")
      .nth(i)
      .getByRole("radio")
      .nth(answer)
      .check();
  await page
    .getByRole("button", { name: "Проверить ответы", exact: true })
    .click();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("sql-lab-v1")!).topics,
    ),
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("sql-lab-v1")!).quizzes["9"].score,
    ),
  ).toBe(3);
  await page.getByRole("button", { name: "Отметить изученной" }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Тема изучена" }),
  ).toBeVisible();
});
test("SQL-среды: вкладки, история и изоляция от теории", async ({ page }) => {
  await page.goto("#sandbox");
  const run = page.getByRole("button", { name: "Выполнить", exact: true });
  await expect(run).toBeEnabled();
  await page
    .locator(".cm-content")
    .fill("UPDATE books SET price=0; SELECT price FROM books;");
  await run.click();
  await expect(page.locator(".execution-meta")).toContainText("Строк: 6");
  await page.getByRole("button", { name: "Добавить вкладку запроса" }).click();
  await expect(page.getByRole("tab", { name: "Запрос 2" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.locator(".cm-content").fill("SELECT name FROM books");
  await page.getByRole("tab", { name: "Запрос 1" }).click();
  await expect(page.locator(".cm-content")).toContainText("UPDATE books");
  await page
    .getByRole("button", { name: "Полноэкранный режим", exact: true })
    .click();
  await expect(page.locator(".workspace-fullscreen")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".workspace-fullscreen")).toHaveCount(0);
  await page.getByRole("link", { name: "Теория", exact: true }).click();
  const ex = page.locator(".interactive-example").first();
  await ex.locator(".cm-content").fill("SELECT SUM(price) FROM books");
  await ex
    .getByRole("button", { name: "Выполнить пример", exact: true })
    .click();
  await expect(
    ex.getByRole("cell", { name: "5000", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "SQL-песочница", exact: true }).click();
  await expect(run).toBeEnabled();
  await page.locator(".cm-content").fill("SELECT SUM(price) FROM books");
  await run.click();
  await expect(
    page.getByRole("cell", { name: "0", exact: true }),
  ).toBeVisible();
  await page.locator(".query-history summary").click();
  await expect(page.locator(".query-history button").first()).toContainText(
    "SUM(price)",
  );
});
test("Навигация и настройки: клавиатура и восстановление", async ({ page }) => {
  await page.goto("");
  await page
    .getByRole("button", { name: "Свернуть навигацию", exact: true })
    .click();
  await expect(page.locator(".app")).toHaveClass(/nav-collapsed/);
  await page.getByRole("button", { name: "Настройки", exact: true }).click();
  await page.getByLabel("Размер учебного текста").selectOption("large");
  await page.getByRole("button", { name: "Закрыть настройки" }).click();
  await page.getByRole("link", { name: "Теория", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Теория", exact: true }),
  ).toBeVisible();
  await page.reload();
  expect(
    await page.evaluate(() =>
      document.documentElement.style.getPropertyValue("--lesson-size"),
    ),
  ).toBe("21px");
  await page.goto("");
  await expect(
    page.getByRole("heading", { name: "Теория", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
});

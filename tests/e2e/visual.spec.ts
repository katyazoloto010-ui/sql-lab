import { test, expect } from "@playwright/test";
const pages = [
  "home",
  "theory",
  "variants",
  "practice",
  "sandbox",
  "progress",
  "teacher",
  "about",
];
test("Все разделы: обе темы, читаемость и сетка 1366/1920", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  for (const width of [1366, 1920]) {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 1080 });
    for (const dark of [false, true]) {
      for (const name of pages) {
        await page.goto("#" + name);
        await expect(page.locator("h1")).toBeVisible();
        const theme = page.getByRole("button", {
          name: dark ? "Тёмная тема" : "Светлая тема",
          exact: true,
        });
        if (await theme.count()) await theme.click();
        if (["practice", "sandbox"].includes(name))
          await expect(
            page.getByRole("button", { name: "Выполнить", exact: true }),
          ).toBeEnabled();
        if (name === "theory")
          await page.locator(".interactive-example").first().waitFor();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name + " " + width,
        ).toBe(true);
        expect(
          await page
            .locator("h1")
            .evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
        ).toBeGreaterThanOrEqual(32);
        if (name === "theory")
          expect(
            await page
              .locator(".lesson-article p")
              .first()
              .evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
          ).toBeGreaterThanOrEqual(18);
        await page.screenshot({
          path: `test-results/visual/${name}-${dark ? "dark" : "light"}-${width}.png`,
          fullPage: false,
        });
      }
    }
  }
  await page.getByRole("button", { name: "Светлая тема", exact: true }).click();
  await page.goto("#practice");
  await expect(
    page.getByRole("button", { name: "Выполнить", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Задание 3", exact: true }).click();
  await page
    .locator(".cm-content")
    .fill("SELECT * FROM books WHERE price>700;");
  await page.getByRole("button", { name: "Проверить", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("выполнено верно");
  await page.screenshot({ path: "test-results/visual/practice-result.png" });
  await page.goto("#theory?topic=9");
  const example = page.locator(".interactive-example").first();
  await example
    .getByRole("button", { name: "Выполнить пример", exact: true })
    .click();
  await expect(
    example.getByRole("cell", { name: "Основы SQL", exact: true }),
  ).toBeVisible();
  await example.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/visual/theory-example.png" });
  await page
    .getByRole("button", { name: "Режим демонстрации", exact: true })
    .click();
  await page.screenshot({ path: "test-results/visual/demo.png" });
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});

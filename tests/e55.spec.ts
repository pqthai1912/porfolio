import { test, expect } from "@playwright/test";
const root = "/porfolio/?lang=en&view=";
test("restore employee case, focus and scroll", async ({ page }) => {
  await page.goto(root + "recruiter");
  await page.locator("#job-1 > summary").click();
  const source = page.locator("#work-case-1");
  await source.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const y = await page.evaluate(() => scrollY);
  await source.click();
  await expect(page).toHaveURL(/case=queue/);
  await page.goBack();
  await expect(source).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, -1);
  await page.goForward();
  await expect(page.locator("#simulation .queue")).toBeVisible();
});
test("default SQL, explicit legacy filter, schema direction", async ({
  page,
}) => {
  await page.goto(root + "recruiter");
  await page.locator("#metric-0").click();
  await expect(page).toHaveURL(/query=latest/);
  await page.goto(root + "engineer&case=sql&query=date#simulation");
  await expect(page.locator("#simulation")).toContainText("DATE(");
  await page.goto(root + "recruiter&schema=3#experience");
  await page.locator(".schema54").getByText("↓ Rollback").click();
  await page.reload();
  await expect(page.locator(".schema54 pre")).toContainText("dropUnique");
});
test("API repeat, invalid request and targeted test links", async ({
  page,
}) => {
  await page.goto(root + "engineer&case=api&outcome=recover&step=3#simulation");
  await page.getByText("Repeat response").click();
  await expect(page).toHaveURL(/repeat=1/);
  await page.reload();
  await expect(page.locator(".data54")).toContainText("Duplicate ignored");
  await page.getByText("HTTP 400", { exact: true }).click();
  await page.locator(".playback .gold").click();
  await expect(page.locator(".data54")).toContainText("invalid_request");
  await page.goto(root + "recruiter");
  await page.locator("#mocking55").click();
  await expect(page.locator("#lab .flowBody h3")).toHaveText("Mocking");
  await page.goBack();
  await expect(page.locator("#mocking55")).toBeFocused();
});
test("recorded invalid-date case, migration link and real coverage", async ({
  page,
}) => {
  await page.goto(
    root + "engineer&case=csv&error=date&policy=batch&step=60#simulation",
  );
  await expect(page.locator(".data54 output")).toContainText("59000");
  await expect(page.locator(".data54 pre")).toContainText("32014");
  await page.getByText("Repair batch 33").click();
  await expect(page.locator(".data54")).toContainText("PASS · 60000");
  await page.locator("#coverage-link55").click();
  await expect(page.locator("#evidence55")).toContainText("39 assertions");
  await expect(page.locator("#evidence55 a[target=_blank]")).toHaveAttribute(
    "href",
    "https://github.com/pqthai1912/laravel-data-workflows/tree/6ae2d235837c8e46c5cceff55fabdd578f41f4b5",
  );
  await page.locator("#schema-link55").click();
  await expect(page.locator(".schema54 .flow55")).toBeVisible();
  await expect(page).toHaveURL(/schema=2/);
  await page.goBack();
  await expect(page.locator("#schema-link55")).toBeFocused();
});

import { expect, test } from "@playwright/test";
import { config } from "../src/components/simulation";
import { stepsFor } from "../src/components/dataModels";
const url = "/porfolio/?lang=en&view=engineer&case=";
test("latest record, empty groups and report restore", async ({ page }) => {
  await page.goto(url + "sql&query=latest&step=3#simulation");
  const sim = page.locator("#simulation");
  await expect(sim).toContainText("✓ PASS");
  await expect(sim).toContainText("158.035");
  await sim.getByText("Empty group").click();
  await sim.locator(".gold").click();
  await expect(sim).toContainText("✓ PASS");
  await page.reload();
  await expect(sim).toContainText("∅");
  await expect(sim).toContainText("✓ PASS");
  await sim.getByText("Date filter", { exact: true }).click();
  await expect(sim).toContainText("Not evaluated yet");
});
test("CSV transaction scope, repair and API attempts", async ({ page }) => {
  test.setTimeout(90000);
  for (const policy of ["all", "batch"]) {
    await page.goto(
      url + "csv&policy=" + policy + "&step=42&speed=2#simulation",
    );
    const sim = page.locator("#simulation");
    await expect(sim.locator("output")).toContainText(
      "Saved · " + (policy === "batch" ? 41000 : 0),
    );
    await expect(sim).toContainText("41203");
    await sim.getByText(/^Fix &/).click();
    await expect(sim).toContainText("PASS · 60000", { timeout: 18000 });
    await page.reload();
    await expect(sim).toContainText("PASS · 60000");
  }
  for (const [outcome, attempts] of [
    ["first", 1],
    ["recover", 3],
    ["exhaust", 4],
  ] as const) {
    await page.goto(url + "api&outcome=" + outcome + "&step=99#simulation");
    await expect(page.locator(".data54 output")).toContainText(
      attempts + (attempts === 1 ? " call" : " calls"),
    );
    await expect(page.locator(".data54")).toContainText(
      "Updates · " + Number(attempts !== 4),
    );
    if (attempts !== 4) {
      await page.getByText("Repeat response").click();
      await expect(page.locator(".data54")).toContainText("Duplicate ignored");
      await expect(page.locator(".data54")).toContainText("Updates · 1");
    }
    await page.locator(".playback button").nth(3).click();
    await expect(page.locator(".data54 output")).toContainText("0 calls");
  }
});
test("sample data bounds", () => {
  for (const rows of [50000, 60000, 70000])
    for (const error of ["first", "middle", "last", "none"]) {
      const c = config(new URLSearchParams("rows=" + rows + "&error=" + error));
      expect(stepsFor(3, c)).toBe(
        error === "first" ? 1 : error === "middle" ? 42 : rows / 1000,
      );
    }
});
test("credentials, foreign keys, workflow and focus", async ({ page }) => {
  await page.goto("/porfolio/?view=recruiter&lang=en");
  await expect(page.locator("#credentials")).not.toContainText("PET");
  await expect(page.locator(".spoken")).toContainText("142");
  for (const cert of await page.locator(".cert").all()) {
    await cert.click();
    const link = page.locator(".certificate54 a");
    await expect(link).toBeVisible();
    const response = await page.request.get((await link.getAttribute("href"))!);
    expect(response.headers()["content-type"]).toContain("pdf");
    await page.keyboard.press("Escape");
    await expect(cert).toBeFocused();
  }
  await page.locator(".work summary").first().click();
  await page.locator(".schema54 summary").click();
  await page.locator(".schema54").getByText("04 Verify").click();
  await page.getByText("Check sample").click();
  await expect(page.locator(".schema54")).toContainText("UNIQUE");
  await expect(page.locator(".schema54")).toContainText("FK");
  await page.reload();
  await expect(page.locator(".schema54")).toContainText("UNIQUE ✕");
  await page.goto(
    "/porfolio/?view=engineer&lang=en&project=training&tab=tests#lab",
  );
  await page.locator(".lab .flowBody button").nth(5).click();
  await page.reload();
  await expect(page.locator(".lab .workflow54")).toContainText(
    "uncovered branches",
  );
});

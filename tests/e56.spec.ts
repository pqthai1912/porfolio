import { test, expect } from "@playwright/test";
const root = "/porfolio/?lang=en&view=";
test("PT, featured evidence, filters and direct link restore", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(root + "recruiter");
  await expect(page.locator("header .logo")).toHaveText("PT");
  await page.locator("#featured56-0").click();
  const ev = page.locator("#evidence55");
  await expect(ev).toContainText("Valid CSV");
  await ev.locator("select").first().selectOption("2000");
  await ev.locator("select").last().selectOption("batch");
  await ev.getByText("Share results", { exact: false }).click();
  const u = await page.evaluate(() => navigator.clipboard.readText());
  expect(u).toContain("batchSize=2000");
  expect(u).toContain("scope=batch");
  expect(u).toContain("#evidence55");
  await page.reload();
  await expect(ev.locator("select").first()).toHaveValue("2000");
  await expect(ev.locator("select").last()).toHaveValue("batch");
  await expect(ev.locator(".flow55>div")).toHaveCount(3);
  await page.goBack();
  await expect(page.locator("#featured56-0")).toBeFocused();
});
test("recorded CSV defaults and independent batch comparison", async ({
  page,
}) => {
  await page.goto(root + "engineer&case=csv#simulation");
  const sim = page.locator(".data54");
  await expect(sim.locator("select")).toHaveValue("date");
  await expect(sim.getByText("Independent batches")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(sim.locator(".batches56 i")).toHaveCount(60);
  await page.goto(
    root + "engineer&case=csv&policy=batch&error=date&step=60#simulation",
  );
  await expect(sim.locator(".batches56 .rejected")).toHaveCount(1);
  await expect(sim.locator(".batches56 .saved")).toHaveCount(59);
  await expect(page.locator("#simulation table").first()).toContainText(
    "32000",
  );
  await page.locator(".nav56 button").last().click();
  await expect(page).toHaveURL(/#evidence55$/);
  await page.locator(".proof55 .controls button").nth(1).click();
  await expect(page.locator(".proof55")).toContainText(
    "18 tests · 73 assertions",
  );
  await expect(page.locator(".proof55")).toContainText("128/140");
});
test("notification recovery preserves PDF and replay is idempotent", async ({
  page,
}) => {
  await page.goto(root + "engineer&case=queue#simulation");
  await page.getByText("Simulate notification failure").click();
  await expect(page.locator(".queue h3").first()).toContainText("100%");
  const retry = page.locator(".playback .gold");
  await expect(retry).toHaveText("Retry notification");
  await retry.click();
  await expect(page.locator(".queue > h3")).toContainText("Failed");
  await retry.click();
  await expect(page.locator(".queue > h3")).toContainText("Completed");
  await page
    .getByRole("button", { name: "Duplicate job", exact: true })
    .click();
  await expect(page.locator(".queue output")).toContainText(
    "Files 1 · Notifications 1 · Duplicate ignored",
  );
});
test("real MySQL evidence and ordered lock replay", async ({ page }) => {
  await page.goto(root + "engineer&case=locking&pane=evidence#evidence55");
  const log = page.locator(".lock56");
  await expect(log).toContainText("1213");
  await log.getByText("Ordered locks").click();
  await expect(log).toContainText("18 / 18");
  await expect(log).not.toContainText("1213");
  await log.getByText("Timeout").click();
  await page.reload();
  await expect(log).toContainText("1205");
  await expect(log).toContainText("✓ PASS");
});
test("video chapters and captions recover from shared URL", async ({
  page,
}) => {
  for (const name of ["api", "csv"]) {
    await page.goto(
      root +
        "engineer&case=" +
        name +
        "&pane=evidence&proof=2&caption=ja&chapter=3#evidence55",
    );
    const v = page.locator(".proof55 video");
    await expect
      .poll(() =>
        v.evaluate((e: HTMLVideoElement) => Math.floor(e.currentTime)),
      )
      .toBe(12);
    await expect
      .poll(() =>
        v.evaluate(
          (e: HTMLVideoElement) =>
            Array.from(e.textTracks).find((x) => x.mode === "showing")
              ?.language,
        ),
      )
      .toBe("ja");
    await page.locator(".proof55 .switch button").last().click();
    await expect(page).toHaveURL(/caption=vi/);
    await page.locator(".chapters56 button").nth(1).click();
    await expect(page).toHaveURL(/chapter=2/);
    await expect
      .poll(() => v.evaluate((e: HTMLVideoElement) => e.paused))
      .toBe(false);
    await expect(page.locator(".chapters56 pre")).toContainText(
      name === "api" ? "sync exhaust" : "32014 batch",
    );
  }
});

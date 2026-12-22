import { expect, test } from "@playwright/test";

test("pausing before the first timer tick preserves Resume until reset", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(
    "/porfolio/?view=engineer&lang=en&case=queue&step=0#simulation",
  );
  const run = page.locator("#simulation .gold");
  await expect(run).toHaveText("Run simulation");
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 10000)),
  );
  await run.evaluate((button: HTMLButtonElement) => button.click());
  await expect(run).toHaveText("Pause");
  await run.evaluate((button: HTMLButtonElement) => button.click());
  await page.clock.fastForward(1000);
  await expect(page).toHaveURL(/step=0/);
  await expect(run).toHaveText("Resume");
  await page
    .locator(".playback")
    .getByText("Reset", { exact: true })
    .evaluate((button: HTMLButtonElement) => button.click());
  await expect(run).toHaveText("Run simulation");
});

test("layout survives a failed stylesheet request on cold load and reload", async ({
  page,
}) => {
  // Vite dev serves CSS imports as scripts. Block only real stylesheet requests.
  await page.route("**/*", (route) =>
    route.request().resourceType() === "stylesheet"
      ? route.abort("failed")
      : route.continue(),
  );
  for (const view of ["recruiter", "engineer"]) {
    await page.goto("/porfolio/?view=" + view);
    for (const reload of [false, true]) {
      if (reload) await page.reload();
      await expect(page.locator("header")).toHaveCSS("position", "sticky");
      await expect(page.locator("#contact")).toHaveCSS(
        "width",
        page.viewportSize()!.width + "px",
      );
      await expect(page.locator("link[rel=stylesheet]")).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
  }
});

test("a project card opens the lab and returns focus through history", async ({
  page,
}) => {
  await page.goto("/porfolio/?view=recruiter&lang=en");
  const card = page.locator("#card-1");
  await card.click();
  await expect(page.locator("#lab-1")).toBeFocused();
  await expect(page).toHaveURL(/view=engineer/);
  await page.goBack();
  await expect(card).toBeFocused();
  await page.goForward();
  await expect(page.locator("#lab-1")).toBeFocused();
  await page.getByRole("button", { name: /^p99/ }).click();
  await page.reload();
  await expect(page.locator(".metricTabs [aria-pressed=true]")).toContainText(
    "p99",
  );
});

test("failed measurement can be retried without losing the simulation", async ({
  page,
}) => {
  await page.route("**/benchmark.json", (route) => route.abort());
  await page.goto(
    "/porfolio/?view=engineer&lang=en&case=sql&query=date&step=6#simulation",
  );
  const retry = page.getByRole("button", { name: /Benchmark unavailable/ });
  await expect(retry).toBeVisible();
  await page.unroute("**/benchmark.json");
  await retry.click();
  await expect(page.locator("#simulation")).toContainText("ix_date");
  await expect(page).toHaveURL(/step=6/);
});

test("conflict remains pending and invalid orders cannot be applied", async ({
  page,
}) => {
  await page.goto(
    "/porfolio/?view=engineer&lang=en&case=locking&stock=10&step=conflict#simulation",
  );
  const run = page.locator("#simulation .gold");
  await expect(run).toHaveText("Retry B");
  await expect(page.locator(".stock52 strong")).toHaveCount(0);
  const order = page.locator(".stock52 input").nth(1);
  for (const value of ["", "0", "-1", "1.2", "10000"]) {
    await order.fill(value);
    await expect(run).toBeDisabled();
  }
  await order.fill("7");
  await expect(run).toBeEnabled();
});

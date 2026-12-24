import { test, expect } from "@playwright/test";
const url = "/porfolio/";
test("view preference, URL overrides, case links and keyboard", async ({
  page,
}) => {
  await page.goto(url);
  const mode = page.locator(".audience button");
  await expect(mode.first()).toHaveAttribute("aria-pressed", "true");
  await mode.last().press("Enter");
  await page.goto(url);
  await expect(mode.last()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main>section").first()).toHaveId("projects");
  await page.locator(".case").nth(1).click();
  const panel = page.locator("#simulation");
  await expect(panel).toHaveCount(1);
  await expect(page).toHaveURL(/case=queue/);
  await page.reload();
  await expect(panel).toContainText("237");
  await panel.locator(".gold").click();
  await panel.getByText("Pause", { exact: true }).click();
  await expect(panel.locator(".gold")).toContainText("Resume");
  await panel.locator(".gold").click();
  await expect(panel).toContainText("PDF ready");
  await page.locator(".case").nth(2).click();
  await expect(panel).toHaveCount(1);
  await panel.locator(".gold").click();
  await expect(panel).toContainText("Retry required");
  await page.locator(".case").first().click();
  await panel.locator(".gold").click();
  await expect(panel).toContainText("6,000×", { timeout: 8000 });
  await page.goto(url + "?view=recruiter");
  await expect(page.locator("main>section").first()).toHaveId("experience");
  await page.locator(".work summary").first().click();
  await page.locator(".work .link").first().click();
  await expect(panel).toContainText("237");
  await page.locator(".audience button").first().click();
  await page.getByRole("button", { name: "Terminal" }).click();
  await page.locator("dialog input").fill("contact");
  await page.locator("dialog input").press("Enter");
  await expect(page.locator(".history")).toContainText("thaiphan1912");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog:visible")).not.toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#download").click(),
  ]);
  expect(download.suggestedFilename()).toBe("CV_Dev_PhanQuangThai_PHP_20261224.pdf");
});
test("all lab demos, architecture, results and media", async ({ page }) => {
  await page.goto(url + "?view=engineer");
  await page.locator("#card-0").click();
  for (let i = 0; i < 4; i++) {
    const card = page.locator("#lab-" + i);
    if (await page.locator(".labPick").isVisible())
      await page.locator(".labPick").selectOption(String(i));
    else await page.locator(".labMenu button").nth(i).click();
    const d = card.locator(".demo");
    if (i === 0) {
      await d.locator("button").click();
      await expect(d).toContainText("121 assertions");
    }
    if (i === 1) {
      await d.getByText("p95 · ms").click();
      await expect(d).toContainText("1110.42");
    }
    if (i === 2) {
      await expect(d.locator(".gold")).toBeDisabled();
      await d.locator("[name=field1]").fill("000185");
      await d.getByText("Save correction").click();
      await d.locator(".gold").click();
      await expect(d).toContainText("Approved");
    }
    if (i === 3) {
      await d.locator(".transcript summary").click();
      await d.locator(".cues button").nth(2).click();
      await expect(d).toContainText("Friday");
      await d.getByText("JP", { exact: true }).click();
      await expect(d).toContainText("金曜日");
      const audio = d.locator("audio");
      await expect(audio).toHaveAttribute("src", /\/sample-ja\.wav$/);
      await expect
        .poll(() =>
          audio.evaluate(
            (a: HTMLAudioElement) =>
              !a.paused && a.currentTime > 11 && a.currentTime < 15.6,
          ),
        )
        .toBe(true);
      await audio.evaluate((a: HTMLAudioElement) => a.pause());
      await d.getByText("EN", { exact: true }).click();
      await expect(audio).toHaveAttribute("src", /\/sample\.wav$/);
      await expect
        .poll(() =>
          audio.evaluate(
            (a: HTMLAudioElement) => a.paused && a.currentTime === 11,
          ),
        )
        .toBe(true);
      await expect(d).toContainText("Friday");
    }
    const tabs = card.locator(":scope > .switch button");
    await tabs.nth(1).click();
    await expect(card.locator(".flow")).toBeVisible();
    await tabs.nth(2).click();
    await expect(d.locator("strong")).toBeVisible();
    await tabs.last().click();
    await expect
      .poll(() =>
        d.locator("video").evaluate(async (x: HTMLVideoElement) => {
          const img = new Image();
          img.src = x.poster;
          await img.decode();
          return img.naturalWidth;
        }),
      )
      .toBeGreaterThan(0);
    await d.locator("video").evaluate((x: HTMLVideoElement) => x.play());
    await expect
      .poll(() =>
        d.locator("video").evaluate((x: HTMLVideoElement) => x.duration),
      )
      .toBeGreaterThan(4);
    await tabs.first().click();
  }
});
test("locales and themes in both views", async ({ page }) => {
  for (const lang of ["en", "ja", "vi"]) {
    await page.goto(url + "?lang=" + lang + "&view=recruiter");
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    for (const mode of [0, 1]) {
      await page.locator(".audience button").nth(mode).click();
      for (const theme of ["light", "dark"]) {
        await page.locator(".utilities>button").first().click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        await expect(
          page.locator(mode ? '.intro a[href="#lab"]' : "#download"),
        ).toBeInViewport();
      }
    }
  }
});

test("E5.1 links, reload, history and drawer focus", async ({ page }) => {
  await page.goto(url + "?view=engineer&case=queue#simulation");
  await expect(page.locator("#simulation .queue")).toBeVisible();
  const menu = page.locator(".hamburger");
  if (page.viewportSize()!.width <= 900) {
    await menu.click();
    await expect(page.locator("#nav a").first()).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator("#nav a").last()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await menu.click();
  }
  await page.locator('nav a[href="#lab"]').click();
  await expect(page).not.toHaveURL(/case=/);
  await page.reload();
  await expect
    .poll(() =>
      page
        .locator("#lab")
        .evaluate((x) => Math.abs(x.getBoundingClientRect().top)),
    )
    .toBeLessThan(105);
  await expect(page.locator(".allLab")).toBeInViewport();
  await expect(page.locator("#lab-0 h3").first()).toBeInViewport();
  if (page.viewportSize()!.width <= 1000) await expect(page.locator(".mobilePick")).toBeInViewport();
  await page.goBack();
  await expect(page.locator(".queue")).toBeInViewport();
  await page.goForward();
  await expect(page.locator("#lab")).toBeInViewport();
  await page.goto(url + "?view=recruiter&project=invoice#lab");
  await expect(page.locator("#lab-2 [name=field1]")).toBeVisible();
  await expect(page.locator(".metrics button")).toHaveCount(4);
  await page.locator(".metrics button").nth(0).click();
  await expect(page.locator("#simulation")).toBeInViewport();
  await expect(page.locator("#simulation table").first()).toBeVisible();
});
test("retry export and recheck stock", async ({ page }) => {
  await page.goto(url + "?view=engineer&case=queue#simulation");
  await page.locator(".queue select").first().selectOption("60");
  await page.locator(".queue select").nth(1).selectOption("worker");
  const run = page.locator("#simulation .gold");
  await run.click();
  await run.filter({ hasText: "Retry job" }).click();
  await run.filter({ hasText: "Retry job" }).click();
  await expect(page.locator(".queue")).toContainText("60 / 60");
  await page.locator(".case").nth(2).click();
  await run.click();
  await run.filter({hasText:"Retry B"}).click();
  await expect(page.locator(".stock52")).toContainText("Retry complete");
  await expect(page.locator(".stock52 strong")).toHaveText("8");
});

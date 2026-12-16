import { expect, test, type Page } from "@playwright/test";

const portfolioPath = "/porfolio/";
const sectionIds = ["home", "experience", "lab", "skills", "contact"];

async function openStablePortfolio(page: Page) {
  await page.route("https://fonts.googleapis.com/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/css",
      body: "/* External font disabled for deterministic local visual testing. */",
    }),
  );
  await page.goto(portfolioPath, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-delay: 0s !important;
        animation-duration: 0s !important;
        scroll-behavior: auto !important;
        transition-delay: 0s !important;
        transition-duration: 0s !important;
      }
    `,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = Array.from(document.images);
    await Promise.all(
      images.map((image) => {
        if (image.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          image.addEventListener("load", () => resolve(), { once: true });
          image.addEventListener("error", () => resolve(), { once: true });
        });
      }),
    );
    window.scrollTo(0, 0);
  });
}

test("visual baseline", async ({ page }) => {
  await openStablePortfolio(page);

  await expect(page).toHaveScreenshot("portfolio.png", {
    fullPage: true,
    timeout: 30000,
  });
});

test("layout integrity, assets, navigation, and contact links", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      const location = message.location();
      consoleErrors.push(
        `${message.text()}${location.url ? ` @ ${location.url}` : ""}`,
      );
    }
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await openStablePortfolio(page);

  const pageDimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(pageDimensions.scrollWidth).toBeLessThanOrEqual(
    pageDimensions.clientWidth + 1,
  );

  for (const sectionId of sectionIds) {
    const section = page.locator(`#${sectionId}`);
    await expect(section).toBeVisible();

    const box = await section.boundingBox();
    expect(box, `${sectionId} must have a layout box`).not.toBeNull();
    expect(
      box!.x,
      `${sectionId} starts outside the viewport`,
    ).toBeGreaterThanOrEqual(-1);
    expect(
      box!.x + box!.width,
      `${sectionId} extends beyond the document width`,
    ).toBeLessThanOrEqual(pageDimensions.clientWidth + 1);
  }

  const brokenImages = await page
    .locator("img")
    .evaluateAll((images) =>
      images
        .filter(
          (image) =>
            !(
              image instanceof HTMLImageElement &&
              image.complete &&
              image.naturalWidth > 0
            ),
        )
        .map((image) => image.getAttribute("src") ?? "missing-src"),
    );
  expect(brokenImages).toEqual([]);

  const clippedText = await page
    .locator(
      "#home h2, #home p, #experience strong, #experience li, #projects h3, #projects li, #skills h3, #skills li, #skills .strength-list span, #contact p",
    )
    .evaluateAll((elements) =>
      elements
        .filter(
          (element) =>
            element.scrollWidth > element.clientWidth + 1 ||
            element.scrollHeight > element.clientHeight + 1,
        )
        .map(
          (element) =>
            element.textContent?.trim().slice(0, 80) ?? element.tagName,
        ),
    );
  expect(clippedText).toEqual([]);

  const introTitleFits = await page.locator("#home h1").evaluate((title) => {
    const panel = title.closest("#home");
    if (!panel) return false;

    const range = document.createRange();
    range.selectNodeContents(title);
    const textBounds = range.getBoundingClientRect();
    const panelBounds = panel.getBoundingClientRect();
    const panelStyle = getComputedStyle(panel);
    const contentRight =
      panelBounds.right - Number.parseFloat(panelStyle.paddingRight);

    return (
      textBounds.left >= panelBounds.left + 1 &&
      textBounds.right <= contentRight + 1
    );
  });
  expect(
    introTitleFits,
    "Portfolio title must remain inside the intro panel",
  ).toBe(true);

  for (const sectionId of sectionIds) {
    const navigationLink = page.locator(
      `.dashboard-nav a[href="#${sectionId}"]`,
    );
    await expect(navigationLink).toHaveAttribute("href", `#${sectionId}`);
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    if (await menu.isVisible()) await menu.click();
    await navigationLink.click();
    await expect(page).toHaveURL(new RegExp(`#${sectionId}$`));
  }

  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(page.locator('.dashboard-nav a[href="#contact"]')).toHaveClass(
    /active/,
  );

  await expect(
    page.locator('a[href="mailto:thaiphan1912@gmail.com"]').first(),
  ).toBeVisible();
  await expect(
    page.locator('a[href="tel:+84763666147"]').first(),
  ).toBeVisible();
  await expect(
    page.locator('a[href="https://www.linkedin.com/in/pqthai1912/"]').first(),
  ).toBeVisible();
  await expect(
    page.locator('a[href="https://github.com/pqthai1912"]').first(),
  ).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("engineer visual baseline", async ({ page }) => {
  await openStablePortfolio(page);
  await page.locator(".audience button").last().click();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot("engineer.png", {
    fullPage: true,
    timeout: 30000,
  });
});

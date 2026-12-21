import { expect, test } from "@playwright/test";

test("professional experience and one-page profile reflect the developer CV", async ({ page }) => {
  for (const [lang, rows, retries, manual] of [
    ["en", "50,000–70,000", "three times", "manually"],
    ["ja", "5万〜7万", "最大3回", "手動"],
    ["vi", "50.000–70.000", "tối đa 3 lần", "thủ công"],
  ]) {
    await page.goto("/porfolio/?view=recruiter&lang=" + lang);
    const jobs = page.locator(".work details[name=jobs]");
    await jobs.first().locator(":scope > summary").click();
    await expect(jobs.first()).toContainText(rows);
    await expect(jobs.first().locator(".workContribution")).toHaveCount(3);
    await jobs.nth(1).locator(":scope > summary").click();
    await expect(jobs.nth(1)).toContainText(retries);
    await expect(jobs.nth(1)).toContainText("ROW_NUMBER()");
    await page.locator(".testPractice summary").click();
    await expect(page.locator(".testPractice")).toContainText(manual);
    await expect(page.locator(".testPractice")).toContainText("SQL");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.locator(".brief .link").click();
    await expect(page.locator(".printProfile")).toContainText(rows);
    await expect(page.locator(".printProfile")).toContainText("ROW_NUMBER()");
    await expect(page.locator(".printProfile")).toContainText("PHPUnit");
  }
});

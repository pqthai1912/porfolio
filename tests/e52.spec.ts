import { test, expect, type Page } from "@playwright/test";
import {
  config,
  queueFrames,
  transact,
  strategies,
  compareDay,
  verifyDelivery,
} from "../src/components/simulation";
const url = "/porfolio/";
test("simulation invariants, dates, recovery and stock reconciliation", () => {
  const c = config(new URLSearchParams());
  expect(
    compareDay()
      .filter((x) => x.after)
      .map((x) => x.id),
  ).toEqual([2, 3, 4]);
  expect(
    compareDay((s) => s > "2025-12-01 00:00:00" && s <= "2025-12-02 00:00:00")
      .filter((x) => !x.match)
      .map((x) => x.id),
  ).toEqual([2, 5]);
  for (const stock of [4, 6, 10, 12, 20])
    for (const strategy of strategies)
      for (const order of ["ab", "ba"]) {
        const r = transact({ ...c, stock, order }, strategy);
        const wrong = strategy === "none" && stock >= 7;
        expect(r.pass).toBe(!wrong);
        expect(r.final).toBe(
          wrong ? stock - (order === "ab" ? 5 : 7) : stock - r.units,
        );
        expect(r.oversold).toBe(wrong && stock === 10 ? 2 : 0);
      }
  expect(transact({ ...c, stock: 10 }, "none")).toMatchObject({
    balance: -2,
    units: 12,
    delta: 7,
    final: 5,
  });
  expect(transact({ ...c, a: 13, b: 7 }, "pessimistic").final).toBe(0);
  expect(
    config(new URLSearchParams("stock=-1&a=0&b=1.2&speed=100&pages=40")),
  ).toEqual(c);
  for (const pages of [60, 237, 500])
    for (const fault of ["none", "worker", "always", "save", "notify"])
      for (const recovery of ["restart", "checkpoint", "item"]) {
        const fs = queueFrames({ ...c, pages, fault, recovery }),
          last = fs[fs.length - 1];
        expect(last.attempt).toBe(fault === "none" ? 1 : 3);
        expect(last.stage).toBe(fault === "always" ? "failed" : "completed");
        expect(verifyDelivery(last.files, last.notifications)).toBe(
          fault !== "always",
        );
        for (const f of fs.filter((x) => x.stage === "failed")) {
          expect(f.files).toBe(fault === "notify" ? 1 : 0);
          expect(f.notifications).toBe(0);
          if (fault === "worker" && pages === 237)
            expect(f.pages).toBe(f.attempt === 1 ? 108 : 164);
        }
        if (fault === "worker")
          expect(fs.find((f) => f.stage === "retrying")?.pages).toBe(
            recovery === "restart" ? 0 : Math.round((pages * 108) / 237),
          );
      }
  expect(queueFrames(c, ["Q-042", "Q-042"])).toEqual(queueFrames(c));
  expect(queueFrames(c, ["Q-042", "Q-043"]).at(-1)).toMatchObject({
    files: 2,
    notifications: 2,
  });
  expect(verifyDelivery(2, 1)).toBe(false);
  expect(verifyDelivery(1, 2)).toBe(false);
});
async function fit(page: Page, where: string) {
  const errors = await page.evaluate(() =>
    [
      document.documentElement.scrollWidth > innerWidth ? "body" : "",
      ...Array.from(
        document.querySelectorAll<HTMLElement>(
          ".playground *, .labGrid *, .brief *",
        ),
      )
        .filter(
          (e) =>
            e.clientWidth &&
            e.scrollWidth > e.clientWidth + 2 &&
            !e.matches("input,select,video,audio,thead,progress"),
        )
        .map((e) => e.tagName + "." + e.className),
    ].filter(Boolean),
  );
  expect.soft(errors, where).toEqual([]);
}
test("sharing, paused steps, duplicate delivery and manual recovery", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(
    url + "?view=engineer&case=locking&stock=10&step=conflict#simulation",
  );
  const panel = page.locator("#simulation");
  await expect(panel.locator(".gold")).toHaveText("Retry B");
  await panel.getByText("Sample code", { exact: false }).click();
  await panel.getByText("Copy link").click();
  await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
  await expect(panel.locator("aside")).toBeVisible();
  await panel.locator(".gold").click();
  await expect(panel.locator("output")).toContainText("DB 3");
  await page.goto(
    url + "?view=engineer&case=queue&fault=worker&speed=2#simulation",
  );
  await panel.locator(".gold").click();
  await panel.getByText("Retry job").click();
  await expect(panel.locator(".queue > h3")).toContainText("164 / 237 · 69%");
  await panel.getByText("Retry job").click();
  await expect(panel.locator("output")).toContainText("PASS");
  await panel
    .getByRole("button", { name: "Duplicate job", exact: true })
    .click();
  await expect(panel.locator("output")).toContainText(
    "Files 1 · Notifications 1 · Duplicate ignored",
  );
  await page.goto(url + "?view=engineer&case=sql&step=2#simulation");
  await panel.getByText("Next", { exact: false }).first().click();
  await expect(panel.locator("progress")).toHaveAttribute("value", "3");
  await panel.getByText("Previous", { exact: false }).first().click();
  await expect(panel.locator("progress")).toHaveAttribute("value", "2");
  await panel.getByText("Reset", { exact: true }).click();
  await expect(panel.locator("progress")).toHaveAttribute("value", "0");
  await page.goto(url + "?view=engineer&project=invoice&tab=tests#lab");
  await page.locator(".lab").getByText("Copy link").click();
  await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
  await expect(page.locator(".demo strong")).toContainText("20 tests");
});
for (const lang of ["en", "ja", "vi"]) {
  test("case matrix " + lang, async ({ page }) => {
    // Freeze time before mounting. A delayed second click could otherwise
    // hit Retry instead of Pause when the worker is under load.
    await page.clock.install({ time: new Date("2026-12-16T05:00:00Z") });
    await page.clock.pauseAt(new Date("2026-12-16T05:01:00Z"));
    for (const id of ["sql", "queue", "locking", "csv", "api"]) {
      const label = lang + id;
      await page.goto(
        url +
          "?view=engineer&lang=" +
          lang +
          "&case=" +
          id +
          "&step=6&tab=code#simulation",
      );
      await page.locator("#simulation aside").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await fit(page, label);
      await page.locator(".playback select").selectOption("2");
      await page.locator(".playback button").nth(3).click();
      const primary = page.locator(".playback .gold");
      const progress = page.locator("#simulation progress");
      const tick = id === "queue" || id === "csv" ? 64 : 276;
      await primary.click();
      await page.clock.runFor(tick);
      await expect(primary).toHaveText(
        { en: "Pause", ja: "一時停止", vi: "Tạm dừng" }[lang]!,
      );
      await primary.click();
      const saved = id === "queue" ? "24" : "1";
      await expect(progress).toHaveAttribute("value", saved);
      await page.clock.runFor(3000);
      await expect(progress).toHaveAttribute("value", saved);
      await primary.click();
      await page.clock.runFor(tick);
      await expect(progress).toHaveAttribute(
        "value",
        id === "queue" ? "29" : "2",
      );
    }
  });
  test("lab matrix " + lang, async ({ page }) => {
    test.setTimeout(120000);
    for (const [i, id] of [
      "training",
      "k6",
      "invoice",
      "interpreter",
    ].entries()) {
      await page.goto(
        url + "?view=engineer&lang=" + lang + "&project=" + id + "#lab",
      );
      const card = page.locator("#lab-" + i);
      for (const [n, tab] of [
        "demo",
        "architecture",
        "tests",
        "video",
      ].entries()) {
        await card.locator(":scope > .switch button").nth(n).click();
        await expect(
          card.locator(":scope > .switch button").nth(n),
        ).toHaveAttribute("aria-pressed", "true");
        if (n === 1) {
          await card.locator(".flow button").last().click();
          await expect(card.locator(".flow button").last()).toHaveAttribute(
            "aria-pressed",
            "true",
          );
        }
        if (n === 2)
          await expect(card.locator("strong")).toContainText(
            ["19", "02-load", "20", "6"][i],
          );
        if (n === 3) {
          for (const term of i === 0 ? [false, true] : [false]) {
            if (term) await card.getByText("PHPUnit", { exact: true }).click();
            const v = card.locator("video");
            await v.evaluate(async (el: HTMLVideoElement) => {
              await el.play();
              el.pause();
              el.currentTime = el.duration - 1;
            });
            await expect
              .poll(() => v.evaluate((el: HTMLVideoElement) => el.duration))
              .toBeGreaterThan(4);
            await expect(card.locator(".controls")).toContainText(/.{5}/);
          }
        }
        await fit(page, lang + id + tab);
      }
    }
  });
}
test("interpreter labels match the audio on direct load and switching", async ({
  page,
}) => {
  for (const [lang, en, ja] of [
    ["en", "English conversation", "synthesized Japanese voices"],
    ["ja", "英語の会話", "日本語の合成音声"],
    ["vi", "hội thoại tiếng Anh", "giọng Nhật tổng hợp"],
  ]) {
    await page.goto(
      url + "?view=engineer&project=interpreter&track=ja&lang=" + lang + "#lab",
    );
    const demo = page.locator("#lab-3 .demo");
    const label = demo.locator('small[aria-live="polite"]');
    await expect(label).toContainText(ja);
    for (const jp of [false, true]) {
      await demo.locator(".switch button").nth(Number(jp)).click();
      await expect(label).toContainText(jp ? ja : en);
      await expect(demo.locator("audio")).toHaveAttribute(
        "src",
        jp ? /sample-ja\.wav$/ : /sample\.wav$/,
      );
    }
  }
});

test("five bilingual cues, end of playback and tab teardown", async ({
  page,
}) => {
  await page.goto(url + "?view=engineer&project=interpreter#lab");
  const lab = page.locator("#lab-3");
  await lab.locator(".transcript summary").click();
  const trackButtons = lab.locator(".demo .section-bar .switch button");
  await expect(trackButtons).toHaveText(["EN", "JP"]);
  await page.evaluate(() => document.fonts.ready);
  const tracks = await trackButtons.evaluateAll((buttons) =>
    buttons.map((button) => {
      const range = document.createRange();
      range.selectNodeContents(button);
      const { width, height, top } = button.getBoundingClientRect();
      return { width, height, top, lines: range.getClientRects().length };
    }),
  );
  expect(tracks[0].top).toBe(tracks[1].top);
  for (const track of tracks) {
    expect(track.lines).toBe(1);
    expect(track.width).toBeGreaterThanOrEqual(44);
    expect(track.height).toBeGreaterThanOrEqual(44);
  }
  const audio = lab.locator("audio");
  for (const [i, start] of [0, 5.6, 11, 15.6, 20.3].entries()) {
    await lab.locator(".cues button").nth(i).click();
    await expect
      .poll(() => audio.evaluate((a) => (a as HTMLAudioElement).paused))
      .toBe(false);
    await lab.getByText(i % 2 ? "EN" : "JP", { exact: true }).click();
    await expect
      .poll(() =>
        audio.evaluate(
          (a: HTMLAudioElement, t) =>
            !a.paused && a.currentTime >= t - 0.01 && a.currentTime < t + 3,
          start,
        ),
      )
      .toBe(true);
    await expect(lab.locator(".cues button").nth(i)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
  await audio.evaluate((a: HTMLAudioElement) => {
    a.currentTime = a.duration - 0.12;
  });
  await expect
    .poll(() => audio.evaluate((a: HTMLAudioElement) => a.ended))
    .toBe(true);
  await lab.locator(":scope > .switch button").nth(1).click();
  await expect(audio).toHaveCount(0);
});
test("invoice requires seven matches, save, approval and starts fresh on reload", async ({
  page,
}) => {
  await page.goto(url + "?view=engineer&project=invoice#lab");
  const card = page.locator("#lab-2");
  await card.locator("[name=field1]").fill("000185");
  await card.locator(".moreFields summary").click();
  const save = card.getByText("Save correction");
  for (const field of await card.locator("input").all()) {
    const value = await field.inputValue();
    await field.fill("invalid");
    await expect(save).toBeDisabled();
    await field.fill(value);
  }
  await expect(save).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);
  await save.evaluate((button) =>
    button.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await save.click();
  await expect(card.locator("output")).toContainText("000184 → 000185");
  await expect(card.locator(".gold")).toBeEnabled();
  await card.locator(".gold").click();
  await expect(card.locator("output")).toContainText(
    "000184 → 000185 → Approved",
  );
  await page.reload();
  await expect(card.locator("[name=field1]")).toHaveValue("000184");
  await expect(card.locator(".gold")).toBeDisabled();
});

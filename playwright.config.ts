import { defineConfig, type Project } from "@playwright/test";

type ViewportProject = {
  name: string;
  width: number;
  height: number;
  mobile?: boolean;
};

const viewportProjects: ViewportProject[] = [
  { name: "desktop-tall", width: 1715, height: 1233 },
  { name: "desktop-large", width: 1440, height: 900 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "tablet-landscape", width: 1024, height: 768 },
  { name: "tablet-portrait", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844, mobile: true },
  { name: "mobile-360", width: 360, height: 800, mobile: true },
  { name: "mobile-small", width: 320, height: 568, mobile: true },
];

const projects: Project[] = viewportProjects.map(
  ({ name, width, height, mobile }) => ({
    name,
    use: {
      browserName: "chromium",
      viewport: { width, height },
      deviceScaleFactor: 1,
      hasTouch: Boolean(mobile),
      isMobile: Boolean(mobile),
    },
  }),
);

export default defineConfig({
  testDir: "./tests",
  outputDir: ".playwright-results",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.01,
    },
  },
  use: {
    baseURL: process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:43184",
    launchOptions: { executablePath: process.env.PORTFOLIO_CHROMIUM },
    colorScheme: "dark",
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  webServer: process.env.PORTFOLIO_TEST_URL
    ? undefined
    : {
        command: "npm run dev -- --host 127.0.0.1 --port 43184 --strictPort",
        url: "http://127.0.0.1:43184/porfolio/",
        reuseExistingServer: false,
        timeout: 120_000,
      },
  projects,
});

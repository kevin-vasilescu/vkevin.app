import { spawn } from "node:child_process";
import { chromium } from "playwright";
import lighthouse from "lighthouse";
import { writeFileSync } from "node:fs";

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function runNodeScript(scriptPath) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath], {
      stdio: "inherit",
      env: { ...process.env, TEST_URL: BASE_URL },
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${scriptPath} exited with code ${code}`));
    });
  });
}

async function runLighthousePass(formFactor, chromePort) {
  const flags = {
    port: chromePort,
    output: "json",
    logLevel: "error",
    formFactor,
    screenEmulation:
      formFactor === "desktop"
        ? { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false }
        : { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
    throttlingMethod: "simulate",
  };

  const result = await lighthouse(BASE_URL, flags);
  if (!result?.lhr) throw new Error(`No Lighthouse LHR for ${formFactor}`);
  const { categories, audits } = result.lhr;

  const scores = {
    performance: Math.round((categories.performance?.score ?? 0) * 100),
    accessibility: Math.round((categories.accessibility?.score ?? 0) * 100),
    bestPractices: Math.round((categories["best-practices"]?.score ?? 0) * 100),
    seo: Math.round((categories.seo?.score ?? 0) * 100),
  };

  const metrics = {
    FCP: audits["first-contentful-paint"]?.displayValue,
    LCP: audits["largest-contentful-paint"]?.displayValue,
    CLS: audits["cumulative-layout-shift"]?.displayValue,
    TBT: audits["total-blocking-time"]?.displayValue,
    SI: audits["speed-index"]?.displayValue,
  };

  const warnings = Object.values(audits)
    .filter((a) => a.score !== null && a.score < 0.9)
    .slice(0, 12)
    .map((a) => ({
      id: a.id,
      title: a.title,
      score: a.score,
      displayValue: a.displayValue,
      items: a.details?.items?.slice(0, 4)?.map((it) => ({
        node: it.node?.snippet ?? it.node?.selector,
        url: it.url,
        group: it.group,
        duration: it.duration,
        total: it.total,
      })),
    }));

  return { scores, metrics, warnings };
}

async function main() {
  const server = spawn(
    process.execPath,
    ["./node_modules/next/dist/bin/next", "start", "-p", String(PORT), "-H", "127.0.0.1"],
    { stdio: "pipe" },
  );

  let chrome;
  try {
    await waitForServer(BASE_URL);
    console.log("Next.js production server ready on", BASE_URL);

    // 1. Run Playwright desktop + mobile + reduced-motion + keyboard tests
    await runNodeScript("./tests/verify.mjs");

    // 2. Launch headless Chromium with remote debugging port for Lighthouse
    const DEBUG_PORT = 9229;
    chrome = await chromium.launch({
      headless: true,
      args: [`--remote-debugging-port=${DEBUG_PORT}`, "--no-sandbox"],
    });

    const desktopLh = await runLighthousePass("desktop", DEBUG_PORT);
    const mobileLh = await runLighthousePass("mobile", DEBUG_PORT);

    const summary = { desktop: desktopLh, mobile: mobileLh };
    writeFileSync(
      "/Users/kevinvasilescu/.gemini/antigravity/brain/b4c23d31-2edb-44a0-bdd9-5b8cfec10dd5/scratch/lighthouse-summary.json",
      JSON.stringify(summary, null, 2),
    );
    console.log("LIGHTHOUSE SUMMARY:", JSON.stringify(summary, null, 2));
  } finally {
    if (chrome) await chrome.close();
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

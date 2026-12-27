import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE_URL = process.env.TEST_URL ?? "http://127.0.0.1:3100";
const SHOT_DIR =
  process.env.SHOT_DIR ??
  "/Users/kevinvasilescu/.gemini/antigravity/brain/b4c23d31-2edb-44a0-bdd9-5b8cfec10dd5/scratch/screenshots";

mkdirSync(SHOT_DIR, { recursive: true });

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const report = {
    desktop: {},
    mobile: {},
    reducedMotion: {},
    consoleErrors: [],
    pageErrors: [],
  };

  try {
    // =========================================================================
    // 1. DESKTOP (1440x900)
    // =========================================================================
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await desktopCtx.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") report.consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      report.pageErrors.push(String(err));
    });

    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(1800);

    // Hero verification
    const heroCanvas = page.locator("#hero canvas");
    const canvasCount = await heroCanvas.count();
    const h1Text = await page.locator("h1").innerText();
    assert(h1Text.toUpperCase().includes("KEVIN"), "H1 includes KEVIN");
    assert(h1Text.toUpperCase().includes("VASILESCU"), "H1 includes VASILESCU");

    await page.mouse.move(720, 420);
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(SHOT_DIR, "hero-desktop.png"),
    });

    const desktopOverflowInitial = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert(!desktopOverflowInitial, "No horizontal overflow on desktop hero");

    report.desktop.canvasMounted = canvasCount > 0;
    report.desktop.h1Text = h1Text.replace(/\n/g, " ");

    // About verification
    await page.locator("#about").scrollIntoViewIfNeeded();
    await page.waitForTimeout(650);
    await page.evaluate(() => window.scrollBy(0, 260));
    await page.waitForTimeout(600);
    const aboutWordOpacities = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".about-word")).map((el) =>
        parseFloat(getComputedStyle(el).opacity),
      ),
    );
    assert(aboutWordOpacities.length > 10, "About words rendered");
    assert(
      aboutWordOpacities.some((o) => o > 0.5),
      "About words light up on scroll",
    );
    await page.screenshot({
      path: path.join(SHOT_DIR, "about-desktop.png"),
    });
    report.desktop.aboutWords = aboutWordOpacities.length;

    // Projects verification
    await page.locator("#projects").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);

    const projectCards = page.locator("#projects article");
    assert((await projectCards.count()) === 4, "4 project cards present");

    const pendingCount = await page
      .locator("#projects", { hasText: "Repository link pending" })
      .count();
    assert(pendingCount >= 1, "Repository link pending present");

    const diagramLabels = await page
      .locator("#projects", { hasText: "ILLUSTRATION ONLY" })
      .count();
    assert(diagramLabels >= 1, "Illustration-only label present");

    // Test pinned horizontal scroll jump + tilt hover
    const jump3 = page.getByRole("button", { name: "Jump to inframe" });
    await jump3.click();
    await page.waitForTimeout(900);
    const card3Box = await projectCards.nth(2).boundingBox();
    if (card3Box) {
      await page.mouse.move(
        card3Box.x + card3Box.width * 0.4,
        card3Box.y + card3Box.height * 0.4,
      );
      await page.waitForTimeout(250);
    }
    await page.screenshot({
      path: path.join(SHOT_DIR, "projects-desktop.png"),
    });
    report.desktop.projectsVerified = 4;

    // Skills Constellation verification
    await page.locator("#skills").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const rustNode = page.locator("#skills button", { hasText: /^Rust$/ });
    const rustBefore = await rustNode.boundingBox();
    assert(rustBefore !== null, "Rust skill node found");
    await page.mouse.move(
      rustBefore.x + rustBefore.width / 2,
      rustBefore.y + rustBefore.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      rustBefore.x + rustBefore.width / 2 + 80,
      rustBefore.y + rustBefore.height / 2 + 50,
      { steps: 8 },
    );
    await page.mouse.up();
    await page.waitForTimeout(200);

    // Filter ML category
    await page.getByRole("tab", { name: /^ML$/i }).click();
    await page.waitForTimeout(750);
    const skillsHeadingOpacity = await page
      .locator("#skills h2 span span")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
    assert(skillsHeadingOpacity > 0.9, "Skills section heading reveals visibly");
    await page.screenshot({
      path: path.join(SHOT_DIR, "skills-desktop.png"),
    });
    await page.getByRole("button", { name: "Reset" }).click();
    await page.waitForTimeout(250);
    report.desktop.skillsDraggedAndFiltered = true;

    // Certifications verification
    await page.locator("#certifications").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const firstCert = page.locator("#certifications .flip-card-trigger").first();
    await firstCert.click();
    await page.waitForTimeout(750);
    const isFlipped = await firstCert.getAttribute("data-flipped");
    assert(isFlipped === "true", "Certification card flips on activation");
    const certsHeadingOpacity = await page
      .locator("#certifications h2 span span")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
    assert(certsHeadingOpacity > 0.9, "Certifications section heading reveals visibly");
    await page.screenshot({
      path: path.join(SHOT_DIR, "certs-desktop.png"),
    });
    report.desktop.certFlipped = true;

    // Contact verification
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const contactText = await page.locator("#contact").innerText();
    assert(
      contactText.includes("linkedin.com/in/kevinvasilescu"),
      "LinkedIn link visible",
    );
    assert(
      contactText.includes("github.com/kevin-vasilescu"),
      "GitHub link visible",
    );
    assert(
      contactText.includes("vasilescukevin@gmail.com"),
      "Email link visible",
    );
    assert(
      contactText.includes("discord.com/users/1421779114037350420"),
      "Discord link visible",
    );

    await page.screenshot({
      path: path.join(SHOT_DIR, "contact-desktop.png"),
    });
    const desktopOverflowEnd = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert(!desktopOverflowEnd, "No horizontal overflow at desktop footer");
    await desktopCtx.close();

    // =========================================================================
    // 2. MOBILE (390x844)
    // =========================================================================
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const mPage = await mobileCtx.newPage();
    mPage.on("console", (msg) => {
      if (msg.type() === "error") report.consoleErrors.push(msg.text());
    });
    mPage.on("pageerror", (err) => {
      report.pageErrors.push(String(err));
    });

    await mPage.goto(BASE_URL, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(1600);
    await mPage.screenshot({
      path: path.join(SHOT_DIR, "hero-mobile.png"),
    });

    const mobileOverflowHero = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert(!mobileOverflowHero, "No horizontal overflow on mobile hero");

    // Open & close mobile menu
    await mPage.getByRole("button", { name: /open navigation menu/i }).click();
    await mPage.waitForTimeout(200);
    assert(
      await mPage.locator("#mobile-nav-drawer").isVisible(),
      "Mobile nav drawer opens",
    );
    await mPage.getByRole("button", { name: /close navigation menu/i }).click();

    await mPage.locator("#projects").scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(500);
    await mPage.screenshot({
      path: path.join(SHOT_DIR, "projects-mobile.png"),
    });

    await mPage.locator("#skills").scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(500);
    await mPage.screenshot({
      path: path.join(SHOT_DIR, "skills-mobile.png"),
    });

    await mPage.locator("#certifications").scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(500);
    const mobileCert = mPage.locator("#certifications .flip-card-trigger").last();
    await mobileCert.tap();
    await mPage.waitForTimeout(700);
    assert(
      (await mobileCert.getAttribute("data-flipped")) === "true",
      "Mobile cert card flips on tap",
    );
    await mPage.screenshot({
      path: path.join(SHOT_DIR, "certs-mobile.png"),
    });

    await mPage.locator("#contact").scrollIntoViewIfNeeded();
    await mPage.waitForTimeout(500);
    await mPage.screenshot({
      path: path.join(SHOT_DIR, "contact-mobile.png"),
    });

    const mobileOverflowEnd = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert(!mobileOverflowEnd, "No horizontal overflow on mobile bottom");
    report.mobile.passed = true;
    await mobileCtx.close();

    // =========================================================================
    // 3. REDUCED MOTION & KEYBOARD NAVIGATION
    // =========================================================================
    const rmCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(BASE_URL, { waitUntil: "networkidle" });
    await rmPage.waitForTimeout(500);

    const rmCanvasCount = await rmPage.locator("#hero canvas").count();
    assert(
      rmCanvasCount === 0,
      "Reduced motion suppresses WebGL canvas in favor of static SVG",
    );

    const rmAboutOpacities = await rmPage.evaluate(() =>
      Array.from(document.querySelectorAll(".about-word")).map((el) =>
        parseFloat(getComputedStyle(el).opacity),
      ),
    );
    assert(
      rmAboutOpacities.every((o) => o === 1),
      "Reduced motion displays all About words at opacity 1 immediately",
    );

    // Keyboard tab test
    await rmPage.keyboard.press("Tab");
    const focusedTag = await rmPage.evaluate(
      () => document.activeElement?.textContent?.trim() ?? "",
    );
    assert(
      focusedTag.toLowerCase().includes("skip"),
      "First Tab focuses Skip to content link",
    );

    report.reducedMotion.passed = true;
    await rmCtx.close();

    assert(
      report.consoleErrors.length === 0,
      `Console errors: ${report.consoleErrors.join(" | ")}`,
    );
    assert(
      report.pageErrors.length === 0,
      `Page errors: ${report.pageErrors.join(" | ")}`,
    );

    console.log("VERIFICATION PASSED:", JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

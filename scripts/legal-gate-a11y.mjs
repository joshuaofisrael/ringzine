import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

const pages = [
  "/",
  "/articles/2026-12-27-good-brothers-departing-mlw-returning-tna-fightful-confirms-won-report-tag-team-champions/",
  "/editorial-policy/",
  "/privacy/",
  "/corrections/",
];

async function scan(base, label) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: "en-US" });
  const out = [];
  for (const path of pages) {
    const page = await context.newPage();
    const url = base + path;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    // dismiss banner so it does not dominate the axe tree if present
    const rej = page.locator("#mtm-consent .rej");
    if (await rej.count()) await rej.click().catch(() => {});
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    out.push({
      url,
      violations: results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        nodes: v.nodes.length,
        targets: v.nodes.slice(0, 5).map((n) => n.target),
      })),
      passes: results.passes.length,
      incomplete: results.incomplete.length,
    });
    await page.close();
  }
  await browser.close();
  return { label, base, pages: out };
}

const report = [];
report.push(await scan("http://127.0.0.1:4173", "local-branch"));
report.push(await scan("https://ringzine.com", "live"));
fs.mkdirSync("legal-gate-evidence", { recursive: true });
fs.writeFileSync("legal-gate-evidence/a11y-axe.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

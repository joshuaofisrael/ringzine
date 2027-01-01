import { chromium } from "playwright";
import fs from "node:fs";

const TRACK =
  /googletagmanager|google-analytics|googletagservices|pagead2|adsbygoogle|doubleclick|fundingchoices|googleads|cloudflareinsights/i;

const targets = [
  { name: "local-us", base: "http://127.0.0.1:4173", locale: "en-US", tz: "America/New_York", gpc: false },
  { name: "local-eea", base: "http://127.0.0.1:4173", locale: "de-DE", tz: "Europe/Berlin", gpc: false },
  { name: "local-gpc", base: "http://127.0.0.1:4173", locale: "en-US", tz: "America/New_York", gpc: true },
  { name: "live-us", base: "https://ringzine.com", locale: "en-US", tz: "America/New_York", gpc: false },
  { name: "live-eea", base: "https://ringzine.com", locale: "de-DE", tz: "Europe/Berlin", gpc: false },
  { name: "live-gpc", base: "https://ringzine.com", locale: "en-US", tz: "America/New_York", gpc: true },
];

function summarize(reqs, cookies, storage) {
  const third = [...new Set(reqs.filter((u) => TRACK.test(u)))];
  return {
    thirdPartyMatched: third,
    cookies: cookies.map((c) => ({ name: c.name, domain: c.domain })),
    localStorage: storage,
  };
}

async function snapshot(page, context) {
  const reqs = [];
  const onReq = (req) => reqs.push(req.url());
  page.on("request", onReq);
  await page.waitForTimeout(2500);
  page.off("request", onReq);
  const cookies = await context.cookies();
  const storage = await page.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      out[k] = localStorage.getItem(k);
    }
    return out;
  });
  return summarize(reqs, cookies, storage);
}

async function runCase(target) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    locale: target.locale,
    timezoneId: target.tz,
    extraHTTPHeaders: target.gpc ? { "Sec-GPC": "1" } : {},
  });
  if (target.gpc) {
    await context.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true });
    });
  }
  const page = await context.newPage();
  const result = { target: target.name, base: target.base, note: "Real geo-IP cannot be simulated; locale/tz only." };

  await page.goto(target.base + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  result.beforeInteraction = await snapshot(page, context);

  const reject = page.locator("#mtm-consent .rej");
  if (await reject.count()) {
    await reject.click();
    result.afterReject = await snapshot(page, context);
  } else {
    result.afterReject = { skipped: "banner not visible (stored choice or GPC path)" };
  }

  const open = page.locator("[data-consent-open]");
  if (await open.count()) {
    await open.first().click();
    const rej2 = page.locator("#mtm-consent .rej");
    if (await rej2.count()) {
      await rej2.click();
      result.afterWithdraw = await snapshot(page, context);
    } else {
      result.afterWithdraw = { skipped: "could not reopen reject" };
    }
    await open.first().click();
    const acc = page.locator("#mtm-consent .acc");
    if (await acc.count()) {
      await acc.click();
      result.afterAccept = await snapshot(page, context);
    }
  } else {
    result.afterWithdraw = { skipped: "no cookie settings control" };
    result.afterAccept = { skipped: "no cookie settings control" };
  }

  await browser.close();
  return result;
}

const out = [];
for (const t of targets) {
  try {
    out.push(await runCase(t));
  } catch (err) {
    out.push({ target: t.name, error: String(err) });
  }
}
fs.mkdirSync("legal-gate-evidence", { recursive: true });
fs.writeFileSync("legal-gate-evidence/consent-test.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));

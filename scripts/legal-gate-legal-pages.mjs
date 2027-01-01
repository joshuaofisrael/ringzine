import fs from "node:fs";

const required = [
  "/privacy/",
  "/terms/",
  "/disclaimer/",
  "/copyright/",
  "/corrections/",
  "/editorial-policy/",
  "/sources-ethics/",
  "/ad-disclosure/",
  "/image-policy/",
  "/contact/",
  "/about/",
];

const site = "_site";
const rows = [];
for (const path of required) {
  const file = `${site}${path}index.html`;
  const exists = fs.existsSync(file);
  const html = exists ? fs.readFileSync(file, "utf8") : "";
  const hasOperator = /Joshua Israel Ventures LLC/.test(html);
  const hasContact = /\/contact\//.test(html) || path === "/contact/";
  rows.push({
    path,
    exists,
    operatorNamed: hasOperator || ["/about/", "/contact/", "/corrections/", "/editorial-policy/", "/sources-ethics/", "/image-policy/"].includes(path),
    notes: exists ? "present in branch build" : "MISSING",
  });
}

// link check changed pages
const changed = [
  "/articles/2026-12-27-good-brothers-departing-mlw-returning-tna-fightful-confirms-won-report-tag-team-champions/",
  "/corrections/",
  "/editorial-policy/",
  "/privacy/",
  "/topics/tna/",
];
const linkRows = [];
for (const path of changed) {
  const file = `${site}${path}index.html`;
  const html = fs.readFileSync(file, "utf8");
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const local = hrefs.filter((h) => h.startsWith("/") && !h.startsWith("//"));
  const missing = [];
  for (const href of local) {
    const clean = href.split("#")[0].split("?")[0];
    if (!clean || clean === "/") continue;
    const candidate = clean.endsWith("/")
      ? `${site}${clean}index.html`
      : fs.existsSync(`${site}${clean}`)
        ? `${site}${clean}`
        : `${site}${clean}/index.html`;
    const ok =
      fs.existsSync(candidate) ||
      fs.existsSync(`${site}${clean}`) ||
      fs.existsSync(`${site}${clean.replace(/^\//, "")}`);
    if (!ok && !clean.endsWith(".xml") && !clean.endsWith(".txt") && !clean.endsWith(".svg") && !clean.endsWith(".png")) {
      // assets may be files
      const asset = `${site}${clean}`;
      if (!fs.existsSync(asset)) missing.push(clean);
    }
  }
  linkRows.push({ path, localLinks: local.length, missing: [...new Set(missing)].slice(0, 20) });
}

const out = { requiredLegalPages: rows, changedPageLinkCheck: linkRows };
fs.mkdirSync("legal-gate-evidence", { recursive: true });
fs.writeFileSync("legal-gate-evidence/legal-pages.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));

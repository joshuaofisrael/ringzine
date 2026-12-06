import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import { isPendingPublication } from "../lib/dates.js";

const root = path.resolve(import.meta.dirname, "..");
const bin = path.join(root, "node_modules", ".bin", "eleventy");
const LEGAL =
  "© 2026 Joshua Israel Ventures LLC. All rights reserved. RingZine is a trade name of Joshua Israel Ventures LLC, a Florida limited liability company.";
const LEGAL_PAGES = ["terms", "privacy", "disclaimer", "ad-disclosure", "copyright"];

function run(args, env) {
  const merged = { ...process.env, ...env };
  delete merged.PUBLISH_CLOCK;
  return spawnSync(bin, args, { cwd: root, encoding: "utf8", env: merged });
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}
function visible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&");
}

test("RingZine production build", { timeout: 120000 }, () => {
  const failed = run(["--output=_site-invalid"], { ELEVENTY_ENV: "production", POSTS_DIR: "test/fixtures/invalid-posts" });
  fs.rmSync(path.join(root, "_site-invalid"), { recursive: true, force: true });
  assert.notEqual(failed.status, 0, "invalid posts must fail the build");
  assert.match(`${failed.stdout}\n${failed.stderr}`, /sources/i);

  fs.rmSync(path.join(root, "_site"), { recursive: true, force: true });
  const prod = run(["--output=_site"], { ELEVENTY_ENV: "production" });
  assert.equal(prod.status, 0, prod.stdout + prod.stderr);

  const out = path.join(root, "_site");
  const read = (f) => fs.readFileSync(path.join(out, f), "utf8");
  assert.equal(read("CNAME").trim(), "ringzine.com");
  assert.doesNotMatch(read("ads.txt"), /pub-5681559774142917/); // AdSense detached 21 Nov 2026 until the account is approved (see seo-central/site-seo-rules.md). Do not re-add.
  assert.match(read("robots.txt"), /User-agent: Mediapartners-Google\r?\nAllow: \//);

  const html = walk(out).filter((f) => f.endsWith(".html"));
  for (const file of html) {
    const rel = path.relative(out, file);
    const src = fs.readFileSync(file, "utf8");
    const text = visible(src);
    const legal = LEGAL_PAGES.some((p) => rel === `${p}/index.html`);
    assert.doesNotMatch(src.replace(/<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-5681559774142917" crossorigin="anonymous"><\/script>/g, ""), /adsbygoogle|pagead2|ca-pub-|ezoic|ezojs/i, `${rel} has ad code beyond the AdSense verification loader`);
    assert.doesNotMatch(src, /EV News|evnewsdesk|electric vehicle/i, `${rel} has EV leftovers`);
    assert.doesNotMatch(text, /[\u2013\u2014]/, `${rel} has a dash in visible copy`);
    assert.doesNotMatch(text, /\bSignal\b/, `${rel} uses Signal`);
    assert.doesNotMatch(text, /\b(London|United Kingdom|England|Britain)\b/, `${rel} names a non US location`);
    if (!legal) assert.doesNotMatch(text, /Joshua|Ventures LLC/, `${rel} shows the owner name`);
    if (legal) assert.ok(text.replace(/\s+/g, " ").includes(LEGAL), `${rel} is missing the legal line`);
    if (!legal) assert.doesNotMatch(text, /©|All rights reserved/, `${rel} has a copyright line`);
    if (src.includes("<head")) {
      assert.match(src, /window\.__mtmGaId\s*=\s*"G-6XNF3J2GZD"/, `${rel} missing GA id`);
      assert.match(src, /\/assets\/js\/consent\.js/, `${rel} missing consent script`);
      assert.doesNotMatch(src, /googletagmanager\.com\/gtag\/js\?id=/, `${rel} loads gtag before consent`);
      assert.match(src, /data-consent-open/, `${rel} missing cookie choices button`);
    }
  }

  const consent = read("assets/js/consent.js");
  for (const needle of ["mtm-consent", "mtm-analytics-consent", '"acc"', '"rej"', "data-consent-open", "denied", "granted"]) {
    assert.ok(consent.includes(needle) || consent.includes(needle.replace(/"/g, "'")), `consent.js missing ${needle}`);
  }

  const contact = read("contact/index.html");
  assert.match(contact, /action="https:\/\/formsubmit\.co\/4497ee41a1200e746e967998473d21da"/);
  assert.match(contact, /name="_next" value="https:\/\/ringzine\.com\/contact\/thanks\/"/);
  assert.ok(fs.existsSync(path.join(out, "contact/thanks/index.html")));

  const privacy = visible(read("privacy/index.html"));
  assert.match(privacy, /Google Analytics 4/);
  assert.match(privacy, /Google AdSense/);
  assert.match(privacy, /third party vendors/);
  assert.match(privacy, /cookies/);
  assert.match(privacy, /https:\/\/adssettings\.google\.com/);
  assert.match(visible(read("terms/index.html")), /Florida/);

  const postsDir = path.join(root, "src/content/posts");
  const posts = fs.readdirSync(postsDir).filter((n) => n.endsWith(".md"));
  assert.ok(posts.length >= 5);
  for (const name of posts) {
    const { data } = matter(fs.readFileSync(path.join(postsDir, name), "utf8"));
    if (data.draft === true) continue;
    const slug = name.replace(/\.md$/, "");
    if (isPendingPublication(data.publishAt)) {
      assert.equal(
        fs.existsSync(path.join(out, `articles/${slug}/index.html`)),
        false,
        `${name} is scheduled and must stay off the production build`,
      );
      assert.doesNotMatch(read("sitemap.xml"), new RegExp(slug));
      assert.doesNotMatch(read("feed.xml"), new RegExp(slug));
      continue;
    }
    const page = read(`articles/${slug}/index.html`);
    const label = data.status === "rumor" ? "Rumor" : "Confirmed";
    assert.match(page, new RegExp(`class="status-label status-${data.status}">${label}<`), `${name} label`);
    for (const s of data.sources) assert.ok(page.includes(s.url.replace(/&/g, "&amp;")) || page.includes(s.url), `${name} source ${s.url}`);
    const ld = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const graph = ld.flatMap((g) => g["@graph"] || [g]);
    const newsroom = graph.find((n) => n["@type"] === "NewsMediaOrganization");
    assert.equal(newsroom.name, "RingZine");
  }

  const nxt = read("articles/2026-11-18-wwe-nxt-results-november-17-2026/index.html");
  const smackdown = read("articles/2026-11-21-wwe-smackdown-results-november-20-2026/index.html");
  assert.match(nxt, /Checked on/);
  assert.match(nxt, /Tables, Ladders and Chairs/);
  assert.match(nxt, /https:\/\/www\.wwe\.com\/shows\/wwenxt\/2026-11-24\/results/);
  assert.doesNotMatch(nxt, /not a later result/);
  assert.match(smackdown, /Checked on/);
  assert.match(smackdown, /Helluva Kick/);
  assert.match(read("articles/2026-11-19-the-rock-survivor-series-houston-30th-anniversary-pat-mcafee/index.html"), /not a later result/);
  assert.match(read("articles/2026-11-20-wrathlander-first-defence-divine-dominion-womens-tag-titles-thanksgiving-eve-dynamite/index.html"), /not a later result/);
  assert.doesNotMatch(read("articles/2026-11-19-mjf-challenges-will-ospreay-title-vs-title-aew-worlds-end/index.html"), /not a later result/);

  for (const gone of [
    "articles/2026-11-18-zilla-fatu-beats-dion-lennox-los-perros-del-mal-darkstate-nxt/index.html",
    "articles/2026-11-18-kelani-jordan-retains-nxt-womens-title-dq-kendal-grey-november-17/index.html",
    "articles/2026-11-21-smackdown-kevin-owens-beats-gunther-sami-zayn-helluva-kick-november-20/index.html",
    "articles/2026-11-21-team-usa-fifth-member-trick-williams-knee-damian-priest-duggan-cody-rhodes-raw-reveal/index.html",
  ]) {
    assert.equal(fs.existsSync(path.join(out, gone)), false, gone);
  }
  const redirects = read("_redirects");
  assert.match(redirects, /\/articles\/2026-11-18-zilla-fatu-beats-dion-lennox-los-perros-del-mal-darkstate-nxt\/ \/articles\/2026-11-18-wwe-nxt-results-november-17-2026\/ 301/);
  assert.match(redirects, /\/articles\/2026-11-21-team-usa-fifth-member-trick-williams-knee-damian-priest-duggan-cody-rhodes-raw-reveal\/ \/articles\/2026-11-21-wwe-smackdown-results-november-20-2026\/ 301/);

  assert.match(read("category/wwe/index.html"), /name="robots" content="index, follow"/);
  assert.match(read("category/aew/index.html"), /name="robots" content="index, follow"/);
  assert.match(read("topics/wwe/index.html"), /name="robots" content="index, follow"/);
  assert.match(read("topics/aew/index.html"), /name="robots" content="index, follow"/);
  const tagPages = walk(path.join(out, "tags")).filter((file) => file.endsWith("index.html"));
  assert.ok(tagPages.length > 10, "expected tag pages");
  for (const file of tagPages) {
    assert.match(fs.readFileSync(file, "utf8"), /noindex, nofollow/, path.relative(out, file));
  }
  assert.doesNotMatch(read("sitemap.xml"), /\/tags\//);
  assert.match(read("sitemap.xml"), /\/category\/wwe\//);
  assert.match(read("sitemap.xml"), /\/topics\/aew\//);
  assert.match(read("feed.xml"), /2026-11-18-wwe-nxt-results-november-17-2026/);
  assert.match(read("atom.xml"), /2026-11-21-wwe-smackdown-results-november-20-2026/);
  assert.doesNotMatch(read("feed.xml"), /zilla-fatu-beats-dion-lennox/);
  assert.match(read("index.html"), /static\.cloudflareinsights\.com\/beacon\.min\.js/);
  assert.match(read("index.html"), /eac63f2b5dbc4539a2d95249baab6472/);
  assert.match(read("articles/2026-11-18-wwe-nxt-results-november-17-2026/index.html"), /static\.cloudflareinsights\.com\/beacon\.min\.js/);
});

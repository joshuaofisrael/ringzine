import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  championships,
  daysHeld,
  isTitleStory,
  titleChanges,
} from "../lib/championships.js";

const root = path.resolve(import.meta.dirname, "..");
const bin = path.join(root, "node_modules", ".bin", "eleventy");

test("championship helpers count days and spot title stories", () => {
  assert.equal(daysHeld("2026-09-11", "2026-12-23"), 103);
  assert.equal(daysHeld("2026-12-19", "2026-12-23"), 4);
  assert.equal(championships.length, 4);
  assert.deepEqual(
    championships.map((belt) => belt.current.holder),
    ["Sami Zayn", "Roman Reigns", "MJF", "Tiffany Stratton"],
  );
  assert.ok(titleChanges.length >= 4);
  assert.equal(
    isTitleStory({
      data: {
        title: "Sami Zayn keeps the Undisputed WWE Championship",
        summary: "A title defense on Raw.",
        tags: ["WWE Raw"],
      },
    }),
    true,
  );
  assert.equal(
    isTitleStory({
      data: {
        title: "A ratings note",
        summary: "Viewership for a weekly show.",
        tags: ["WWE Raw"],
      },
    }),
    false,
  );
});

test("championships hub builds with holders, filter, and share cards", { timeout: 120000 }, () => {
  const outDir = path.join(root, "_site-championships");
  fs.rmSync(outDir, { recursive: true, force: true });
  const prod = spawnSync(bin, ["--output=_site-championships"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ELEVENTY_ENV: "production" },
  });
  assert.equal(prod.status, 0, prod.stdout + prod.stderr);

  const html = fs.readFileSync(path.join(outDir, "championships/index.html"), "utf8");
  assert.match(html, /Sami Zayn/);
  assert.match(html, /Roman Reigns/);
  assert.match(html, /MJF/);
  assert.match(html, /Tiffany Stratton/);
  assert.match(html, /Catch me up since a date/);
  assert.match(html, /id="champ-since"/);
  assert.match(html, /data-share-card="change-aew-2026-12-19"/);
  assert.match(html, /without it/);
  assert.match(html, /\/assets\/js\/championships\.js/);
  assert.doesNotMatch(html, /AI generated/);
  assert.doesNotMatch(html, /adsbygoogle|pagead2|ca-pub-/i);

  const home = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
  assert.match(home, /href="\/championships\/"/);

  const raw = fs.readFileSync(
    path.join(outDir, "articles/2026-10-27-wwe-raw-results-october-26-2026/index.html"),
    "utf8",
  );
  assert.match(raw, /championships hub/);

  fs.rmSync(outDir, { recursive: true, force: true });
});

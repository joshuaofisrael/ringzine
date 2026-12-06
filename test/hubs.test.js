import assert from "node:assert/strict";
import { test } from "node:test";
import { eventHasPassed } from "../lib/dates.js";
import { hubShouldNoindex, isOriginalIntro, MIN_HUB_STORIES } from "../lib/hubs.js";
import site from "../src/_data/site.js";

const DEC6 = Date.parse("2026-12-06T18:00:00Z");

test("category hubs with an original intro and a real story set stay indexable", () => {
  assert.equal(MIN_HUB_STORIES, 3);
  for (const desk of site.categories) {
    assert.equal(isOriginalIntro(desk.description), true, desk.name);
    assert.equal(isOriginalIntro(desk.hubIntro), true, desk.name);
    assert.equal(hubShouldNoindex({ intro: desk.description, storyCount: 34 }), false, desk.name);
    assert.equal(hubShouldNoindex({ intro: desk.hubIntro, storyCount: 3 }), false, desk.name);
    assert.equal(hubShouldNoindex({ intro: desk.hubIntro, storyCount: 2 }), true, `${desk.name} micro set`);
  }
});

test("micro tags and generic tag lists stay noindex", () => {
  const generic = "Published stories tagged NXT Women's Championship.";
  assert.equal(isOriginalIntro(generic), false);
  assert.equal(hubShouldNoindex({ intro: generic, storyCount: 12 }), true);
  assert.equal(hubShouldNoindex({ intro: "", storyCount: 8 }), true);
  const original = "Raw results and roster news from the RingZine desk, each story labelled and sourced.";
  assert.equal(hubShouldNoindex({ intro: original, storyCount: 2 }), true);
  assert.equal(hubShouldNoindex({ intro: original, storyCount: 3 }), false);
  assert.equal(hubShouldNoindex({ intro: original, storyCount: null }), true);
});

test("event dates before today are passed, and later dates are not", () => {
  assert.equal(eventHasPassed("2026-11-28", DEC6), true);
  assert.equal(eventHasPassed("2026-11-25", DEC6), true);
  assert.equal(eventHasPassed("2026-12-06", DEC6), false);
  assert.equal(eventHasPassed("2026-12-19", DEC6), false);
  assert.equal(eventHasPassed("", DEC6), false);
});

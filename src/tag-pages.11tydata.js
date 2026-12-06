import { hubShouldNoindex, tagStoryCount } from "../lib/hubs.js";
import tagHubs from "./_data/tagHubs.js";

function introFor(tag) {
  const hub = tagHubs?.[tag];
  if (hub && typeof hub.intro === "string" && hub.intro.trim()) return hub.intro.trim();
  return tag ? `Published stories tagged ${tag}.` : "";
}

function thin(data) {
  const intro = introFor(data.tag);
  const count = tagStoryCount(data.collections?.publishedPosts, data.tag);
  if (count === null) return true;
  return hubShouldNoindex({ intro, storyCount: count });
}

export default {
  eleventyComputed: {
    title(data) {
      return data.tag || "Tag";
    },
    summary(data) {
      return introFor(data.tag);
    },
    noindex(data) {
      return thin(data);
    },
    sitemapIgnore(data) {
      return thin(data);
    },
  },
};

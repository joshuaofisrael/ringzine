import { categoryStoryCount, hubShouldNoindex } from "../lib/hubs.js";

function noindexFor(data, intro) {
  const count = categoryStoryCount(data.collections?.publishedPosts, data.desk?.name);
  if (count === null) return true;
  return hubShouldNoindex({ intro, storyCount: count });
}

export default {
  eleventyComputed: {
    title(data) {
      return data.desk?.name || "Topic";
    },
    seoTitle(data) {
      return data.desk?.seoTitle || data.desk?.name || "Topic";
    },
    summary(data) {
      return data.desk?.hubIntro || "";
    },
    updatedAt() {
      return "2026-12-06";
    },
    noindex(data) {
      return noindexFor(data, data.desk?.hubIntro || "");
    },
    sitemapIgnore(data) {
      return noindexFor(data, data.desk?.hubIntro || "");
    },
  },
};

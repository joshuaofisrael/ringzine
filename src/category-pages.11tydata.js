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
    summary(data) {
      return data.desk?.description || "";
    },
    noindex(data) {
      return noindexFor(data, data.desk?.description || "");
    },
    sitemapIgnore(data) {
      return noindexFor(data, data.desk?.description || "");
    },
  },
};

// Category and topic hubs stay indexable when they have an original introduction
// and a real story set. Tag pages are micro hubs: noindex unless a future edit
// gives that tag its own introduction and at least MIN_HUB_STORIES published stories.

export const MIN_HUB_STORIES = 3;

const GENERIC_TAG_INTRO = /^Published stories tagged\b/i;

export function isOriginalIntro(intro) {
  const text = String(intro ?? "").replace(/\s+/g, " ").trim();
  if (text.length < 40) return false;
  if (GENERIC_TAG_INTRO.test(text)) return false;
  return true;
}

export function hubShouldNoindex({ intro, storyCount }) {
  const count = Number(storyCount);
  if (!Number.isFinite(count)) return true;
  if (!isOriginalIntro(intro)) return true;
  if (count < MIN_HUB_STORIES) return true;
  return false;
}

export function publishedStoryCount(posts, predicate) {
  if (!Array.isArray(posts)) return null;
  return posts.reduce((total, post) => (predicate(post) ? total + 1 : total), 0);
}

export function categoryStoryCount(posts, name) {
  if (!name) return publishedStoryCount(posts, () => false);
  return publishedStoryCount(
    posts,
    (post) => post?.data?.category === name && post?.data?.draft !== true,
  );
}

export function tagStoryCount(posts, tag) {
  if (!tag) return publishedStoryCount(posts, () => false);
  return publishedStoryCount(posts, (post) => {
    const tags = post?.data?.tags;
    return Array.isArray(tags) && tags.includes(tag) && post?.data?.draft !== true;
  });
}

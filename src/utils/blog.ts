/* Extracts the slug from a blog post path, ignoring language prefixes. */
export const getBlogPostSlug = (path: string): string | undefined => {
  const match = path.match(/\/blog\/([^/?#]+)\/?(?:[?#].*)?$/);

  if (!match || match[1] === "page") {
    return undefined;
  }

  return match[1];
};

const blogPagePattern = /\/page\/(\d+)\/?$/;

/* Removes a trailing /page/N/ segment so pagination can rebuild the base path. */
export const stripBlogPagePath = (path: string): string => path.replace(blogPagePattern, "/");

/* Reads the page number from a /blog/page/N/ path. */
export const getBlogPageFromPath = (path: string): number | undefined => {
  const match = path.match(blogPagePattern);

  return match ? Number.parseInt(match[1], 10) : undefined;
};

/* ---- Search ---- */

export interface BlogSearchTranslation {
  title: string;
  description: string;
  body?: string;
}

export interface BlogSearchRecord {
  slug: string;
  date: string;
  tags: string[];
  translations: {
    en: BlogSearchTranslation;
    pt: BlogSearchTranslation;
  };
}

export interface BlogSearchIndex {
  version: number;
  posts: BlogSearchRecord[];
}

export interface BlogSearchEntry {
  slug: string;
  title: string;
  description: string;
  tags: readonly string[];
  body?: string;
}

const normalizeSearchText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const scoreSearchEntry = (
  entry: BlogSearchEntry,
  tokens: string[],
  phrase: string,
): number | null => {
  const title = normalizeSearchText(entry.title);
  const description = normalizeSearchText(entry.description);
  const body = normalizeSearchText(entry.body ?? "");
  const tags = entry.tags.map(normalizeSearchText);

  let score = 0;

  for (const token of tokens) {
    const inTitle = title.includes(token);
    const inDescription = description.includes(token);
    const inBody = body.includes(token);
    const inTags = tags.some((tag) => tag.includes(token));

    if (!inTitle && !inDescription && !inBody && !inTags) {
      return null;
    }

    if (title === token) {
      score += 40;
    } else if (title.startsWith(token)) {
      score += 24;
    } else if (inTitle) {
      score += 16;
    }

    if (tags.some((tag) => tag === token)) {
      score += 12;
    } else if (inTags) {
      score += 8;
    }

    if (inDescription) {
      score += 4;
    }

    if (inBody) {
      score += 2;
    }
  }

  if (title === phrase) {
    score += 80;
  } else if (title.includes(phrase)) {
    score += 20;
  } else if (body.includes(phrase)) {
    score += 6;
  }

  return score;
};

/* Ranks posts by relevance. Equal scores keep the incoming order, so the
   active tag filter and sort order still decide the ties. */
export const searchBlogPosts = <T extends BlogSearchEntry>(
  posts: readonly T[],
  query: string,
): T[] => {
  const phrase = normalizeSearchText(query).trim();
  const tokens = phrase.split(/\s+/).filter(Boolean);

  if (tokens.length === 0) {
    return [...posts];
  }

  const scored: Array<{ post: T; score: number }> = [];

  for (const post of posts) {
    const score = scoreSearchEntry(post, tokens, phrase);

    if (score !== null) {
      scored.push({ post, score });
    }
  }

  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.post);
};

/* ---- Related posts ---- */

export interface RelatedPost {
  slug: string;
  date: string;
  tags: readonly string[];
}

/* Scores candidates by shared tags, then breaks ties by newest date and slug.
   The default limit is the three cards that fit the related-posts row. */
export const getRelatedPosts = <T extends RelatedPost>(
  post: RelatedPost,
  posts: readonly T[],
  limit = 3,
): T[] => {
  if (limit <= 0) {
    return [];
  }

  const tags = new Set(post.tags);
  const scored = posts
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => ({
      candidate,
      sharedTags: candidate.tags.filter((tag) => tags.has(tag)).length,
    }))
    .filter(({ sharedTags }) => sharedTags > 0);

  return scored
    .sort((a, b) => {
      if (a.sharedTags !== b.sharedTags) {
        return b.sharedTags - a.sharedTags;
      }

      if (a.candidate.date !== b.candidate.date) {
        return a.candidate.date > b.candidate.date ? -1 : 1;
      }

      return a.candidate.slug.localeCompare(b.candidate.slug);
    })
    .slice(0, limit)
    .map(({ candidate }) => candidate);
};

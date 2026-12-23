import type { BlogSearchIndex, BlogSearchRecord } from "@/utils/blog";

const SEARCH_INDEX_URL = `${import.meta.env.BASE_URL}blog-search.json`;

let pendingIndex: Promise<BlogSearchRecord[]> | null = null;

/* The index is a build artifact fetched on first use and shared by every
   search field on the page. A failed request clears the cache so a later
   focus can try again. */
export const loadBlogSearchIndex = (): Promise<BlogSearchRecord[]> => {
  if (pendingIndex) {
    return pendingIndex;
  }

  pendingIndex = fetch(SEARCH_INDEX_URL, { headers: { Accept: "application/json" } })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Search index request failed: ${response.status}`);
      }

      return response.json() as Promise<BlogSearchIndex>;
    })
    .then((index) => index.posts)
    .catch((error: unknown) => {
      pendingIndex = null;
      throw error;
    });

  return pendingIndex;
};

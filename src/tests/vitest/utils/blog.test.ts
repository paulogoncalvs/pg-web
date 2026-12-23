import {
  getBlogPageFromPath,
  getBlogPostSlug,
  getRelatedPosts,
  searchBlogPosts,
  stripBlogPagePath,
} from "@/utils/blog";

describe("[UTILS] blog paths", () => {
  it("extracts the post slug", () => {
    expect(getBlogPostSlug("/blog/one-visual-language/")).toBe("one-visual-language");
    expect(getBlogPostSlug("/pt/blog/one-visual-language/")).toBe("one-visual-language");
    expect(getBlogPostSlug("/blog/one-visual-language?tag=frontend")).toBe("one-visual-language");
    expect(getBlogPostSlug("/blog/page/2/")).toBeUndefined();
    expect(getBlogPostSlug("/blog/")).toBeUndefined();
  });

  it("reads the page number from a blog path", () => {
    expect(getBlogPageFromPath("/blog/page/2/")).toBe(2);
    expect(getBlogPageFromPath("/pt/blog/page/3/")).toBe(3);
    expect(getBlogPageFromPath("/blog/one-visual-language/")).toBeUndefined();
  });

  it("strips the page segment from a blog path", () => {
    expect(stripBlogPagePath("/blog/page/2/")).toBe("/blog/");
    expect(stripBlogPagePath("/pt/blog/page/3/")).toBe("/pt/blog/");
    expect(stripBlogPagePath("/blog/")).toBe("/blog/");
  });
});

const searchPosts = [
  {
    slug: "static-search",
    title: "Static Search for a Preact Blog",
    description: "A build-time index with no backend.",
    tags: ["frontend", "performance"],
    body: "The build rasterizes social cards with Resvg and emits a JSON index.",
  },
  {
    slug: "related-posts",
    title: "Related Posts from Shared Tags",
    description: "Deterministic recommendations.",
    tags: ["architecture", "frontend"],
  },
  {
    slug: "performance-budget",
    title: "A Performance Budget",
    description: "Measuring what ships.",
    tags: ["performance"],
  },
  {
    slug: "pesquisa-estatica",
    title: "Pesquisa estática",
    description: "Um índice sem backend.",
    tags: ["arquitetura"],
  },
];

describe("[UTILS] blog search", () => {
  it("returns every post, in order, for an empty query", () => {
    expect(searchBlogPosts(searchPosts, "   ").map((post) => post.slug)).toEqual(
      searchPosts.map((post) => post.slug),
    );
  });

  it("ranks a title phrase before looser matches", () => {
    expect(searchBlogPosts(searchPosts, "static search")[0]?.slug).toBe("static-search");
  });

  it("ignores accents and case", () => {
    expect(searchBlogPosts(searchPosts, "ESTATICA").map((post) => post.slug)).toEqual([
      "pesquisa-estatica",
    ]);
  });

  it("matches body text without outranking titles", () => {
    expect(searchBlogPosts(searchPosts, "rasterizes").map((post) => post.slug)).toEqual([
      "static-search",
    ]);
    expect(searchBlogPosts(searchPosts, "static search")[0]?.slug).toBe("static-search");
  });

  it("requires every token to match in the same post", () => {
    expect(searchBlogPosts(searchPosts, "static budget")).toEqual([]);
  });

  it("matches tags", () => {
    expect(searchBlogPosts(searchPosts, "performance").map((post) => post.slug)).toEqual([
      "performance-budget",
      "static-search",
    ]);
  });

  it("keeps the incoming order for equal scores", () => {
    const tied = [
      { slug: "first", title: "One", description: "", tags: ["ai"] },
      { slug: "second", title: "Two", description: "", tags: ["ai"] },
    ];

    expect(searchBlogPosts(tied, "ai").map((post) => post.slug)).toEqual(["first", "second"]);
  });

  it("returns nothing when a token is missing", () => {
    expect(searchBlogPosts(searchPosts, "static newsletter")).toEqual([]);
  });
});

const relatedCandidates = [
  { slug: "current", date: "2026-03-01", tags: ["frontend", "architecture", "performance"] },
  { slug: "all-three", date: "2026-01-01", tags: ["frontend", "architecture", "performance"] },
  { slug: "two-new", date: "2026-02-01", tags: ["frontend", "architecture"] },
  { slug: "two-old", date: "2026-01-15", tags: ["frontend", "architecture"] },
  { slug: "one", date: "2026-02-15", tags: ["performance"] },
  { slug: "none", date: "2026-02-20", tags: ["ai"] },
];

describe("[UTILS] related posts", () => {
  const current = relatedCandidates[0];

  it("ranks by shared tags, then newest, and caps the result", () => {
    expect(getRelatedPosts(current, relatedCandidates).map((post) => post.slug)).toEqual([
      "all-three",
      "two-new",
      "two-old",
    ]);
  });

  it("accepts a smaller limit", () => {
    expect(getRelatedPosts(current, relatedCandidates, 2).map((post) => post.slug)).toEqual([
      "all-three",
      "two-new",
    ]);
  });

  it("excludes the current post and posts without shared tags", () => {
    const related = getRelatedPosts(current, relatedCandidates).map((post) => post.slug);

    expect(related).not.toContain("current");
    expect(related).not.toContain("none");
  });

  it("breaks equal scores by slug when dates match", () => {
    const sameDate = [
      { slug: "b-post", date: "2026-01-01", tags: ["frontend"] },
      { slug: "a-post", date: "2026-01-01", tags: ["frontend"] },
    ];

    expect(
      getRelatedPosts({ slug: "current", date: "2026-01-02", tags: ["frontend"] }, sameDate).map(
        (post) => post.slug,
      ),
    ).toEqual(["a-post", "b-post"]);
  });
});

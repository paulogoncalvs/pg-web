import { render } from "preact";
import { act } from "preact/test-utils";

import en from "@/config/i18n/en";
import { setTranslations } from "@/modules/i18n";
import BlogPost from "@/pages/Blog/BlogPost";
import { blogPostLoaders, preloadBlogPost } from "@/pages/Blog/posts";

describe("[PAGE] BlogPost lazy loading", () => {
  it("shows an accessible error when the post chunk fails to load", async () => {
    setTranslations({ en });
    blogPostLoaders["one-visual-language"] = () => Promise.reject(new Error("network"));

    const container = document.createElement("div");
    document.body.appendChild(container);

    await act(async () => {
      render(<BlogPost path="/blog/one-visual-language/" />, container);
    });
    await act(async () => {
      await Promise.resolve();
    });

    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toBe(en.blog_post_load_error);

    await act(async () => {
      render(null, container);
    });
    container.remove();
  });

  it("swaps directly between cached posts without a stale render", async () => {
    setTranslations({ en });
    await preloadBlogPost("mdx-preact-blog");
    await preloadBlogPost("deepseek-v4-1-flash-design-pass");

    const container = document.createElement("div");
    document.body.appendChild(container);

    render(<BlogPost path="/blog/mdx-preact-blog/" />, container);
    expect(container.textContent).toContain("Why MDX?");

    render(<BlogPost path="/blog/deepseek-v4-1-flash-design-pass/" />, container);
    expect(container.textContent).toContain("The brief");
    expect(container.textContent).not.toContain("Why MDX?");

    await act(async () => {
      render(null, container);
    });
    container.remove();
  });
});

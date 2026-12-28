import { HtmlTemplate } from "@/vite/templates/html";
import { strScript } from "@/vite/templates/html/scripts";
import { escapeHtml, serializeJson } from "@/vite/utils/html";
import { renderLinks, renderMetas } from "@/vite/utils/meta";

describe("[VITE] HTML escaping", () => {
  it("escapes the five HTML-sensitive characters", () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;",
    );
  });

  it("escapes meta and link attribute values", () => {
    expect(renderMetas([{ attributes: { name: "description", content: 'A & "B" <C>' } }])).toBe(
      '<meta name="description" content="A &amp; &quot;B&quot; &lt;C&gt;">',
    );

    expect(
      renderLinks([{ attributes: { rel: "alternate", href: "https://example.com/?a=1&b=2" } }]),
    ).toBe('<link rel="alternate" href="https://example.com/?a=1&amp;b=2">');
  });

  it("serializes inline JSON without closing script tags", () => {
    expect(serializeJson({ value: "</script>\u2028\u2029&" })).toBe(
      '{"value":"\\u003c/script>\\u2028\\u2029&"}',
    );

    const script = strScript({ url: "/</script><script>alert(1)</script>" });

    expect(script).not.toContain("</script>");
    expect(script).toContain("\\u003c/script>");
  });

  it("escapes the title, language and structured data in the HTML template", () => {
    const html = HtmlTemplate({
      title: 'A < B & "C"',
      lang: 'en" data-test="x',
      store: { url: "/blog/" },
      metas: '<meta name="description" content="test">',
      links: '<link rel="canonical" href="https://example.com/">',
      structuredData: {
        "@context": "https://schema.org",
        "@graph": [{ "@type": "Thing", name: "</script><script>alert(1)</script>" }],
      },
      appHtml: "<main>app</main>",
    });

    expect(html).toContain(`<title>A &lt; B &amp; &quot;C&quot;</title>`);
    expect(html).toContain(`<html lang="en&quot; data-test=&quot;x">`);
    expect(html).toContain("\\u003c/script>");
    expect(html).not.toContain('{"@type":"Thing","name":"</script>');
  });
});

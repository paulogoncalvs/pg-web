import { buildStructuredData } from "@/config/global/schema";
import { Language } from "@/modules/language";

const getBreadcrumbItems = (lang: Language, url: string) => {
  const data = buildStructuredData({
    view: "BlogPost",
    url,
    lang,
    title: "Post title",
    description: "Post description",
  });
  const breadcrumb = data["@graph"].find((node) => node["@type"] === "BreadcrumbList");

  return breadcrumb?.["itemListElement"] as Array<{ item: string; name: string }>;
};

describe("[CONFIG] structured data", () => {
  it("uses localized home and blog breadcrumb URLs", () => {
    const english = getBreadcrumbItems(Language.en, "/blog/one-visual-language/");
    expect(english.map((item) => item.item)).toEqual([
      "https://www.paulogoncalves.dev/",
      "https://www.paulogoncalves.dev/blog/",
      "https://www.paulogoncalves.dev/blog/one-visual-language/",
    ]);
    expect(english[0]?.name).toBe("Home");

    const portuguese = getBreadcrumbItems(Language.pt, "/pt/blog/one-visual-language/");
    expect(portuguese.map((item) => item.item)).toEqual([
      "https://www.paulogoncalves.dev/pt/",
      "https://www.paulogoncalves.dev/pt/blog/",
      "https://www.paulogoncalves.dev/pt/blog/one-visual-language/",
    ]);
    expect(portuguese[0]?.name).toBe("Início");
  });
});

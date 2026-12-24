interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const HEADING_TAGS = new Set(["h2", "h3"]);

const slugify = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";

const textContent = (node: HastNode): string => {
  if (node.type === "text") {
    return node.value ?? "";
  }

  return (node.children ?? []).map(textContent).join("");
};

/* Adds stable heading ids and permalink anchors to MDX posts. Both the
   client bundle and SSG use this plugin, so anchors exist before hydration. */
export const rehypeHeadingAnchors = () => (tree: HastNode) => {
  const used = new Set<string>();

  const visit = (node: HastNode): void => {
    if (node.tagName && HEADING_TAGS.has(node.tagName)) {
      const text = textContent(node).trim();
      const existing = node.properties?.id;

      let id =
        typeof existing === "string" && existing.length > 0 ? existing : slugify(text || "section");
      let duplicate = 2;

      while (used.has(id)) {
        id = `${slugify(text || "section")}-${duplicate}`;
        duplicate += 1;
      }
      used.add(id);

      node.properties = { ...node.properties, id };
      node.children = [
        ...(node.children ?? []),
        {
          type: "element",
          tagName: "a",
          properties: {
            className: ["heading-anchor"],
            href: `#${id}`,
            "aria-label": `Link to section: ${text}`,
          },
          children: [{ type: "text", value: "#" }],
        },
      ];
    }

    for (const child of node.children ?? []) {
      visit(child);
    }
  };

  visit(tree);
};

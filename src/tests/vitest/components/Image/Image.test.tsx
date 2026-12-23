import { render } from "preact-render-to-string";

import { Image } from "@/components/Image";

describe("[COMPONENT] Image", () => {
  it("renders a real source for lazy images in server HTML", () => {
    const html = render(
      <Image src="/assets/img/company.png" alt="Company" width={240} height={120} />,
    );

    expect(html).toContain('src="/assets/img/company.png"');
    expect(html).not.toContain("data:image");
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('width="240"');
    expect(html).toContain('height="120"');
    expect(html).toContain('alt="Company"');
  });

  it("loads above-the-fold images eagerly", () => {
    const html = render(<Image src="/assets/img/portrait.jpeg" lazy={false} />);

    expect(html).toContain('loading="eager"');
  });

  it("forwards responsive image attributes", () => {
    const html = render(
      <Image
        src="/assets/img/portrait-400.jpeg"
        srcset="/assets/img/portrait-240.jpeg 1x, /assets/img/portrait-400.jpeg 2x"
        sizes="240px"
        width={240}
        height={240}
      />,
    );

    expect(html).toContain(
      'srcset="/assets/img/portrait-240.jpeg 1x, /assets/img/portrait-400.jpeg 2x"',
    );
    expect(html).toContain('sizes="240px"');
  });
});

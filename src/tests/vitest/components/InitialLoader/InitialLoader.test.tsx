import { render } from "preact-render-to-string";

import { InitialLoader } from "@/components/InitialLoader";
import en from "@/config/i18n/en";
import { setTranslations } from "@/modules/i18n";

setTranslations({ en });

describe("[COMPONENT] InitialLoader", () => {
  it("renders the boot loader with the loading status", () => {
    const html = render(<InitialLoader />);

    expect(html).toContain('id="initial-loader"');
    expect(html).toContain('role="status"');
    expect(html).toContain("Loading content...");
  });
});

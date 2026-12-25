import { render } from "preact-render-to-string";

import { CookieConsentBar } from "@/components/CookieConsentBar";
import en from "@/config/i18n/en";
import { setTranslations } from "@/modules/i18n";

setTranslations({ en });

describe("[COMPONENT] CookieConsentBar", () => {
  it("renders the consent prompt in the initial HTML", () => {
    const html = render(<CookieConsentBar />);

    expect(html).toContain('role="alert"');
    expect(html).toContain("cookie-consent-bar");
    expect(html).toContain("This site uses cookies to analyze traffic.");
    expect(html).toContain("Reject");
    expect(html).toContain("Accept");
  });
});

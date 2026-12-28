import { render } from "preact";
import { act } from "preact/test-utils";

import { Overlay } from "@/components/Overlay";

describe("[COMPONENT] Overlay", () => {
  it("keeps the body lock while another overlay is open and cleans up on unmount", async () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    document.body.append(first, second);

    await act(() => {
      render(
        <Overlay isOpen>
          <span />
        </Overlay>,
        first,
      );
    });
    await act(() => {
      render(
        <Overlay isOpen>
          <span />
        </Overlay>,
        second,
      );
    });
    expect(document.body.classList.contains("show-overlay")).toBe(true);

    await act(() => {
      render(
        <Overlay isOpen={false}>
          <span />
        </Overlay>,
        first,
      );
    });
    expect(document.body.classList.contains("show-overlay")).toBe(true);

    await act(() => {
      render(null, second);
    });
    expect(document.body.classList.contains("show-overlay")).toBe(false);

    await act(() => {
      render(null, first);
    });
    first.remove();
    second.remove();
  });
});

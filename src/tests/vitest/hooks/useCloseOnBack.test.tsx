import { render } from "preact";
import { act } from "preact/test-utils";

import { useCloseOnBack } from "@/hooks/useCloseOnBack";

interface ProbeProps {
  isOpen: boolean;
  onClose: () => void;
}

const Probe = ({ isOpen, onClose }: ProbeProps) => {
  useCloseOnBack(isOpen, onClose);
  return null;
};

describe("[HOOK] useCloseOnBack", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    window.history.replaceState(null, "", "/");
  });

  afterEach(async () => {
    await act(() => {
      render(null, container);
    });
    container.remove();
    vi.restoreAllMocks();
    window.history.replaceState(null, "", "/");
  });

  it("does not push another entry when the callback identity changes", async () => {
    const firstClose = vi.fn();
    const oldLength = window.history.length;

    await act(() => {
      render(<Probe isOpen onClose={firstClose} />, container);
    });
    expect(window.history.length).toBe(oldLength + 1);

    const latestClose = vi.fn();
    await act(() => {
      render(<Probe isOpen onClose={latestClose} />, container);
    });
    expect(window.history.length).toBe(oldLength + 1);

    await act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(firstClose).not.toHaveBeenCalled();
    expect(latestClose).toHaveBeenCalledTimes(1);
  });

  it("steps back out of the sentinel entry when closed without navigation", async () => {
    const close = vi.fn();
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});

    await act(() => {
      render(<Probe isOpen onClose={close} />, container);
    });
    await act(() => {
      render(<Probe isOpen={false} onClose={close} />, container);
    });

    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it("leaves history alone when navigation replaced the sentinel entry", async () => {
    const close = vi.fn();
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});

    await act(() => {
      render(<Probe isOpen onClose={close} />, container);
    });

    window.history.replaceState(null, "", "/next");

    await act(() => {
      render(null, container);
    });

    expect(backSpy).not.toHaveBeenCalled();
    expect(window.history.state).toBeNull();

    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(close).not.toHaveBeenCalled();
  });
});

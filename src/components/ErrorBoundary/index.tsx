import type { ComponentChildren, FunctionalComponent, JSX } from "preact";

import { Component, type ErrorInfo } from "preact";

import { useTranslate } from "@/modules/i18n";

export const ErrorContent: FunctionalComponent = () => {
  const { t } = useTranslate();
  return (
    <div
      class="section-shell flex min-h-[50vh] flex-col items-center justify-center gap-4 py-20 text-center"
      role="alert"
    >
      <h1 class="text-2xl font-bold">{t("error_boundary_title")}</h1>
      <p class="muted-copy">{t("error_boundary_description")}</p>
    </div>
  );
};

interface ErrorBoundaryProps {
  children?: ComponentChildren;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: Readonly<ErrorBoundaryState> = { hasError: false };

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("[ErrorBoundary] Caught error:", error, errorInfo);
    this.setState({ hasError: true });
  }

  render(): JSX.Element | ComponentChildren {
    if (this.state.hasError) {
      return <ErrorContent />;
    }

    return this.props.children;
  }
}

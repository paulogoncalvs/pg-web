import type { MetricType } from "web-vitals";

import { getGtag, trackEvent } from "@/modules/tracking/ga4";

export const sendToGoogleAnalytics = ({
  name,
  delta,
  value,
  id,
}: {
  name: string;
  delta: number;
  value: number;
  id: string;
}): void =>
  trackEvent(name, {
    value: delta, // Built-in GA4 metric, can be summed
    metric_id: id, // Custom param to aggregate events
    metric_value: value, // Optional
    metric_delta: delta, // Optional
    // Add other optional/debug params here
    // Metric_rating: 'good' | 'ni' | 'poor',
    // Debug_info: '...',
  });

let webVitalsStarted = false;

export const reportWebVitals = (onPerfEntry?: (metric: MetricType) => void): void => {
  if (typeof onPerfEntry !== "function" || webVitalsStarted) {
    return;
  }

  webVitalsStarted = true;

  void import("web-vitals")
    .then(({ onCLS, onINP, onFCP, onLCP, onTTFB }) => {
      onCLS(onPerfEntry);
      onINP(onPerfEntry);
      onFCP(onPerfEntry);
      onLCP(onPerfEntry);
      onTTFB(onPerfEntry);
    })
    .catch(() => {
      webVitalsStarted = false;
    });
};

export const reportWebVitalsToGA = (): void => {
  if (getGtag()) {
    reportWebVitals(sendToGoogleAnalytics);
  }
};

/// <reference types="react-scripts" />

interface Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  trackLead?: (leadSource?: string) => void;
}
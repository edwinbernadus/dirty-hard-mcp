'use client';

import posthog from 'posthog-js';

let initialized = false;

export function initPostHog() {
  if (typeof window === 'undefined' || initialized) return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    capture_pageview: true,
  });
  initialized = true;
}

export function trackEvent(name, props = {}) {
  if (typeof window === 'undefined') return;
  initPostHog();
  if (!initialized) return;
  posthog.capture(name, props);
}

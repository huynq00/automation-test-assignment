import type { BrowserContext } from '@playwright/test';

/**
 * automationexercise.com serves Google ads. They cause the two most common
 * sources of flakiness on this site:
 *   1. full-screen "vignette" interstitials (URL gets `#google_vignette`)
 *      that swallow clicks, and
 *   2. iframes that load late and shift the layout under the cursor.
 *
 * Ads are not part of the system under test, so we abort those requests at the
 * network layer. This is more robust than trying to close popups in each test.
 */
const AD_HOST_PATTERN =
  /(googlesyndication|doubleclick|googleadservices|adservice\.google|google-analytics|googletagmanager|fundingchoicesmessages|adtrafficquality|amazon-adsystem|criteo|taboola|outbrain)\./i;

export async function blockAds(context: BrowserContext): Promise<void> {
  await context.route(AD_HOST_PATTERN, (route) => route.abort());
}

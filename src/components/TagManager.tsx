import { GoogleTagManager } from "@next/third-parties/google";
import Script from "next/script";
import { GOOGLE_TAG_MANAGER_ID } from "@/lib/site";
import WebVitals from "./WebVitals";

// The European Economic Area, the UK and Switzerland, where cookies need a yes first
const NO_COOKIE_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV",
  "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

const consent = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
  region: NO_COOKIE_REGIONS,
};

// Google reads the arguments object itself, so this can't be a plain array
const consentScript = `window.dataLayer = window.dataLayer || [];
(function () { dataLayer.push(arguments); })("consent", "default", ${JSON.stringify(consent)});`;

// Counts visits on the live site
export default function TagManager() {
  if (process.env.NODE_ENV !== "production") return null;

  return (
    <>
      <Script id="consent-default" dangerouslySetInnerHTML={{ __html: consentScript }} />
      <GoogleTagManager gtmId={GOOGLE_TAG_MANAGER_ID} />
      <WebVitals />
    </>
  );
}

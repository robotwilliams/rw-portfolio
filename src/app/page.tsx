import JsonLd from "@/components/JsonLd";
import { SITE_URL, SOCIAL_LINKS } from "@/lib/site";

// The layout draws the desktop and its windows
export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@type": "WebSite",
          name: "Robot Williams",
          alternateName: "Rob Williams",
          url: `${SITE_URL}/`,
        }}
      />
      <JsonLd
        data={{
          "@type": "Person",
          name: "Rob Williams",
          alternateName: "Robot Williams",
          jobTitle: "Web Designer and Frontend Developer",
          workLocation: { "@type": "Place", name: "Seattle, Washington" },
          url: `${SITE_URL}/`,
          sameAs: SOCIAL_LINKS.map(({ url }) => url),
        }}
      />
    </>
  );
}

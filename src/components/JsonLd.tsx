// Facts for search engines, in the schema.org format
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Keeps a stray tag in the content from closing the script
        __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replaceAll("<", "\\u003c"),
      }}
    />
  );
}

import type { StructuredDataProps } from './StructuredData.types';

/** A page's schema.org data, for search engines and AI assistants. It shows nothing. */
export const StructuredData = function StructuredData({
  json,
}: StructuredDataProps) {
  return (
    <script
      // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml, @typescript-eslint/naming-convention -- JSON-LD has no other form, `__html` is React's name, and serializeStructuredData escapes `<`; TODO: drop it if React gets a safe way to write JSON
      dangerouslySetInnerHTML={{ __html: json }}
      type="application/ld+json"
    />
  );
};

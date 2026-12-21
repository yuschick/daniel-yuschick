/** A font file, which Turbopack serves and imports as its URL. */
declare module '*.woff2' {
  const url: string;

  export = url;
}

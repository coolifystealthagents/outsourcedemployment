// Registry merge shim for dated batch records consumed by app/data.ts.
// Saved-publish requires the upstream cast name HelpdeskBlogPost for this import pattern.
declare global {
  interface HelpdeskBlogPost {
    slug: string;
    title: string;
    excerpt: string;
    minutes?: number;
    [key: string]: unknown;
  }
}

export {};

import { APP_NAME } from "@/config/app";

/** Per-route head metadata: unique title/description plus OG and Twitter tags. */
export function pageHead(title: string, description: string, opts: { noindex?: boolean } = {}) {
  const fullTitle = `${title} | ${APP_NAME}`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(opts.noindex ? [{ name: "robots", content: "noindex" }] : []),
    ],
  };
}

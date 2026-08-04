import type { NextConfig } from "next";
import withMDX from "@next/mdx";
// import rehypeAutolinkHeadings from "rehype-autolink-headings";
// import rehypeSlug from "rehype-slug";

const mdx = withMDX({
  extension: /\.mdx?$/,
  // options: {
  //   rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings],
  // },
});
const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"], // Enable MDX alongside TS/TSX
  // lib/assets.ts reads public/ with a dynamic subdir, which the file tracer
  // can't resolve — so it drags all ~1GB of public/ into the serverless bundle
  // and blows past Netlify's function upload limit. Those reads only happen at
  // build time (/ is prerendered); public/ is served from the CDN at runtime.
  outputFileTracingExcludes: {
    "*": ["public/**"],
  },
  images: {
    domains: ["images.unsplash.com"],
  },
  /**
   * Feed aliases. `/blog/index.xml` was advertised by the site's own
   * autodiscovery tag for a long time and 404'd — anyone who subscribed
   * during that period has it saved in their reader, so it has to keep
   * resolving even though the tag now points at the real route.
   * The rest are the paths readers and aggregators try by convention.
   */
  async redirects() {
    const rss = "/posts/rss.xml";
    return [
      { source: "/blog/index.xml", destination: rss, permanent: true },
      { source: "/index.xml", destination: rss, permanent: true },
      { source: "/feed", destination: rss, permanent: true },
      { source: "/feed.xml", destination: rss, permanent: true },
      { source: "/rss", destination: rss, permanent: true },
      { source: "/rss.xml", destination: rss, permanent: true },
      { source: "/atom.xml", destination: "/posts/atom.xml", permanent: true },
      { source: "/feed.json", destination: "/posts.json", permanent: true },
    ];
  },
  experimental: {
    mdxRs: true,
  },
};

export default mdx(nextConfig);

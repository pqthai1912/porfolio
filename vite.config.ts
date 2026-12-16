import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: "/porfolio/",
  plugins: [
    react(),
    {
      name: "inline-portfolio-styles",
      apply: "build",
      transformIndexHtml: {
        order: "post",
        handler(html, { bundle }) {
          // Keep the page styled even if the stylesheet request fails or
          // GitHub Pages switches releases between the HTML and CSS requests.
          const result = html.replace(
            /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
            (_, href: string) => {
              const asset = bundle?.[href.slice("/porfolio/".length)];
              if (asset?.type !== "asset" || typeof asset.source !== "string")
                throw new Error(`Missing compiled stylesheet: ${href}`);
              return `<style data-portfolio>\n${asset.source}\n</style>`;
            },
          );
          if (result === html || result.includes('rel="stylesheet"'))
            throw new Error("Expected inline portfolio CSS in the built HTML");
          return result;
        },
      },
    },
  ],
});

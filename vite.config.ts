import path from "path";
import { fileURLToPath } from "url";
import { createHash } from "node:crypto";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function inlineCsp(source: string, tag: "script" | "style") {
  const hashes = Array.from(source.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi")))
    .map((match) => match[1] ?? "")
    .filter(Boolean)
    .map((content) => `'sha256-${createHash("sha256").update(content).digest("base64")}'`);
  return Array.from(new Set(hashes)).join(" ");
}

function securityPolicyPlugin(): Plugin {
  return {
    name: "abujashortlets-security-policy",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const htmlAsset = bundle["index.html"];
      if (!htmlAsset || htmlAsset.type !== "asset") return;

      const html = String(htmlAsset.source);
      const scripts = inlineCsp(html, "script");
      const styles = inlineCsp(html, "style");
      const scriptSrc = ["'self'", scripts].filter(Boolean).join(" ");
      const styleSrc = ["'self'", "https://fonts.googleapis.com", styles].filter(Boolean).join(" ");
      const policy = [
        "default-src 'self'",
        `script-src ${scriptSrc}`,
        `style-src ${styleSrc}`,
        "style-src-attr 'none'",
        "img-src 'self' data: blob: https://images.pexels.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests",
      ].join("; ");

      const rawSiteUrl = process.env.SITE_URL?.trim();
      let siteUrl: string | null = null;
      if (rawSiteUrl) {
        try {
          const parsed = new URL(rawSiteUrl);
          if (parsed.protocol === "https:" && !parsed.search && !parsed.hash) {
            siteUrl = parsed.toString().replace(/\/+$/, "");
          }
        } catch {
          this.warn("SITE_URL is not a valid HTTPS URL; skipping canonical and sitemap output.");
        }
      }

      const seoHead = siteUrl
        ? `\n    <link rel="canonical" href="${siteUrl}/" />\n    <meta property="og:url" content="${siteUrl}/" />`
        : "";
      htmlAsset.source = html.replace(
        "<head>",
        `<head>${seoHead}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
      );

      // Netlify and Cloudflare Pages read this file and apply true response headers.
      const headers = [
        "/*",
        `  Content-Security-Policy: ${policy}`,
        "  X-Frame-Options: DENY",
        "  X-Content-Type-Options: nosniff",
        "  Referrer-Policy: strict-origin-when-cross-origin",
        "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()",
        "  Strict-Transport-Security: max-age=31536000",
        "  Cross-Origin-Opener-Policy: same-origin",
        "  Cross-Origin-Resource-Policy: same-origin",
        "",
        "/index.html",
        "  Cache-Control: public, max-age=0, must-revalidate",
        "",
      ].join("\n");
      this.emitFile({ type: "asset", fileName: "_headers", source: headers });

      const robots = ["User-agent: *", "Allow: /", siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml` : "", ""]
        .filter((line) => line !== "")
        .join("\n") + "\n";
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });

      if (siteUrl) {
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url><loc>${siteUrl}/</loc></url>\n` +
          `  <url><loc>${siteUrl}/?city=lagos</loc></url>\n` +
          `</urlset>\n`;
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  // `base` matters for GitHub Pages project sites served from /<repo>/.
  // Set BASE_PATH=/your-repo-name in the deploy environment (or leave unset
  // for root hosting on Netlify / Vercel / Cloudflare).
  base: process.env.BASE_PATH ? `/${process.env.BASE_PATH}/` : "/",
  plugins: [react(), tailwindcss(), viteSingleFile(), securityPolicyPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
  },
});

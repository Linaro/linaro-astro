import { defineConfig } from "astro/config";
import aws from "astro-sst";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import solidJs from "@astrojs/solid-js";
import pagefind from "./integrations/pagefind";
import { loadEnv } from "vite";
import icon from "astro-icon";
import mdx from "@astrojs/mdx";
import rehypeVideoImages from "./src/lib/rehype-video-images.mjs";

const { IS_PUBLIC, PRE_BUILD, CUSTOM_DOMAIN } = loadEnv(
  process.env.NODE_ENV,
  process.cwd(),
  "",
);
const is_public = IS_PUBLIC === "true";
const is_pre_build = PRE_BUILD === "true";
const siteUrl = CUSTOM_DOMAIN
  ? `https://${CUSTOM_DOMAIN}`
  : "https://example.com";

// https://astro.build/config
export default defineConfig({
  output: "static",
  adapter: aws(),
  integrations: [
    sitemap(),
    pagefind({
      is_pre_build: is_pre_build,
      is_public: is_public,
    }),
    solidJs(),
    icon({
      iconDir: "src/assets/icons",
    }),
    mdx(),
  ],
  markdown: {
    rehypePlugins: [rehypeVideoImages],
  },
  site: siteUrl,
  cacheDir: "./cache",
  compressHTML: true,
  image: {
    remotePatterns: [
      {
        protocol: "https",
      },
    ],
    service: {
      entrypoint: "astro/assets/services/sharp",
      config: {
        limitInputPixels: false,
      },
    },
  },
  build: {
    rollupOptions: {
      external: ["/pagefind/pagefind.js"],
    },
    redirects: true,
  },
  vite: {
    optimizeDeps: { exclude: ["auth:config"] },
    plugins: [tailwindcss()],
  },
  redirects: {
    "/lts": "/solutions/lts",
    "/automotive-iot-and-edge-devices": "/projects/automotive-iot-edge",
    "/cloud-computing-and-servers": "/projects/cloud-computing",
    "/services/hands-on-training": "/services/training",
    "/services/testingandautomation": "/services/testing-automation",
    "/working-groups": "/",
    "/projects": "/",
    // '/core-technologies/[...slug]': "/",
    "/core-technologies/virtualization": "/projects/automotive-iot-edge",
    "/core-technologies/artificial-intelligence": "/solutions/ai-ml",
    "/windows-on-arm": "/projects/windows-on-arm",
    "/support": "/contact",
    "/about/team": "/about",
    "/about/tsc": "/about",
    // '/learning-hub/[...slug]': '/about',
    "/whitepapers/protecting-investment-in-code-optimisation-with-toolchain-ci-linaro-white-paper/":
      "/whitepapers",
    "/sig": "/",
    "/latest/downloads": "/downloads",
    //hidden pages
    "/connect": "/",
    "/connect/registration": "/",
    "/connect/schedule": "/",
    "/connect/sponsorship": "/",
    "/connect/call-for-proposals/": "/",
    "/technologies/apache-big-top": "/",
    "/projects/automotive-iot-edge": "/",
    "/technologies/ai-ml": "/",
    "/solutions/ai-ml": "/",
    "/projects/cloud-computing": "/",
    "/solutions/codelinaro": "/",
    "/confidential-computing": "/solutions/confidential-computing",
    "/services/software-supply-chain-management": "/solutions/cra",
  },
});

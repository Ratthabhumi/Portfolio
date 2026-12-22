import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const files = './node_modules/@fontsource';
const LATIN = ['U+0000-00FF', 'U+0131', 'U+0152-0153', 'U+02BB-02BC', 'U+02C6', 'U+02DA', 'U+02DC', 'U+2000-206F', 'U+20AC', 'U+2122', 'U+2212'];
const THAI = ['U+0E01-0E5B', 'U+200C-200D', 'U+25CC'];

const variants = (family, weights) =>
  weights.flatMap((weight) =>
    [['latin', LATIN], ['thai', THAI]].map(([subset, unicodeRange]) => ({
      weight,
      style: 'normal',
      unicodeRange,
      src: [`${files}/${family}/files/${family}-${subset}-${weight}-normal.woff2`],
    })),
  );

// The site is served from https://ratthabhumi.github.io/Portfolio/.
// For a custom domain: set `site` to it, remove `base`, and add public/CNAME.
export default defineConfig({
  site: 'https://ratthabhumi.github.io',
  base: '/Portfolio',
  trailingSlash: 'always',
  integrations: [sitemap()],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Bai Jamjuree',
      cssVariable: '--font-display',
      fallbacks: ['sans-serif'],
      options: { variants: variants('bai-jamjuree', [600]) },
    },
    {
      provider: fontProviders.local(),
      name: 'Sarabun',
      cssVariable: '--font-body',
      fallbacks: ['sans-serif'],
      options: { variants: variants('sarabun', [400, 600]) },
    },
  ],
});

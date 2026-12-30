import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const LATIN = ['U+0000-00FF', 'U+0131', 'U+0152-0153', 'U+02BB-02BC', 'U+02C6', 'U+02DA', 'U+02DC', 'U+2000-206F', 'U+2080-2089', 'U+20AC', 'U+2122', 'U+2212'];
const THAI = ['U+0E01-0E5B', 'U+200C-200D', 'U+25CC'];
const anuphan = (subset) => `./node_modules/@fontsource-variable/anuphan/files/anuphan-${subset}-wght-normal.woff2`;

// The site is served from https://ratthabhumi.github.io/Portfolio/.
// For a custom domain: set `site` to it, remove `base`, and add public/CNAME.
export default defineConfig({
  site: 'https://ratthabhumi.github.io',
  base: '/Portfolio',
  trailingSlash: 'always',
  integrations: [sitemap()],
  fonts: [
    {
      // Archivo, fixed at weight 800 and width 78 to keep the file small.
      provider: fontProviders.local(),
      name: 'Archivo Display',
      cssVariable: '--font-display',
      fallbacks: ['Arial Narrow', 'sans-serif'],
      options: { variants: [{ weight: 800, style: 'normal', src: ['./src/assets/fonts/archivo-display.woff2'] }] },
    },
    {
      provider: fontProviders.local(),
      name: 'Anuphan',
      cssVariable: '--font-body',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          { weight: '100 700', style: 'normal', unicodeRange: LATIN, src: [anuphan('latin')] },
          { weight: '100 700', style: 'normal', unicodeRange: THAI, src: [anuphan('thai')] },
        ],
      },
    },
    {
      // For labels, dates and other metadata only.
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      fallbacks: ['monospace'],
      options: { variants: [{ weight: '100 800', style: 'normal', unicodeRange: LATIN, src: ['./node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'] }] },
    },
  ],
});

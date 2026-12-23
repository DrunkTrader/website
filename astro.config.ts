import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/site';

const latin = { subsets: ['latin'] as [string], provider: fontProviders.fontsource() };

/** Pages of the old site that no longer exist. */
const toPosts = ['tils', 'travel-tags', 'tags', ...['beginners', 'c', 'c-20', 'concurrency', 'devops', 'linux', 'networking', 'ssh', 'tailscale'].map((tag) => `tags/${tag}`)];

export default defineConfig({
  site: site.url,
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  prefetch: { prefetchAll: true },
  redirects: {
    '/resume': site.resume,
    '/contact': '/#contact',
    ...Object.fromEntries(toPosts.map((path) => [`/${path}`, '/posts/'])),
  },
  fonts: [
    { ...latin, name: 'Geist', cssVariable: '--font-sans', weights: ['100 900'], styles: ['normal'], fallbacks: ['sans-serif'] },
    { ...latin, name: 'Geist Mono', cssVariable: '--font-mono', weights: ['100 900'], styles: ['normal'], fallbacks: ['monospace'] },
  ],
  markdown: {
    shikiConfig: { themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' }, defaultColor: false },
  },
});

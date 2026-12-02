// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// O sitemap é montado no fim do build, com as páginas estáticas já em dist/client.
// Lê o HTML de cada uma e diz se ela pede noindex. Sem arquivo (página SSR), false.
const CLIENT_DIR = path.resolve(__dirname, 'dist/client');
function temNoindex(page) {
  try {
    const arquivo = path.join(CLIENT_DIR, decodeURIComponent(new URL(page).pathname), 'index.html');
    const html = fs.readFileSync(arquivo, 'utf8');
    return /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
  } catch {
    return false;
  }
}

// https://astro.build/config
export default defineConfig({
  site: 'https://www.pixformance.com',
  // O site continua estático (dist/client, servido pelo nginx). Só as páginas do blog
  // (src/pages/blog, `prerender = false`) são renderizadas sob demanda pelo servidor
  // Node em dist/server, que o nginx chama pra /blog/*. Ver nginx.conf e Dockerfile.
  adapter: node({ mode: 'standalone' }),
  redirects: {
    '/de/brandstore': '/brandstore',
  },
  build: {
    // Inline all CSS into <style> tags — eliminates render-blocking stylesheet requests
    // and breaks the critical path chain: /lp → Icon.css → font.woff2
    inlineStylesheets: 'always',
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        // Página com noindex no HTML gerado nunca entra (pegou /bgm, /brandstore,
        // /it/prova-gratuita e a LP do report, que escapavam da lista abaixo).
        !temNoindex(page) &&
        // /v1/ e /tests/ estão no Disallow do robots; o blog tem sitemap próprio
        // (/blog/sitemap.xml, gerado pelo back-end com os posts).
        !page.includes('/v1/') &&
        !page.includes('/tests/') &&
        !/\/blog(\/|$)/.test(new URL(page).pathname) &&
        !page.includes('/404') &&
        !page.includes('-bestaetigung') &&
        !page.includes('/lp-therapie-effizienz-report-2026') &&
        !page.includes('/datenschutz') &&
        !page.includes('/v1/impressum') &&
        !page.includes('/agb') &&
        !page.includes('/lp-physio') &&
        !page.includes('/lp-v2') &&
        !page.includes('/lp-header-motion') &&
        !page.includes('/lp-360-konzept') &&
        !page.includes('/calculator') &&
        !page.includes('-danke') &&
        !page.includes('/year-end-offer') &&
        !page.includes('/termin-bestaetigt') &&
        !page.includes('/newsletter/'),
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  },
});

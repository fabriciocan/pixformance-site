// Roda depois do `astro build` e do generate-llms-full.mjs.
//  - gera dist/client/llms-sitemap.xml com TODAS as páginas indexáveis;
//  - acrescenta ao sitemap-0.xml o que faltar nele.
// Fontes: o HTML gerado em dist/client (rotas do Astro e de public/) e o
// /blog/sitemap.xml do back-end (posts, rubricas). Página nova entra sozinha.
// Post publicado depois do build só entra no próximo build.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist/client');
const SITE = 'https://www.pixformance.com';
const BLOG_API = process.env.BLOG_API_URL || `${SITE}/blog/api/public`;
const BLOG_SITEMAP = BLOG_API.replace(/\/api\/public\/?$/, '/sitemap.xml');

const EXCLUDED_PATH = /^\/(v1|tests|wp-content|blog\/(admin|api))(\/|$)|^\/404(\/|\.html|$)/;
const THANK_YOU = /(-danke|-bestaetigung|termin-bestaetigt|thank-?you|merci|grazie|bedankt)[^/]*\/?$/i;

const manifest = JSON.parse(readFileSync(join(ROOT, 'scripts/lastmod.json'), 'utf8'));
function lastmodOf(source) {
  const file = join(ROOT, source);
  const hash = createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 12);
  const known = manifest[source];
  return new Date(known?.[0] === hash ? known[1] : statSync(file).mtime).toISOString();
}

function sourceOf(rel) {
  const route = rel.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  const candidates = [
    `public/${rel}`,
    route && `src/pages/${route}.astro`,
    `src/pages/${route ? `${route}/` : ''}index.astro`,
  ];
  const found = candidates.find((c) => c && existsSync(join(ROOT, c)));
  if (!found) throw new Error(`[sitemaps] sem fonte pra ${rel}: ajustar sourceOf()`);
  return found;
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, 'i'))?.[1];

// Endereço do próprio site na forma canônica: https, www, barra final, sem query.
function normalize(href) {
  const url = new URL(href, SITE);
  if (url.hostname.replace(/^www\./, '') !== 'pixformance.com') return null;
  let path = url.pathname;
  if (!path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path) && !/^\/blog(\/|$)/.test(path)) path += '/';
  return SITE + path;
}

const pages = new Map(); // loc -> { lastmod, alternates: Map<hreflang, href> }

for (const rel of readdirSync(DIST, { recursive: true }).sort()) {
  if (!rel.endsWith('.html')) continue;
  const path = '/' + rel.replace(/(^|\/)index\.html$/, '$1');
  if (EXCLUDED_PATH.test(path) || THANK_YOU.test(path)) continue;
  const html = readFileSync(join(DIST, rel), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const metas = html.match(/<meta\s[^>]*>/gi) ?? [];
  if (metas.some((m) => /^(robots|googlebot)$/i.test(attr(m, 'name') ?? '') && /noindex|none/i.test(attr(m, 'content') ?? ''))) continue;
  if (metas.some((m) => /^refresh$/i.test(attr(m, 'http-equiv') ?? ''))) continue; // redirect
  const links = html.match(/<link\s[^>]*>/gi) ?? [];
  const loc = SITE + encodeURI(path);
  const alternates = new Map();
  for (const link of links) {
    const lang = attr(link, 'hreflang');
    const href = lang && attr(link, 'href') && normalize(attr(link, 'href'));
    if (href && !alternates.has(lang)) alternates.set(lang, href);
  }
  pages.set(loc, { lastmod: lastmodOf(sourceOf(rel)), alternates });
}

// Blog: páginas SSR, com URL canônica SEM barra final (é a que o próprio blog declara).
try {
  const get = async (url) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`${res.status} em ${url}`);
    return res;
  };
  const xml = await (await get(BLOG_SITEMAP)).text();
  const posts = [];
  for (let page = 1, total = 1; page <= total; page++) {
    const data = await (await get(`${BLOG_API}/posts?page=${page}`)).json();
    posts.push(...data.items);
    total = data.pages;
  }
  const newest = (list) => list.map((p) => p.publishedAt).sort().at(-1);
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)[1];
    if (EXCLUDED_PATH.test(new URL(loc).pathname)) continue;
    const alternates = new Map(
      (block.match(/<xhtml:link\s[^>]*>/g) ?? []).map((l) => [attr(l, 'hreflang'), attr(l, 'href')]),
    );
    // Rubrica não traz data: vale o post mais novo dela; rubrica vazia, o mais novo do blog.
    const category = loc.match(/\/(?:rubrik|category)\/([^/]+)$/)?.[1];
    const inCategory = posts.filter((p) => p.categorySlug === category);
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]
      ?? newest(inCategory.length ? inCategory : posts);
    pages.set(loc, { lastmod, alternates });
  }
} catch (error) {
  console.warn(`[sitemaps] ATENÇÃO: blog fora dos sitemaps (${error.message})`);
}

// Traduções: junta num grupo tudo que se declara tradução entre si, pra o hreflang sair
// recíproco (o Google ignora par de mão única). Estudos de caso (mesmo slug) e a ficha
// de fatos não declaram hreflang no HTML: o par vem daqui.
const group = new Map();
const find = (u) => (group.has(u) && group.get(u) !== u ? find(group.get(u)) : u);
const join_ = (a, b) => pages.has(a) && pages.has(b) && group.set(find(a), find(b));
const declared = new Map(); // loc -> idioma
const langOf = (u) => u.match(/\.com\/(?:blog\/)?(en|fr|it|nl|jp)(\/|$)/)?.[1] ?? 'de';
// Se o alvo declara OUTRA página como sua versão neste idioma, a declaração está errada
// (ex.: /en/…-news/ apontando pra /presse/, que tem /en/press/).
const contradicted = (loc, href) => {
  const back = pages.get(href).alternates.get(langOf(loc));
  return Boolean(back) && back !== loc;
};
for (const [loc, { alternates }] of pages) {
  for (const [lang, href] of alternates) {
    if (lang === 'x-default' || !pages.has(href) || contradicted(loc, href)) continue;
    declared.set(href, lang);
    join_(loc, href);
  }
}
const pair = (de, other, lang) => {
  if (!pages.has(de) || !pages.has(other)) return;
  declared.set(de, 'de');
  declared.set(other, lang);
  join_(other, de);
};
for (const loc of pages.keys()) {
  const slug = loc.match(/\.com\/erfolgsgeschichten\/([^/]+)\/$/)?.[1];
  if (!slug) continue;
  pair(loc, `${SITE}/en/success-stories/${slug}/`, 'en');
  pair(loc, `${SITE}/it/storie-di-successo/${slug}/`, 'it');
}
pair(`${SITE}/fakten/`, `${SITE}/en/facts/`, 'en');

const xDefaults = new Map([...pages].map(([loc, p]) => [loc, p.alternates.get('x-default')]));
const groups = new Map();
for (const [loc, lang] of declared) {
  const key = find(loc);
  if (!groups.has(key)) groups.set(key, new Map());
  const members = groups.get(key);
  if (members.has(lang)) console.warn(`[sitemaps] hreflang ${lang} repetido: ${members.get(lang)} e ${loc}`);
  else members.set(lang, loc);
}
for (const [loc, page] of pages) {
  const members = groups.get(find(loc));
  page.alternates = new Map();
  if (!members || members.size < 2 || ![...members.values()].includes(loc)) continue;
  page.alternates = new Map([...members].sort());
  // Um x-default só por grupo: a versão inglesa, senão o que a alemã declara.
  const fallback = members.get('en') ?? xDefaults.get(members.get('de'));
  if (fallback) page.alternates.set('x-default', fallback);
}

const newestPage = [...pages.values()].map((p) => p.lastmod).sort().at(-1);
const textFiles = new Map([
  [`${SITE}/llms.txt`, { lastmod: lastmodOf('public/llms.txt'), alternates: new Map() }],
  [`${SITE}/llms-full.txt`, { lastmod: newestPage, alternates: new Map() }],
]);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const entry = ([loc, { lastmod, alternates }]) =>
  `<url><loc>${esc(loc)}</loc><lastmod>${lastmod}</lastmod>` +
  [...alternates].map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${esc(l)}" href="${esc(h)}"/>`).join('') +
  `</url>`;

const all = [...pages, ...textFiles].sort(([a], [b]) => (a < b ? -1 : 1));
writeFileSync(
  join(DIST, 'llms-sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${all.map(entry).join('\n')}\n</urlset>\n`,
);

const mainFile = join(DIST, 'sitemap-0.xml');
const main = readFileSync(mainFile, 'utf8');
const listed = new Set([...main.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const missing = [...pages].filter(([loc]) => !listed.has(loc));
writeFileSync(mainFile, main.replace('</urlset>', `${missing.map(entry).join('')}</urlset>`));

const extra = [...listed].filter((loc) => !pages.has(loc));
if (extra.length) console.warn(`[sitemaps] no sitemap-0 mas fora do llms-sitemap: ${extra.join(' ')}`);
console.log(`[sitemaps] llms-sitemap.xml: ${all.length} URLs; acrescentadas ao sitemap-0.xml: ${missing.length}`);
for (const [loc] of missing) console.log(`  + ${loc}`);

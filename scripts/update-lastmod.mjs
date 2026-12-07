// Grava em scripts/lastmod.json a data do último commit de cada fonte de página.
// O build no Docker não tem .git: é daqui que o sitemap tira o <lastmod>.
// Rodar depois de commitar (`npm run lastmod`). Se ficar velho, nada quebra: arquivo
// com hash diferente do gravado usa a própria data de modificação.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const out = {};
for (const file of git('ls-files', '-z', 'src/pages', 'public/*.html', 'public/llms.txt').split('\0').sort()) {
  if (!file || !existsSync(file) || file.startsWith('public/wp-content/')) continue;
  // Arquivo com alteração não commitada fica de fora: vale a data do arquivo.
  if (git('status', '--porcelain', '--', file).trim()) continue;
  const hash = createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 12);
  out[file] = [hash, git('log', '-1', '--format=%cI', '--', file).trim()];
}
writeFileSync('scripts/lastmod.json', JSON.stringify(out, null, 1) + '\n');
console.log(`[lastmod] ${Object.keys(out).length} arquivos`);

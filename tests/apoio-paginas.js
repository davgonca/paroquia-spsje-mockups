/* Encontra as páginas do site. Uma proposta nova entra sozinha em todos os testes. */
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const FORA = new Set(['node_modules', 'tests', 'docs', 'test-results', 'playwright-report']);

export function ficheiros(...extensoes) {
  const percorrer = (pasta) => readdirSync(RAIZ + pasta, { withFileTypes: true }).flatMap((f) => {
    if (f.name.startsWith('.') || FORA.has(f.name)) return [];
    const caminho = pasta + f.name;
    if (f.isDirectory()) return percorrer(`${caminho}/`);
    return extensoes.some((e) => f.name.endsWith(e)) ? [caminho] : [];
  });
  return percorrer('');
}

export const PAGINAS = ficheiros('.html');

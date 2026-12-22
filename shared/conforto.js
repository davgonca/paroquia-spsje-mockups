/* «Texto maior» e «Pausar movimento», lembrados entre visitas */
const CHAVE = 'paroquia_spsje_conforto';
const raiz = document.documentElement;
const btnTexto = document.getElementById('btn-texto');
const btnMovimento = document.getElementById('btn-movimento');

let preferencias = {};
try {
  preferencias = JSON.parse(window.localStorage.getItem(CHAVE)) ?? {};
} catch { /* sem armazenamento: vale só para esta visita */ }

const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
preferencias.pausado ??= semMovimento.matches;

function aplicar() {
  raiz.toggleAttribute('data-texto-maior', Boolean(preferencias.textoMaior));
  raiz.toggleAttribute('data-sem-movimento', Boolean(preferencias.pausado));
  btnTexto.setAttribute('aria-pressed', String(Boolean(preferencias.textoMaior)));
  btnMovimento.textContent = preferencias.pausado ? 'Retomar movimento' : 'Pausar movimento';
}

function alternar(nome) {
  preferencias[nome] = !preferencias[nome];
  aplicar();
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(preferencias));
  } catch { /* idem */ }
}

btnTexto.addEventListener('click', () => alternar('textoMaior'));
btnMovimento.addEventListener('click', () => alternar('pausado'));
aplicar();

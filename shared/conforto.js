/* «Texto maior» e «Pausar movimento», partilhados por todas as páginas e sincronizados entre separadores */
const CHAVE = 'paroquia_spsje_conforto';
const raiz = document.documentElement;
const btnTexto = document.getElementById('btn-texto');
const btnMovimento = document.getElementById('btn-movimento');
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

function lerPreferencias() {
  let guardadas = {};
  try {
    const bruto = JSON.parse(window.localStorage.getItem(CHAVE));
    if (bruto && typeof bruto === 'object' && !Array.isArray(bruto)) {
      guardadas = bruto;
    }
  } catch { /* sem armazenamento: vale só para esta visita */ }

  return {
    textoMaior: Boolean(guardadas.textoMaior),
    pausado: typeof guardadas.pausado === 'boolean' ? guardadas.pausado : semMovimento.matches
  };
}

let preferencias = lerPreferencias();
let relogioAnuncio = 0;

function anunciar(mensagem) {
  const alvo = document.getElementById('live-announcer') ?? document.getElementById('anuncio');
  if (!alvo || !mensagem) return;
  alvo.textContent = '';
  window.requestAnimationFrame(() => {
    alvo.textContent = mensagem;
  });
  if (alvo.id === 'anuncio') {
    window.clearTimeout(relogioAnuncio);
    relogioAnuncio = window.setTimeout(() => {
      if (alvo.textContent === mensagem) alvo.textContent = '';
    }, 5000);
  }
}

function aplicar() {
  const textoMaior = Boolean(preferencias.textoMaior);
  const pausado = Boolean(preferencias.pausado);

  raiz.toggleAttribute('data-texto-maior', textoMaior);
  raiz.toggleAttribute('data-sem-movimento', pausado);

  if (btnTexto) {
    btnTexto.setAttribute('aria-pressed', String(textoMaior));
  }
  /* WCAG 2.2.2 — rótulo muda entre Pausar e Retomar, sem aria-pressed */
  if (btnMovimento) {
    btnMovimento.removeAttribute('aria-pressed');
    btnMovimento.textContent = pausado ? 'Retomar movimento' : 'Pausar movimento';
  }

  window.dispatchEvent(new CustomEvent('paroquia:conforto', {
    detail: { textoMaior, pausado }
  }));
}

function alternar(nome) {
  preferencias[nome] = !preferencias[nome];
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(preferencias));
  } catch { /* sem armazenamento: mantém-se nesta visita */ }
  aplicar();

  if (nome === 'textoMaior') {
    anunciar(preferencias.textoMaior ? 'Texto maior ativado' : 'Tamanho de texto normal reposto');
  } else if (nome === 'pausado') {
    anunciar(preferencias.pausado ? 'Movimento pausado' : 'Movimento retomado');
  }
}

btnTexto?.addEventListener('click', () => alternar('textoMaior'));
btnMovimento?.addEventListener('click', () => alternar('pausado'));

window.addEventListener('storage', (evento) => {
  if (evento.key !== null && evento.key !== CHAVE) return;
  preferencias = lerPreferencias();
  aplicar();
});

aplicar();

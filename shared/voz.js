/* Leitura em voz alta com a voz do próprio aparelho (Web Speech), para quem vê mal, está cansado ou prefere ouvir.
   Nada começa sozinho. Lê-se frase a frase: assim a pausa funciona em todos os telemóveis (no Android a do navegador
   não funciona) e a pessoa vê o que está a ser lido. */

const UNIDADES = ['', 'primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'sétim', 'oitav', 'non'];
const DEZENAS = ['', 'décim', 'vigésim', 'trigésim'];

/* «4.ª semana» → «quarta semana»: muitas vozes leriam «quatro ponto a» */
export const ordinaisPorExtenso = (texto) => texto.replace(/\b([1-3]?\d)\.([ºª])/g, (tudo, n, genero) => {
  const fim = genero === 'ª' ? 'a' : 'o';
  return [DEZENAS[Math.floor(n / 10)], UNIDADES[n % 10]].filter(Boolean).map((p) => p + fim).join(' ') || tudo;
});

/* O \b não conhece letras com acento: sem isto, o fim de «nós.» passava pela abreviatura «S.» */
const ABREVIATURA = /(?<![\p{L}\p{N}])(?:S|D|N|Sra?|St[oa]?|Dra?|Pe|[Ee]x|[Cc]f|p|v)\.$/u;

export function emFrases(texto) {
  if (!texto) return [];
  const frases = [];
  let inicio = 0;
  for (const m of texto.matchAll(/[.!?…]+[»”)]*(?:\s+|$)/g)) {
    const fim = m.index + m[0].length;
    const trecho = texto.slice(inicio, fim);
    if (fim < texto.length && ABREVIATURA.test(trecho.trimEnd())) continue;
    frases.push(trecho);
    inicio = fim;
  }
  if (inicio < texto.length) frases.push(texto.slice(inicio));
  return frases;
}

/* Primeiro o português de Portugal e, entre iguais, a voz que vive no aparelho e não precisa de Internet */
export function vozPortuguesa(vozes) {
  const lingua = (v) => v.lang.replace('_', '-').toLowerCase();
  const dePortugal = (v) => lingua(v) === 'pt-pt' || /portugal/i.test(v.name);
  const nota = (v) => (dePortugal(v) ? 2 : 0) + (v.localService ? 1 : 0);
  return vozes.filter((v) => /^pt(?:-|$)/.test(lingua(v))).sort((a, b) => nota(b) - nota(a))[0] ?? null;
}

const NORMAL = 1;
const DEVAGAR = 0.75;
const RESPIRAR = 100;
const ESPERA = 8000;

/* aoMudar recebe { estado: 'parado' | 'a-ler' | 'em-pausa', indice da frase, aviso: '' | 'sem-voz' | 'falhou' } */
export function criarLeitor({ sintese, Frase, aoMudar }) {
  let frases = [];
  let indice = 0;
  let estado = 'parado';
  let velocidade = NORMAL;
  let relogio = 0;
  /* Só a frase atual manda: o fim de uma frase cancelada chega tarde e não conta. Guardá-la aqui também evita que o
     navegador a deite fora a meio, e com ela o aviso de que acabou */
  let atual = null;

  function passarA(novo, aviso = '') {
    estado = novo;
    aoMudar({ estado, indice: novo === 'parado' ? -1 : indice, aviso });
  }

  function calar() {
    clearTimeout(relogio);
    atual = null;
    if (estado !== 'parado' || sintese.speaking || sintese.pending) sintese.cancel();
  }

  function terminar(aviso = '') {
    calar();
    frases = [];
    indice = 0;
    passarA('parado', aviso);
  }

  function pausar() {
    if (estado !== 'a-ler') return;
    calar();
    passarA('em-pausa');
  }

  function dizer() {
    while (indice < frases.length && !String(frases[indice] ?? '').trim()) indice += 1;
    if (indice >= frases.length) {
      terminar();
      return;
    }
    const vozes = sintese.getVoices();
    const voz = vozPortuguesa(vozes);
    if (vozes.length && !voz) {
      terminar('sem-voz');
      return;
    }
    const frase = new Frase(frases[indice]);
    frase.lang = voz?.lang ?? 'pt-PT';
    if (voz) frase.voice = voz;
    frase.rate = velocidade;
    frase.onstart = () => { if (frase === atual) clearTimeout(relogio); };
    frase.onend = () => {
      if (frase !== atual) return;
      indice += 1;
      if (indice < frases.length) dizer();
      else terminar();
    };
    frase.onerror = ({ error }) => {
      if (frase !== atual) return;
      /* Uma chamada ou outra aplicação tirou-nos a voz: a pessoa pode continuar daqui */
      if (error === 'interrupted' || error === 'canceled') pausar();
      else terminar('falhou');
    };
    atual = frase;
    clearTimeout(relogio);
    relogio = setTimeout(() => terminar('falhou'), ESPERA);
    passarA('a-ler');
    sintese.speak(frase);
  }

  return {
    tocar(novas) {
      const precisaRespirar = estado !== 'parado' || Boolean(sintese.speaking || sintese.pending);
      calar();
      const vozes = sintese.getVoices();
      if (vozes.length && !vozPortuguesa(vozes)) {
        terminar('sem-voz');
        return;
      }
      frases = novas;
      indice = 0;
      if (!frases.length) return;
      if (precisaRespirar) {
        estado = 'a-ler';
        relogio = setTimeout(dizer, RESPIRAR);
      } else {
        dizer();
      }
    },
    pausar,
    continuar() { if (estado === 'em-pausa') dizer(); },
    parar() { if (estado !== 'parado') terminar(); },
    irDevagar(sim) {
      velocidade = sim ? DEVAGAR : NORMAL;
      if (estado !== 'a-ler') return;
      calar();
      /* Alguns navegadores perdem uma frase pedida logo a seguir a cancelar outra */
      relogio = setTimeout(dizer, RESPIRAR);
    }
  };
}

/* ---------- Os botões ---------- */

const AVISOS = {
  'sem-voz': 'Não encontrámos neste aparelho uma voz em português. Costuma poder instalar-se nas definições, em «Acessibilidade» ou «Idioma».',
  falhou: 'A voz deste aparelho não respondeu. Tente outra vez.'
};

export const podeOuvir = () => Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);

/* Liga um grupo com botões data-voz="tocar|parar|devagar" e um aviso data-voz="aviso" ao texto de `fonte`.
   Lê, por ordem, os elementos com data-ouvir: o valor do atributo ou, se estiver vazio, o texto que se vê */
export function ligarVoz(grupo, fonte) {
  const peca = (nome) => grupo.querySelector(`[data-voz="${nome}"]`);
  const [tocar, parar, devagar, avisos] = ['tocar', 'parar', 'devagar', 'aviso'].map(peca);
  const quietos = window.matchMedia('(prefers-reduced-motion: reduce)');
  const textoDe = (el) => ordinaisPorExtenso(el.dataset.ouvir || el.textContent).trim();
  let elementos = [];

  function mostrar(el) {
    const { top, bottom } = el.getBoundingClientRect();
    if (top >= grupo.getBoundingClientRect().bottom && bottom <= window.innerHeight) return;
    const parado = quietos.matches || document.documentElement.hasAttribute('data-sem-movimento');
    el.scrollIntoView({ block: 'center', behavior: parado ? 'instant' : 'smooth' });
  }

  const leitor = criarLeitor({
    sintese: window.speechSynthesis,
    Frase: window.SpeechSynthesisUtterance,
    aoMudar({ estado, indice, aviso }) {
      grupo.dataset.estado = estado;
      tocar.textContent = { parado: 'Ouvir', 'a-ler': 'Pausar', 'em-pausa': 'Continuar' }[estado];
      if (estado === 'parado' && document.activeElement === parar) tocar.focus({ preventScroll: true });
      parar.hidden = estado === 'parado';
      avisos.textContent = AVISOS[aviso] ?? '';
      elementos.forEach((el, i) => el.toggleAttribute('data-a-ler', i === indice));
      if (estado === 'a-ler' && elementos[indice]) mostrar(elementos[indice]);
    }
  });

  tocar.addEventListener('click', () => {
    if (grupo.dataset.estado === 'a-ler') leitor.pausar();
    else if (grupo.dataset.estado === 'em-pausa') leitor.continuar();
    else {
      elementos = [...fonte.querySelectorAll('[data-ouvir]')].filter((el) => textoDe(el));
      leitor.tocar(elementos.map(textoDe));
    }
  });
  parar.addEventListener('click', leitor.parar);
  devagar.addEventListener('click', () => {
    const sim = devagar.getAttribute('aria-pressed') !== 'true';
    devagar.setAttribute('aria-pressed', String(sim));
    leitor.irDevagar(sim);
  });
  /* A voz é do navegador e continuaria a falar depois de a pessoa sair da página */
  window.addEventListener('pagehide', leitor.parar);
  return leitor;
}

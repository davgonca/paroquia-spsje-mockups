(() => {
  const root = document.documentElement;
  const announcer = document.getElementById('live-announcer');
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  const vpGroup = document.getElementById('viewport-switch');
  const vpButtons = Array.from(document.querySelectorAll('[data-set-vp]'));
  const ctaOpiniao = document.getElementById('cta-opiniao');
  const frames = Array.from(document.querySelectorAll('.viewport-frame'));
  const btnTextScale = document.getElementById('btn-text-scale');
  const btnMotion = document.getElementById('btn-motion-toggle');
  const filterBtns = Array.from(document.querySelectorAll('[data-mov-filter]'));
  const movCards = Array.from(document.querySelectorAll('[data-mov-cat]'));

  function announce(message) {
    if (!announcer) return;
    announcer.textContent = '';
    requestAnimationFrame(() => {
      announcer.textContent = message;
    });
  }

  function isMotionReduced() {
    return root.dataset.motion === 'paused' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* Salvaguarda caso alguma imagem não carregue */
  document.querySelectorAll('img[data-fallback-img]').forEach((img) => {
    img.addEventListener('error', () => {
      img.hidden = true;
    });
  });

  /* O mesmo conteúdo nas 4 propostas: rodapé, acolhimento e urgências */
  [['rodape-comum', '[data-rodape]'], ['acolher-comum', '[data-acolher]']].forEach(([modelo, destino]) => {
    const conteudo = document.getElementById(modelo).content;
    document.querySelectorAll(destino).forEach((el) => {
      el.append(conteudo.cloneNode(true));
    });
  });

  /* «Hoje»: horário semanal do cartaz oficial (0 = domingo). Não contempla feriados nem dias santos. */
  const MISSAS = [['10h00', '11h30', '19h00'], ['19h00'], ['19h00'], ['10h00', '19h00'], ['19h00'], ['10h00', '19h00'], ['19h00']];
  const LAUSPERENE = [
    '17h00–18h45',
    '10h00–13h00 e 17h00–18h45',
    '10h40–18h45',
    '10h40–18h45',
    '10h40–18h45',
    '17h00–18h45',
    '17h00–18h45'
  ];

  function missasDoDia(dia) {
    const primeiroSabado = dia.getUTCDay() === 6 && dia.getUTCDate() <= 7;
    return primeiroSabado ? ['10h00', '19h00'] : MISSAS[dia.getUTCDay()];
  }

  function atualizarHoje() {
    const partes = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    }).formatToParts(new Date()).forEach((p) => { partes[p.type] = p.value; });

    const hoje = new Date(Date.UTC(partes.year, partes.month - 1, partes.day));
    const amanha = new Date(Date.UTC(partes.year, partes.month - 1, Number(partes.day) + 1));
    const agora = partes.hour + 'h' + partes.minute;
    const seguinte = missasDoDia(hoje).find((hora) => hora > agora);
    const textos = {
      missa: seguinte ? 'Hoje às ' + seguinte : 'Amanhã às ' + missasDoDia(amanha)[0],
      lausperene: LAUSPERENE[hoje.getUTCDay()]
    };

    document.querySelectorAll('[data-hoje]').forEach((el) => {
      el.textContent = textos[el.getAttribute('data-hoje')];
    });
  }

  atualizarHoje();
  setInterval(atualizarHoje, 60000);

  function activateTab(tab, moveFocus) {
    const targetId = tab.getAttribute('data-target');
    const apply = () => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((p) => {
        p.hidden = p.id !== targetId;
      });
      if (vpGroup) {
        vpGroup.hidden = !document.querySelector('#' + targetId + ' .viewport-frame');
      }
      if (ctaOpiniao) {
        ctaOpiniao.hidden = targetId === 'panel-opiniao';
      }
    };

    if (!document.startViewTransition || isMotionReduced()) {
      apply();
      if (moveFocus) tab.focus();
    } else {
      const transition = document.startViewTransition(apply);
      transition.finished.finally(() => {
        if (moveFocus) tab.focus();
      });
    }

    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    announce('Vista selecionada: ' + tab.textContent.trim());
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab, false));
    tab.addEventListener('keydown', (event) => {
      let next = null;
      if (event.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (event.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (event.key === 'Home') next = tabs[0];
      else if (event.key === 'End') next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        activateTab(next, true);
      }
    });
  });

  document.querySelectorAll('[data-open-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = document.getElementById(btn.getAttribute('data-open-tab'));
      if (targetTab) {
        activateTab(targetTab, true);
        window.scrollTo({ top: 0, behavior: isMotionReduced() ? 'auto' : 'smooth' });
      }
    });
  });

  vpButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-set-vp');
      frames.forEach((f) => f.setAttribute('data-viewport', mode));
      vpButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      announce(mode === 'mobile' ? 'Pré-visualização em formato telemóvel' : 'Pré-visualização em formato computador');
    });
  });

  if (btnTextScale) {
    btnTextScale.addEventListener('click', () => {
      const nextLarge = root.dataset.textScale !== 'large';
      root.dataset.textScale = nextLarge ? 'large' : 'normal';
      btnTextScale.setAttribute('aria-pressed', String(nextLarge));
      announce(nextLarge ? 'Texto maior ativado' : 'Tamanho de texto normal reposto');
    });
  }

  /* WCAG 2.2.2 — rótulo muda entre Pausar e Retomar, sem aria-pressed */
  if (btnMotion) {
    btnMotion.addEventListener('click', () => {
      const nextPaused = root.dataset.motion !== 'paused';
      root.dataset.motion = nextPaused ? 'paused' : 'running';
      btnMotion.textContent = nextPaused ? 'Retomar movimento' : 'Pausar movimento';
      announce(nextPaused ? 'Movimento pausado' : 'Movimento retomado');
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-mov-filter');
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let visible = 0;
      movCards.forEach((card) => {
        const show = cat === 'todos' || card.getAttribute('data-mov-cat') === cat;
        card.hidden = !show;
        if (show) visible += 1;
      });
      announce(visible + ' movimentos visíveis');
    });
  });

  /* Perguntas ao Conselho: as respostas ficam só nesta página, até a pessoa as copiar */
  const btnCopiar = document.getElementById('btn-copiar');
  if (btnCopiar) {
    const estado = document.getElementById('opiniao-estado');
    const resumo = document.getElementById('opiniao-resumo');
    const campoTexto = document.getElementById('opiniao-texto');
    const opcoes = (nome) => Array.from(document.querySelectorAll('input[name="' + nome + '"]'));
    const escolhidas = (nome) => opcoes(nome).filter((o) => o.checked).map((o) => o.value).join('; ');
    const escrito = (id) => document.getElementById(id).value.trim();

    /* A segunda escolha tem de ser diferente da primeira */
    opcoes('q1-primeira').forEach((primeira) => {
      primeira.addEventListener('change', () => {
        opcoes('q1-segunda').forEach((segunda) => {
          segunda.disabled = segunda.value === primeira.value;
          if (segunda.disabled) segunda.checked = false;
        });
      });
    });

    /* Pergunta 3: no máximo duas */
    opcoes('q3').forEach((opcao) => {
      opcao.addEventListener('change', () => {
        const cheio = opcoes('q3').filter((o) => o.checked).length >= 2;
        opcoes('q3').forEach((o) => { o.disabled = cheio && !o.checked; });
      });
    });

    btnCopiar.addEventListener('click', async () => {
      const respostas = [
        ['1. Primeira escolha', escolhidas('q1-primeira')],
        ['1. Segunda escolha', escolhidas('q1-segunda')],
        ['1. Porquê', escrito('q1-porque')],
        ['2. Mais fácil de ler', escolhidas('q2')],
        ['3. Procuraria primeiro', escolhidas('q3')],
        ['4. Mudaria ou juntaria', escrito('q4')],
        ['5. O meu movimento ou serviço', escrito('q5')],
        ['Movimento que represento', escrito('q-movimento')]
      ];

      if (!respostas.some((r) => r[1])) {
        resumo.hidden = true;
        estado.textContent = 'Responda a pelo menos uma pergunta antes de copiar.';
        return;
      }

      campoTexto.value = 'A minha opinião sobre o site da paróquia\n\n' +
        respostas.map((r) => r[0] + ': ' + (r[1] || 'sem resposta')).join('\n');
      resumo.hidden = false;

      try {
        await navigator.clipboard.writeText(campoTexto.value);
        estado.textContent = 'Respostas copiadas. Agora cole-as numa mensagem e envie-a a quem lhe enviou este link. Obrigado!';
      } catch {
        campoTexto.focus();
        campoTexto.select();
        estado.textContent = 'Não foi possível copiar automaticamente. O texto está selecionado em baixo: copie-o e cole-o numa mensagem.';
      }
    });
  }
})();

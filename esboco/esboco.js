(() => {
  const root = document.documentElement;
  const announcer = document.getElementById('live-announcer');
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  const vpGroup = document.getElementById('viewport-switch');
  const vpButtons = Array.from(document.querySelectorAll('[data-set-vp]'));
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
        vpGroup.hidden = targetId === 'panel-comparar';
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
        activateTab(targetTab, false);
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
})();

import { initMobileMenu } from './menu-mobile.js';
import { initCurriculumTabs } from './curriculum-tabs.js';
import { initArchitectureSimulator } from './architecture-sim.js';
import { initFaqAccordion } from './faq-accordion.js';

/**
 * Alternância de abas e efeito de digitação sutil no painel de código do Hero.
 */
function initHeroCodePreview() {
  const codeOutput = document.getElementById('hero-code-output');
  const statusEl = document.getElementById('hero-typing-status');
  const tabsContainer = document.querySelector('.hero-code-panel .window-tabs');

  if (!codeOutput || !tabsContainer) return;

  const HERO_SNIPPETS = {
    fastify: {
      status: 'Tipagem verificada • 0 casts',
      lines: [
        '<span class="tok-cm">// Fastify + ZodTypeProvider: contrato 100% tipado</span>',
        '<span class="tok-kw">export async function</span> <span class="tok-fn">alunosRoutes</span>(app: <span class="tok-type">FastifyTypedInstance</span>) {',
        '  app.<span class="tok-fn">post</span>(<span class="tok-str">\'/alunos\'</span>, {',
        '    preHandler: [<span class="tok-fn">authenticate</span>, <span class="tok-fn">authorize</span>([<span class="tok-str">\'ADMIN\'</span>, <span class="tok-str">\'GERENTE\'</span>])],',
        '    schema: {',
        '      tags: [<span class="tok-str">\'Alunos\'</span>],',
        '      body: createAlunoSchema,',
        '      response: { <span class="tok-num">201</span>: alunoPresenterSchema }',
        '    }',
        '  }, <span class="tok-kw">async</span> (request, reply) =&gt; {',
        '    <span class="tok-kw">const</span> result = <span class="tok-kw">await</span> alunoController.<span class="tok-fn">create</span>(request);',
        '    <span class="tok-kw">return</span> reply.<span class="tok-fn">status</span>(<span class="tok-num">201</span>).<span class="tok-fn">send</span>(result);',
        '  });',
        '}'
      ]
    },
    openapi: {
      status: 'Scalar & Swagger UI • Sync automático',
      lines: [
        '<span class="tok-cm">// OpenAPI 3.1 gerado dinamicamente dos schemas Zod</span>',
        '{',
        '  <span class="tok-prop">"openapi"</span>: <span class="tok-str">"3.1.0"</span>,',
        '  <span class="tok-prop">"paths"</span>: {',
        '    <span class="tok-prop">"/alunos"</span>: {',
        '      <span class="tok-prop">"post"</span>: {',
        '        <span class="tok-prop">"security"</span>: [{ <span class="tok-prop">"bearerAuth"</span>: [<span class="tok-str">"ADMIN"</span>, <span class="tok-str">"GERENTE"</span>] }],',
        '        <span class="tok-prop">"responses"</span>: {',
        '          <span class="tok-prop">"201"</span>: { <span class="tok-prop">"description"</span>: <span class="tok-str">"Aluno matriculado c/ sucesso"</span> },',
        '          <span class="tok-prop">"409"</span>: { <span class="tok-prop">"description"</span>: <span class="tok-str">"AppError: CPF já cadastrado"</span> }',
        '        }',
        '      }',
        '    }',
        '  }',
        '}'
      ]
    }
  };

  let typingTimer = null;

  const renderCodeWithLineStream = (key) => {
    const snippet = HERO_SNIPPETS[key];
    if (!snippet) return;

    if (typingTimer) {
      window.clearInterval(typingTimer);
      typingTimer = null;
    }

    if (statusEl) statusEl.textContent = snippet.status;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      codeOutput.innerHTML = `<pre><code>${snippet.lines.join('\n')}<span class="typing-cursor" aria-hidden="true"></span></code></pre>`;
      return;
    }

    let lineIndex = 1;
    const renderCurrent = () => {
      const visibleLines = snippet.lines.slice(0, lineIndex).join('\n');
      codeOutput.innerHTML = `<pre><code>${visibleLines}<span class="typing-cursor" aria-hidden="true"></span></code></pre>`;
    };

    renderCurrent();
    typingTimer = window.setInterval(() => {
      lineIndex += 1;
      renderCurrent();
      if (lineIndex >= snippet.lines.length) {
        window.clearInterval(typingTimer);
        typingTimer = null;
      }
    }, 55);
  };

  tabsContainer.addEventListener('click', (event) => {
    const tab = event.target.closest('.window-tab');
    if (!tab) return;

    tabsContainer.querySelectorAll('.window-tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn === tab));
    });

    renderCodeWithLineStream(tab.dataset.heroTab);
  });

  renderCodeWithLineStream('fastify');
}

/**
 * Efeito de elevação no header e destaque do link ativo conforme rolagem.
 */
function initScrollNavigation() {
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    const offset = window.scrollY + 140;
    let activeId = '';

    sections.forEach((section) => {
      if (section.offsetTop <= offset) {
        activeId = `#${section.id}`;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === activeId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/**
 * Modal acessível para pré-inscrição e documentos informativos.
 */
function initModalController() {
  const backdrop = document.getElementById('app-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const enrollPanel = document.getElementById('modal-content-enroll');
  const infoPanel = document.getElementById('modal-content-info');
  const infoTitle = document.getElementById('modal-info-title');
  const infoBody = document.getElementById('modal-info-body');
  const infoOkBtn = document.getElementById('modal-info-ok');
  const enrollForm = document.getElementById('enroll-form');
  const feedbackEl = document.getElementById('enroll-feedback');

  if (!backdrop) return;

  let lastTrigger = null;

  const LEGAL_TEXTS = {
    terms: {
      title: 'Termos de Uso da Formação',
      body: 'O acesso ao curso e ao manual técnico "Engenharia de APIs em TypeScript" é individual e intransferível. O código-fonte de exemplo e os padrões arquiteturais do estudo de caso podem ser reutilizados livremente em seus projetos comerciais e corporativos.'
    },
    privacy: {
      title: 'Política de Privacidade',
      body: 'Seus dados de pré-inscrição (nome, e-mail e nível de experiência) são utilizados exclusivamente para envio da ementa e informações da turma, em conformidade com a LGPD, sem compartilhamento com terceiros.'
    }
  };

  const openModal = (mode, triggerEl) => {
    lastTrigger = triggerEl || document.activeElement;

    if (mode === 'enroll') {
      enrollPanel.hidden = false;
      infoPanel.hidden = true;
    } else if (LEGAL_TEXTS[mode]) {
      enrollPanel.hidden = true;
      infoPanel.hidden = false;
      infoTitle.textContent = LEGAL_TEXTS[mode].title;
      infoBody.textContent = LEGAL_TEXTS[mode].body;
    }

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');

    const firstFocus = mode === 'enroll' ? document.getElementById('lead-name') : infoOkBtn;
    window.setTimeout(() => firstFocus?.focus(), 60);
  };

  const closeModal = () => {
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    lastTrigger?.focus();
  };

  // Event Delegation para todos os gatilhos de abertura do modal
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-modal]');
    if (trigger) {
      openModal(trigger.dataset.openModal, trigger);
    }
  });

  closeBtn?.addEventListener('click', closeModal);
  infoOkBtn?.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && backdrop.classList.contains('is-open')) {
      closeModal();
    }
  });

  enrollForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!feedbackEl) return;

    const name = document.getElementById('lead-name')?.value.trim() || '';
    const email = document.getElementById('lead-email')?.value.trim() || '';
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    feedbackEl.className = 'form-feedback is-visible';

    if (name.length < 2 || !emailValid) {
      feedbackEl.classList.add('form-feedback--error');
      feedbackEl.textContent = 'Por favor, informe seu nome completo e um e-mail válido.';
      return;
    }

    feedbackEl.classList.add('form-feedback--success');
    feedbackEl.textContent = `Pré-inscrição confirmada para ${name}! Enviamos os detalhes da turma e o roteiro dos 13 módulos para ${email}.`;
    enrollForm.reset();
  });
}

/**
 * Orquestração principal após carregamento do DOM.
 */
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initHeroCodePreview();
  initArchitectureSimulator();
  initCurriculumTabs();
  initFaqAccordion();
  initScrollNavigation();
  initModalController();
});

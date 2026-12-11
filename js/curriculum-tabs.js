import { bindAccordionDelegation, setAccordionItemState } from './faq-accordion.js';

/**
 * Controle interativo das abas por fase e dos accordions dos 13 módulos da grade curricular.
 */
export function initCurriculumTabs() {
  const tabsBar = document.getElementById('curriculum-tabs');
  const accordionList = document.getElementById('curriculum-accordions');
  const countLabel = document.getElementById('curriculum-count-label');
  const toggleAllBtn = document.getElementById('curriculum-toggle-all');

  if (!tabsBar || !accordionList) return;

  const items = Array.from(accordionList.querySelectorAll('.accordion-item'));

  // Event Delegation para expansão/colapso individual dos módulos
  bindAccordionDelegation(accordionList, { singleOpen: false });

  const getVisibleItems = () =>
    items.filter((item) => item.getAttribute('data-hidden') !== 'true');

  const syncToggleAllButton = () => {
    if (!toggleAllBtn) return;
    const visible = getVisibleItems();
    const allOpen = visible.length > 0 && visible.every((item) => item.classList.contains('is-open'));
    toggleAllBtn.textContent = allOpen ? 'Recolher visíveis' : 'Expandir visíveis';
  };

  const applyPhaseFilter = (phase) => {
    let visibleCount = 0;

    items.forEach((item) => {
      const matches = phase === 'all' || item.dataset.phase === phase;
      item.setAttribute('data-hidden', String(!matches));
      if (matches) visibleCount += 1;
    });

    if (countLabel) {
      countLabel.textContent = `Exibindo ${visibleCount} de ${items.length} módulos completos`;
    }

    // Garante que pelo menos o primeiro módulo visível esteja aberto ao filtrar fase específica
    if (phase !== 'all') {
      const visible = getVisibleItems();
      if (visible.length > 0 && !visible.some((el) => el.classList.contains('is-open'))) {
        setAccordionItemState(visible[0], true);
      }
    }

    syncToggleAllButton();
  };

  // Event Delegation nas abas de filtro
  tabsBar.addEventListener('click', (event) => {
    const tab = event.target.closest('.tab-btn');
    if (!tab) return;

    tabsBar.querySelectorAll('.tab-btn').forEach((btn) => {
      const isSelected = btn === tab;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    applyPhaseFilter(tab.dataset.phase || 'all');
  });

  // Botão para expandir/recolher todos os módulos visíveis
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const visible = getVisibleItems();
      const shouldOpenAll = !visible.every((item) => item.classList.contains('is-open'));

      visible.forEach((item) => setAccordionItemState(item, shouldOpenAll));
      syncToggleAllButton();
    });
  }

  // Atualiza texto do botão "Expandir/Recolher Visíveis" quando um módulo individual muda
  accordionList.addEventListener('click', (event) => {
    if (event.target.closest('.accordion-trigger')) {
      syncToggleAllButton();
    }
  });

  syncToggleAllButton();
}

/**
 * Lógica reutilizável de Accordion com Event Delegation e atributos WCAG (aria-expanded / aria-controls).
 */

/**
 * Alterna o estado de abertura de um item de accordion.
 * @param {HTMLElement} item - Elemento `.accordion-item`.
 * @param {boolean} shouldOpen - Estado desejado.
 */
export function setAccordionItemState(item, shouldOpen) {
  const trigger = item.querySelector('.accordion-trigger');
  if (!trigger) return;

  item.classList.toggle('is-open', shouldOpen);
  trigger.setAttribute('aria-expanded', String(shouldOpen));
}

/**
 * Conecta Event Delegation em uma lista de accordions.
 * @param {HTMLElement} listElement - Container `.accordion-list`.
 * @param {{ singleOpen?: boolean }} [options] - Configurações de comportamento.
 */
export function bindAccordionDelegation(listElement, { singleOpen = false } = {}) {
  if (!listElement) return;

  listElement.addEventListener('click', (event) => {
    const trigger = event.target.closest('.accordion-trigger');
    if (!trigger || !listElement.contains(trigger)) return;

    const currentItem = trigger.closest('.accordion-item');
    if (!currentItem) return;

    const isOpen = trigger.getAttribute('aria-expanded') === 'true';

    if (singleOpen && !isOpen) {
      listElement.querySelectorAll('.accordion-item.is-open').forEach((openItem) => {
        if (openItem !== currentItem) {
          setAccordionItemState(openItem, false);
        }
      });
    }

    setAccordionItemState(currentItem, !isOpen);
  });
}

/**
 * Inicializa o FAQ da Seção 8.
 */
export function initFaqAccordion() {
  const faqList = document.getElementById('faq-accordions');
  bindAccordionDelegation(faqList, { singleOpen: true });
}

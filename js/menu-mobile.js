/**
 * Controle do menu hambúrguer responsivo com suporte a teclado e acessibilidade.
 */

export function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');

  if (!toggleBtn || !drawer) return;

  const setMenuState = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    drawer.setAttribute('aria-hidden', String(!isOpen));
    drawer.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('no-scroll', isOpen);
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuState(!isCurrentlyOpen);
  });

  // Event Delegation para links e botões dentro do drawer mobile
  drawer.addEventListener('click', (event) => {
    const target = event.target.closest('a, button');
    if (target) {
      setMenuState(false);
    }
  });

  // Fechar com tecla Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      setMenuState(false);
      toggleBtn.focus();
    }
  });

  // Resetar estado ao expandir para viewport desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1060 && drawer.classList.contains('is-open')) {
      setMenuState(false);
    }
  });
}

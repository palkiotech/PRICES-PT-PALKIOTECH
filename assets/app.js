/* ==========================================================================
   PalkioTech — Interacciones ligeras (Menú móvil, Toggles de planes, FAQ)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // 2. Plan Toggles (Pago Único / Plan Anual, Mensual / Anual QR)
  document.querySelectorAll('[data-toggle-group]').forEach((group) => {
    const buttons = group.querySelectorAll('[data-tab-target]');
    const scopeId = group.getAttribute('data-toggle-group');
    const helper = document.querySelector(`[data-toggle-helper="${scopeId}"]`);

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab-target');
        const helperText = btn.getAttribute('data-helper-text');

        buttons.forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', String(b === btn));
        });

        document.querySelectorAll(`[data-tab-scope="${scopeId}"]`).forEach((panel) => {
          panel.classList.toggle('active', panel.getAttribute('data-tab-panel') === target);
        });

        if (helper && helperText) {
          helper.innerHTML = helperText;
        }
      });
    });
  });

  // 3. FAQ Accordion
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq-item.open').forEach((openItem) => {
        openItem.classList.remove('open');
      });
      if (!isOpen) {
        item.classList.add('open');
      }
    });
  });
});

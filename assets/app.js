/* ==========================================================================
   PalkioTech — Interacciones ligeras (analítica, menú móvil, pestañas, FAQ)
   ========================================================================== */

/* --------------------------------------------------------------------------
   Analítica (Google Analytics 4)
   Pega aquí tu ID de medición, por ejemplo 'G-AB12CD34EF'.
   Mientras esté vacío no se carga nada de Google.
   -------------------------------------------------------------------------- */
const GA_MEASUREMENT_ID = '';

if (GA_MEASUREMENT_ID) {
  const gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(gaScript);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
}

function track(eventName, params) {
  if (typeof window.gtag === 'function') window.gtag('event', eventName, params);
}

// Cada clic a WhatsApp: qué botón fue y en qué página (para saber qué vende más)
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href*="wa.me/"]');
  if (!link) return;
  const section = link.closest('section[id], header, footer');
  track('click_whatsapp', {
    boton: (link.getAttribute('aria-label') || link.textContent).replace(/\s+/g, ' ').trim().slice(0, 100),
    pagina: location.pathname.replace(/^\//, '') || 'index.html',
    seccion: section ? (section.id || section.tagName.toLowerCase()) : 'flotante',
  });
});

document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú móvil: abre/cierra, y se cierra al elegir un enlace o con Escape
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  if (menuBtn && mobileMenu) {
    const setMenu = (open) => {
      mobileMenu.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menuBtn.textContent = open ? '✕' : '☰';
    };
    menuBtn.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
    mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  // 2. Pestañas de planes (Pago Único / Anual, Mensual / Anual)
  document.querySelectorAll('[data-toggle-group]').forEach((group) => {
    const scopeId = group.getAttribute('data-toggle-group');
    const buttons = Array.from(group.querySelectorAll('[data-tab-target]'));
    const panels = Array.from(document.querySelectorAll(`[data-tab-scope="${scopeId}"]`));
    const helper = document.querySelector(`[data-toggle-helper="${scopeId}"]`);

    // Enlaza cada pestaña con su panel (lectores de pantalla)
    buttons.forEach((btn) => {
      const target = btn.getAttribute('data-tab-target');
      const panel = panels.find((p) => p.getAttribute('data-tab-panel') === target);
      const tabId = `tab-${scopeId}-${target}`;
      btn.id = tabId;
      if (panel) {
        panel.id = panel.id || `panel-${scopeId}-${target}`;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tabId);
        btn.setAttribute('aria-controls', panel.id);
      }
    });
    if (helper) helper.setAttribute('aria-live', 'polite');

    const activate = (btn) => {
      const target = btn.getAttribute('data-tab-target');
      buttons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.classList.toggle('active', panel.getAttribute('data-tab-panel') === target);
      });
      const helperText = btn.getAttribute('data-helper-text');
      if (helper && helperText) helper.innerHTML = helperText;
    };

    buttons.forEach((btn, i) => {
      btn.tabIndex = btn.classList.contains('active') ? 0 : -1;
      btn.addEventListener('click', () => {
        activate(btn);
        track('ver_pestana_planes', { grupo: scopeId, pestana: btn.getAttribute('data-tab-target') });
      });
      // Flechas izquierda/derecha para moverse entre pestañas
      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
        activate(next);
        next.focus();
      });
    });
  });

  // 3. Preguntas frecuentes (acordeón: una abierta a la vez)
  const faqButtons = document.querySelectorAll('.faq-q');
  faqButtons.forEach((btn) => {
    btn.setAttribute('aria-expanded', String(btn.closest('.faq-item').classList.contains('open')));
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
});

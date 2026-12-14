/* Shared presentation and keyboard navigation. No data or calculation changes. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  function accessibility() {
    document.querySelectorAll('button').forEach(button => {
      if (!button.textContent.trim() && !button.hasAttribute('aria-label')) {
        const icon = button.querySelector('[data-lucide]');
        const names = { menu: 'เปิดหรือปิดเมนู', x: 'ปิด', 'refresh-cw': 'โหลดใหม่', search: 'ค้นหา', 'chevron-left': 'ก่อนหน้า', 'chevron-right': 'ถัดไป' };
        button.setAttribute('aria-label', button.title || names[icon?.getAttribute('data-lucide')] || 'ดำเนินการ');
      }
    });
    document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(field => {
      if (field.labels?.length || field.hasAttribute('aria-label') || field.hasAttribute('aria-labelledby')) return;
      const previous = field.previousElementSibling;
      const label = previous?.matches('label') ? previous.textContent.trim() : '';
      field.setAttribute('aria-label', label || field.placeholder || field.title || 'กรอกข้อมูล');
    });
    document.querySelectorAll('.table-container,.table-wrap,.table-wrapper').forEach(wrap => {
      wrap.tabIndex = 0;
      if (!wrap.hasAttribute('aria-label')) wrap.setAttribute('aria-label', 'ตารางข้อมูล เลื่อนเพื่อดูคอลัมน์เพิ่มเติม');
    });
  }
  function init() {
    accessibility();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => document.querySelectorAll('svg').forEach(svg => {
      if (motion.matches) svg.pauseAnimations?.();
      else svg.unpauseAnimations?.();
    });
    syncMotion();
    motion.addEventListener('change', syncMotion);
    if (!$('tab-overview') || typeof App === 'undefined') return;


    const navButtons = [...document.querySelectorAll('[data-tab-btn]')];
    const toggles = [...document.querySelectorAll('[onclick="App.toggleSidebar()"]')];
    const sidebar = $('sidebar');
    const overlay = $('ux-overlay');
    let returnFocus;
    function syncNavigation() {
      const open = innerWidth < 1024 && !sidebar.classList.contains('hidden');
      overlay.hidden = !open;
      document.body.classList.toggle('ux-nav-open', open);
      toggles.forEach(b => { b.setAttribute('aria-controls', 'sidebar'); b.setAttribute('aria-expanded', String(open || (innerWidth >= 1024 && !sidebar.classList.contains('lg:hidden')))); });
      sidebar.setAttribute('aria-label', 'เมนูระบบ Laser Engineer');
      if (open) { sidebar.setAttribute('role', 'dialog'); sidebar.setAttribute('aria-modal', 'true'); }
      else { sidebar.removeAttribute('role'); sidebar.removeAttribute('aria-modal'); }
      navButtons.forEach(b => {
        if (b.dataset.tabBtn === App.currentTab) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
    }
    const toggle = App.toggleSidebar.bind(App);
    App.toggleSidebar = () => {
      const wasClosed = sidebar.classList.contains('hidden');
      if (wasClosed) returnFocus = document.activeElement;
      toggle(); syncNavigation();
      if (innerWidth < 1024) {
        if (wasClosed) sidebar.querySelector('button').focus();
        else returnFocus?.focus();
      }
    };
    const switchTab = App.switchTab.bind(App);
    App.switchTab = tab => {
      switchTab(tab);
      if (innerWidth < 1024) { sidebar.classList.add('hidden'); sidebar.classList.remove('flex'); }
      syncNavigation();
      if (innerWidth < 1024) { $('tab-title').tabIndex = -1; $('tab-title').focus({ preventScroll: true }); }
      accessibility();
    };
    overlay.addEventListener('click', () => { if (!overlay.hidden) App.toggleSidebar(); });
    document.addEventListener('keydown', e => {
      if (overlay.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); App.toggleSidebar(); }
      if (e.key === 'Tab') {
        const focusable = [...sidebar.querySelectorAll('button,a,input,select')].filter(el => el.getClientRects().length && !el.disabled);
        const first = focusable[0], last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', syncNavigation);
    syncNavigation();
        document.querySelectorAll('#tab-overview [onclick]').forEach(card => {
      if (card.tagName === 'BUTTON') return;
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
      });
    });
  }
  document.addEventListener('DOMContentLoaded', init);
})();

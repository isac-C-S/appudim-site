/* Progressive enhancement: all examples and links remain usable without JavaScript. */
(() => {
  'use strict';
  const tablist = document.querySelector('.product-tabs');
  const tabs = [...tablist.querySelectorAll('[role=tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const gsap = window.gsap;
  let panelTween;

  function selectTab(index, moveFocus = false) {
    panelTween?.kill();
    panels.forEach(panel => {
      const preview = panel.querySelector('.app-preview');
      preview.style.removeProperty('transform');
      preview.style.removeProperty('opacity');
    });
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (moveFocus) {
      tabs[index].focus();
      // Keep the example shareable without adding a history entry per selection.
      try { history.replaceState(null, '', '#'+panels[index].id); } catch { /* Some local-file browsers restrict history. */ }
    }
    if (gsap && !reducedMotion.matches && moveFocus) {
      panelTween = gsap.fromTo(panels[index].querySelector('.app-preview'), {
        y: 6, opacity: .75
      }, {
        y: 0, opacity: 1, duration: .24, ease: 'power2.out',
        clearProps: 'transform,opacity', overwrite: true
      });
    }
  }
  panels.forEach((panel, index) => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabs[index].id);
    panel.tabIndex = 0;
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index, true));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      selectTab(target, true);
    });
  });
  // A copied URL can open an example directly, without making contact automatically.
  const requestedPanel = panels.findIndex(panel => '#'+panel.id === location.hash);
  selectTab(requestedPanel < 0 ? 0 : requestedPanel);
  tablist.hidden = false;
  document.documentElement.classList.add('tabs-enabled');
  window.addEventListener('hashchange', () => {
    const index = panels.findIndex(panel => '#'+panel.id === location.hash);
    if (index >= 0) selectTab(index);
  });

  reducedMotion.addEventListener('change', () => {
    panelTween?.progress(1).kill();
  });
  if (!gsap) return;
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const intro = gsap.timeline({ defaults: { ease: 'power2.out' } });
    intro.from('.hero-photo', { scale: 1.025, duration: .65, clearProps: 'transform' }, 0)
      .from('.order-ticket', { y: 12, duration: .45, clearProps: 'transform' }, .13);
    const finishWhenHidden = () => { if (document.hidden) { intro.progress(1); panelTween?.progress(1); } };
    document.addEventListener('visibilitychange', finishWhenHidden);
    return () => document.removeEventListener('visibilitychange', finishWhenHidden);
  });
})();

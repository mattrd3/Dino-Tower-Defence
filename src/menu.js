(() => {
  const byId = id => document.getElementById(id);

  function relayoutGame() {
    window.dispatchEvent(new Event('resize'));
    if (window.__JO_SCENE?.scale?.refresh) window.__JO_SCENE.scale.refresh();
  }

  function initTitleOverlay() {
    const overlay = byId('titleOverlay');
    const play = byId('playBtn');
    const how = byId('howBtn');
    const howText = byId('howText');

    const seen = localStorage.getItem('jurassic-outpost-title-v1') === 'seen';
    if (overlay && (navigator.webdriver || seen)) {
      overlay.classList.add('hidden');
    }

    if (play && overlay) {
      play.addEventListener('click', () => {
        localStorage.setItem('jurassic-outpost-title-v1', 'seen');
        overlay.classList.add('hidden');
        document.body.classList.remove('panel-collapsed');
        setTimeout(relayoutGame, 80);
      });
    }

    if (how && howText) {
      how.addEventListener('click', () => howText.classList.toggle('hidden'));
    }
  }

  function initMobilePanel() {
    const toggle = byId('panelToggle');
    if (!toggle) return;

    const syncLabel = () => {
      toggle.textContent = document.body.classList.contains('panel-collapsed') ? 'Controls' : 'Hide Controls';
    };

    toggle.addEventListener('click', () => {
      document.body.classList.toggle('panel-collapsed');
      syncLabel();
      setTimeout(relayoutGame, 80);
    });

    document.body.classList.remove('panel-collapsed');
    syncLabel();
  }

  function initOrientationHandling() {
    ['resize', 'orientationchange'].forEach(eventName => {
      window.addEventListener(eventName, () => {
        setTimeout(relayoutGame, 120);
        setTimeout(relayoutGame, 420);
      });
    });
  }

  function initSafeMapSwitching() {
    const mapList = byId('mapList');
    if (!mapList) return;

    mapList.addEventListener('click', event => {
      const pill = event.target.closest('.pill');
      if (!pill || pill.textContent.includes('🔒')) return;
      setTimeout(() => window.location.reload(), 80);
    });
  }

  function initKeyboardControls() {
    window.addEventListener('keydown', event => {
      if (event.target.matches('input,select,textarea')) return;
      if (event.key === ' ' && !event.repeat) { event.preventDefault(); byId('pauseBtn')?.click(); }
      if (event.key.toLowerCase() === 's' && !event.repeat) byId('speedBtn')?.click();
    });
  }

  function initInfoSheets() {
    const sheets = [...document.querySelectorAll('.infoSheet')];
    const open = id => {
      sheets.forEach(sheet => sheet.classList.add('hidden'));
      byId(id)?.classList.remove('hidden');
    };
    const closeAll = () => sheets.filter(sheet => sheet.id !== 'levelCompletePanel').forEach(sheet => sheet.classList.add('hidden'));

    byId('missionBtn')?.addEventListener('click', () => open('missionPanel'));
    byId('mapBtn')?.addEventListener('click', () => open('mapPanel'));
    document.querySelectorAll('[data-close-sheet]').forEach(button => button.addEventListener('click', closeAll));
    sheets.forEach(sheet => sheet.addEventListener('pointerdown', event => { if (event.target === sheet) closeAll(); }));
    window.addEventListener('keydown', event => { if (event.key === 'Escape') closeAll(); });
  }

  window.addEventListener('DOMContentLoaded', () => {
    initTitleOverlay();
    initMobilePanel();
    initOrientationHandling();
    initKeyboardControls();
    initSafeMapSwitching();
    initInfoSheets();
    setTimeout(relayoutGame, 120);
  });
})();

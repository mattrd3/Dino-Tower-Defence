(() => {
  const SETTINGS_KEY = 'jurassic-outpost-settings-v1';
  const PROGRESS_KEY = 'jurassic-outpost-progress-v1';
  const $ = id => document.getElementById(id);

  const defaults = { audioEnabled: true, effectsVolume: 70, highContrast: false, largeText: false };
  const loadSettings = () => {
    try { return { ...defaults, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}) }; }
    catch { return { ...defaults }; }
  };
  const saveSettings = settings => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  const settings = loadSettings();

  function applyAccessibility() {
    document.documentElement.classList.toggle('high-contrast', !!settings.highContrast);
    document.documentElement.classList.toggle('large-text', !!settings.largeText);
  }
  applyAccessibility();

  let audioCtx = null;
  let lastSoundAt = 0;
  const noiseBuffers = new Map();

  function ensureAudio() {
    if (!settings.audioEnabled) return null;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function tone(freq = 440, duration = 0.08, type = 'sine', volume = 0.04, slideTo = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume * (settings.effectsVolume / 100), now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function noise(duration = 0.12, volume = 0.035, frequency = 900) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const key = `${ctx.sampleRate}:${duration}`;
    let buffer = noiseBuffers.get(key);
    if (!buffer) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      noiseBuffers.set(key, buffer);
    }
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(volume * (settings.effectsVolume / 100), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }

  function play(name) {
    if (!settings.audioEnabled) return;
    const now = Date.now();
    if (now - lastSoundAt < 45 && name !== 'boss') return;
    lastSoundAt = now;
    if (name === 'tap') tone(520, 0.045, 'triangle', 0.025);
    else if (name === 'build') { tone(420, 0.06, 'square', 0.025); setTimeout(() => tone(650, 0.06, 'triangle', 0.025), 55); }
    else if (name === 'upgrade') { tone(620, 0.07, 'triangle', 0.035); setTimeout(() => tone(920, 0.08, 'triangle', 0.03), 70); }
    else if (name === 'sell') tone(260, 0.09, 'sawtooth', 0.025, 180);
    else if (name === 'wave') { tone(330, 0.09, 'square', 0.035); setTimeout(() => tone(495, 0.12, 'square', 0.03), 90); }
    else if (name === 'boss') { tone(120, 0.22, 'sawtooth', 0.05, 80); setTimeout(() => tone(95, 0.28, 'sawtooth', 0.04, 70), 180); }
    else if (name === 'clear') { tone(700, 0.08, 'triangle', 0.035); setTimeout(() => tone(980, 0.12, 'triangle', 0.035), 80); }
    else if (name === 'damage') tone(180, 0.08, 'sawtooth', 0.022, 130);
    else if (name === 'ranger') { noise(0.045, 0.018, 2600); tone(980, 0.045, 'square', 0.018, 620); }
    else if (name === 'cannon') { noise(0.18, 0.055, 620); tone(130, 0.16, 'sine', 0.05, 72); }
    else if (name === 'cryo') { noise(0.13, 0.022, 4200); tone(1240, 0.12, 'triangle', 0.025, 520); }
    else if (name === 'defeat') { noise(0.11, 0.025, 820); tone(240, 0.1, 'triangle', 0.02, 150); }
    else if (name === 'breach') { noise(0.24, 0.055, 480); tone(95, 0.24, 'sawtooth', 0.045, 55); }
  }

  function progressSummary() {
    let p = null;
    try { p = JSON.parse(localStorage.getItem(PROGRESS_KEY)); } catch {}
    if (!p) return 'No saved progress yet.';
    const stars = Object.entries(p.stars || {}).map(([map, count]) => `${map}: ${'★'.repeat(count) || '0'}`).join(' · ') || 'No map stars yet';
    const unlocked = (p.unlocked || ['jungle']).join(', ');
    const mapBests = Object.entries(p.bestByMap || {}).map(([map, rec]) => `${map}: W${rec.bestWave || 0}${rec.stars ? ` ${'★'.repeat(rec.stars)}` : ''}`).join(' · ') || 'No per-map records yet';
    const survival = Object.entries(p.survival || {}).map(([map, rec]) => `${map}: S${rec.bestWave || 0}`).join(' · ') || 'No survival records yet';
    return `Best wave: ${p.bestWave || 0}\nElite kills: ${p.eliteKills || 0}\nCurrent map: ${p.currentMap || 'jungle'}\nUnlocked: ${unlocked}\nStars: ${stars}\nMap records: ${mapBests}\nSurvival: ${survival}\nRuns: ${p.runs || 0}`;
  }

  function performanceSummary() {
    const perf = window.__JO_PERF;
    const scene = window.__JO_SCENE;
    if (!perf) return 'Diagnostics not ready yet.';
    return [
      `Build: ${perf.version || 'unknown'}`,
      `Current / average frame: ${perf.lastFrameMs || 0}ms / ${perf.avgFrameMs || 0}ms`,
      `Long frames: ${perf.visibleLongFrames || 0} visible, ${perf.hiddenLongFrames || 0} hidden`,
      `Worst frame: ${perf.maxFrameMs || 0}ms`,
      `Enemies now / peak: ${scene?.enemies?.length || 0} / ${perf.maxEnemies || 0}`,
      `Effects now / peak: ${scene?.activeEffects || 0} / ${perf.maxActiveEffects || 0}`,
      `Projectiles peak: ${perf.maxActiveProjectiles || 0}`,
      `Skipped visuals: labels ${perf.skippedLabels || 0}, effects ${perf.skippedEffects || 0}, hits ${perf.skippedHitVisuals || 0}, projectiles ${perf.skippedProjectiles || 0}`,
      `Target candidate peak: ${perf.maxTargetCandidates || 0}`
    ].join('\n');
  }

  function injectPanel() {
    if ($('settingsPanel')) return;
    const panel = document.createElement('div');
    panel.id = 'settingsPanel';
    panel.className = 'settingsPanel hidden';
    panel.innerHTML = `
      <div class="settingsCard">
        <div class="settingsHeader"><strong>Settings</strong><button id="settingsClose" type="button">×</button></div>
        <button id="settingsAudio" type="button">Audio On</button>
        <div class="settingsLabel">Accessibility & Audio</div>
        <label class="settingsControl" for="effectsVolume"><span>Effects volume <output id="effectsVolumeValue">70%</output></span><input id="effectsVolume" type="range" min="0" max="100" step="5" value="70"></label>
        <label class="settingsSwitch"><input id="highContrast" type="checkbox"> High contrast</label>
        <label class="settingsSwitch"><input id="largeText" type="checkbox"> Larger text</label>
        <label class="settingsSwitch"><input id="reducedMotion" type="checkbox"> Reduce motion</label>
        <label class="settingsControl" for="difficultyMode"><span>Challenge level</span><select id="difficultyMode"><option value="scout">Scout — gentler enemy health</option><option value="standard">Standard — intended experience</option><option value="veteran">Veteran — tougher, richer rewards</option></select></label>
        <button id="resetTutorial" type="button">Replay Tutorial</button>
        <div class="settingsLabel">Install & Offline</div>
        <button id="installApp" type="button" class="hidden">Install Jurassic Outpost</button>
        <button id="updateApp" type="button" class="hidden">Update Game</button>
        <div id="installStatus" class="settingsNote">Offline play is prepared after the first successful load.</div>
        <div class="settingsLabel">Saved Progress</div>
        <pre id="progressSummary"></pre>
        <button id="copyProgress" type="button">Copy Progress Backup</button>
        <div class="settingsNote">Export a backup before clearing progress. Clearing removes campaign unlocks, records, and rewards from this device.</div>
        <button id="importProgress" type="button">Import Progress Backup</button>
        <div class="settingsLabel">Performance Diagnostics</div>
        <pre id="performanceSummary"></pre>
        <button id="copyDiagnostics" type="button">Copy Diagnostics</button>
        <button id="clearProgress" type="button" class="danger">Clear Saved Progress</button>
      </div>`;
    document.body.appendChild(panel);

    const style = document.createElement('style');
    style.textContent = `
      .settingsPanel{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0008;padding:16px}.settingsPanel.hidden{display:none}
      .settingsCard{width:min(420px,94vw);background:linear-gradient(180deg,#14251f,#08110d);border:1px solid #456553;border-radius:18px;padding:14px;color:#eef7f0;box-shadow:0 24px 70px #000c}
      .settingsHeader{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.settingsHeader strong{font-size:20px}.settingsHeader button{width:36px;height:36px;border-radius:999px;border:1px solid #456553;background:#20362d;color:#eef7f0;font-size:22px}
      #settingsAudio,#copyProgress,#importProgress,#copyDiagnostics,#clearProgress,#resetTutorial,#installApp,#updateApp{width:100%;padding:11px;border-radius:12px;border:1px solid #456553;background:#1a2a23;color:#eef7f0;font-weight:800;margin:6px 0}.settingsLabel{margin:12px 0 6px;color:#97f27a;font-size:11px;text-transform:uppercase;letter-spacing:.12em}
      .settingsControl{display:grid;gap:7px;margin:7px 0 10px;color:#d9efe0;font-size:13px}.settingsControl span{display:flex;justify-content:space-between}.settingsControl output{color:#97f27a;font-weight:800}.settingsControl input{width:100%;accent-color:#97f27a}.settingsControl select{width:100%;border:1px solid #456553;border-radius:9px;padding:9px;background:#0b1913;color:#eef7f0}.settingsSwitch{display:block;margin:8px 0;color:#d9efe0;font-size:13px}.settingsSwitch input{accent-color:#97f27a}
      .settingsNote{margin:4px 0 8px;color:#a7bbad;font-size:12px;line-height:1.35}
      #progressSummary,#performanceSummary{white-space:pre-wrap;background:#07100d;border:1px solid #355145;border-radius:12px;padding:10px;color:#cfe4d6;font:12px/1.4 system-ui;margin:0 0 8px;max-height:148px;overflow:auto}.danger{border-color:#ff886e!important;color:#ffd1c4!important}
      @media(max-width:900px){.settingsCard{padding:12px}.settingsHeader strong{font-size:17px}#progressSummary{font-size:11px}}
    `;
    document.head.appendChild(style);
  }

  function render() {
    const audioBtn = $('audioBtn');
    const settingsAudio = $('settingsAudio');
    const label = settings.audioEnabled ? 'Audio On' : 'Audio Off';
    if (audioBtn) audioBtn.textContent = label;
    if (settingsAudio) settingsAudio.textContent = label;
    const effectsVolume = $('effectsVolume');
    const effectsVolumeValue = $('effectsVolumeValue');
    if (effectsVolume) effectsVolume.value = String(settings.effectsVolume);
    if (effectsVolumeValue) effectsVolumeValue.textContent = `${settings.effectsVolume}%`;
    if ($('highContrast')) $('highContrast').checked = !!settings.highContrast;
    if ($('largeText')) $('largeText').checked = !!settings.largeText;
    if ($('reducedMotion')) $('reducedMotion').checked = localStorage.getItem('jo-reduce-motion') === '1';
    if ($('difficultyMode') && window.__JO_EXPEDITION) $('difficultyMode').value = window.__JO_EXPEDITION.state.difficulty || 'standard';
    const install = $('installApp');
    const installStatus = $('installStatus');
    const installReady = !!window.__JO_PWA?.canInstall;
    const updateReady = !!window.__JO_PWA?.updateReady;
    if (install) install.classList.toggle('hidden', !installReady);
    if ($('updateApp')) $('updateApp').classList.toggle('hidden', !updateReady);
    if (installStatus) installStatus.textContent = !navigator.onLine ? 'Offline mode: using the most recently saved game files.' : updateReady ? 'A new game version is ready. Update when convenient.' : installReady ? 'Install for a focused, standalone play experience.' : 'Offline play is prepared after the first successful load. If Install is unavailable, use your browser’s Add to Home Screen option.';
    applyAccessibility();
    const summary = $('progressSummary');
    if (summary) summary.textContent = progressSummary();
    const perf = $('performanceSummary');
    if (perf) perf.textContent = performanceSummary();
  }

  function toggleAudio() {
    settings.audioEnabled = !settings.audioEnabled;
    saveSettings(settings);
    render();
    if (settings.audioEnabled) play('clear');
  }

  function attach() {
    injectPanel();
    render();
    $('audioBtn')?.addEventListener('click', () => { toggleAudio(); play('tap'); });
    $('settingsBtn')?.addEventListener('click', () => { $('settingsPanel')?.classList.remove('hidden'); render(); play('tap'); });
    $('settingsClose')?.addEventListener('click', () => { $('settingsPanel')?.classList.add('hidden'); play('tap'); });
    $('settingsAudio')?.addEventListener('click', toggleAudio);
    $('effectsVolume')?.addEventListener('input', event => {
      settings.effectsVolume = Number(event.target.value);
      saveSettings(settings);
      render();
      if (settings.effectsVolume) play('tap');
    });
    $('highContrast')?.addEventListener('change', event => {
      settings.highContrast = event.target.checked;
      saveSettings(settings);
      render();
      play('tap');
    });
    $('largeText')?.addEventListener('change', event => {
      settings.largeText = event.target.checked;
      saveSettings(settings);
      render();
      play('tap');
    });
    $('reducedMotion')?.addEventListener('change', event => {
      window.__JO_EXPEDITION?.setReducedMotion(event.target.checked);
      play('tap');
    });
    $('difficultyMode')?.addEventListener('change', event => {
      window.__JO_EXPEDITION?.setDifficulty(event.target.value);
    });
    $('resetTutorial')?.addEventListener('click', () => {
      localStorage.removeItem('jurassic-outpost-tutorial-v1');
      play('clear');
      setTimeout(() => location.reload(), 150);
    });
    $('installApp')?.addEventListener('click', async () => {
      const installed = await window.__JO_PWA?.install();
      if (installed) play('clear');
      render();
    });
    $('updateApp')?.addEventListener('click', () => location.reload());
    window.addEventListener('jo:pwa-change', render);
    window.addEventListener('online', render);
    window.addEventListener('offline', render);
    $('copyProgress')?.addEventListener('click', async () => {
      const payload = localStorage.getItem(PROGRESS_KEY) || '{}';
      await navigator.clipboard?.writeText(payload);
      play('clear');
    });
    $('importProgress')?.addEventListener('click', () => {
      const payload = prompt('Paste your saved progress backup:');
      if (!payload) return;
      try {
        const parsed = JSON.parse(payload);
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(parsed));
        play('clear');
        setTimeout(() => location.reload(), 150);
      } catch {
        alert('That progress backup was not valid JSON.');
      }
    });
    $('copyDiagnostics')?.addEventListener('click', async () => {
      await navigator.clipboard?.writeText(performanceSummary());
      play('clear');
    });
    $('clearProgress')?.addEventListener('click', () => {
      if (!confirm('Clear all campaign unlocks, records, rewards, and local progress from this device? This cannot be undone without a backup.')) return;
      localStorage.removeItem(PROGRESS_KEY);
      play('damage');
      setTimeout(() => location.reload(), 150);
    });

    document.querySelectorAll('button,.towerCard,.pill').forEach(node => node.addEventListener('pointerdown', () => play('tap')));
    $('startWave')?.addEventListener('click', () => {
      const wave = $('wave')?.textContent || '';
      if (wave.startsWith('9/') || wave.startsWith('10/')) play('boss'); else play('wave');
    });
    $('upgradeBtn')?.addEventListener('click', () => { if (!$('upgradeBtn')?.disabled) play('upgrade'); });
    $('sellBtn')?.addEventListener('click', () => { if (!$('sellBtn')?.disabled) play('sell'); });

    const log = $('log');
    if (log) {
      let last = log.textContent;
      new MutationObserver(() => {
        const next = log.textContent || '';
        if (next === last) return;
        last = next;
        if (/built/i.test(next)) play('build');
        if (/upgraded/i.test(next)) play('upgrade');
        if (/breached|overrun|failed/i.test(next)) play('damage');
        if (/secured|area clear/i.test(next)) play('clear');
      }).observe(log, { childList: true, characterData: true, subtree: true });
    }
  }

  window.JOSettingsSound = { play, settings, diagnostics: () => ({ noiseBuffers: noiseBuffers.size }) };
  window.addEventListener('DOMContentLoaded', attach);
})();

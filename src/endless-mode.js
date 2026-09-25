(() => {
  const CAMPAIGN_WAVES = WAVES.length;
  const ENDLESS_CAP = 999;

  function survivalLevelFor(nextWaveNumber) {
    return Math.max(0, nextWaveNumber - CAMPAIGN_WAVES);
  }

  function survivalWave(nextWaveNumber) {
    const level = survivalLevelFor(nextWaveNumber);
    const tier = Math.floor(level / 3);
    const bossWave = level > 0 && level % 5 === 0;
    const def = {
      compy: Math.min(42, 14 + level * 2),
      raptor: Math.min(26, 6 + level + tier),
      dilo: Math.min(18, Math.max(3, Math.floor(level * 0.8))),
      trike: Math.min(14, Math.max(2, Math.floor(level * 0.55)))
    };
    if (bossWave) def.rex = Math.min(3, 1 + Math.floor(level / 15));
    return def;
  }

  function ensureProgressShape() {
    if (!PROGRESS.survival) PROGRESS.survival = {};
    if (!PROGRESS.survival[STATE.mapId]) PROGRESS.survival[STATE.mapId] = { bestWave: 0, runs: 0 };
    return PROGRESS.survival[STATE.mapId];
  }

  function recordSurvivalProgress() {
    const level = survivalLevelFor(STATE.wave);
    if (level <= 0) return;
    const rec = ensureProgressShape();
    rec.bestWave = Math.max(rec.bestWave || 0, level);
    saveProgress();
  }

  const originalRender = UI.render.bind(UI);
  UI.render = function patchedRender() {
    originalRender();
    const survivalLevel = survivalLevelFor(STATE.wave);
    if (this.wave) this.wave.textContent = survivalLevel > 0 ? `S${survivalLevel}` : `${STATE.wave}/10`;
    if (this.status && survivalLevel > 0 && !STATE.over) this.status.textContent = STATE.activeWaves > 0 ? 'Survival' : 'Ready';
    if (this.start && !STATE.over) {
      const finalCampaignActive = STATE.wave === CAMPAIGN_WAVES && STATE.activeWaves > 0;
      this.start.disabled = finalCampaignActive || STATE.wave >= ENDLESS_CAP;
      if (finalCampaignActive) this.start.textContent = 'FINAL WAVE IN PROGRESS';
      else if (survivalLevel > 0) this.start.textContent = STATE.activeWaves > 0 ? 'LAUNCH NEXT SURVIVAL WAVE' : 'START SURVIVAL WAVE';
      else if (STATE.wave === CAMPAIGN_WAVES) this.start.textContent = 'START SURVIVAL WAVE';
      else this.start.textContent = STATE.activeWaves > 0 ? 'LAUNCH NEXT WAVE EARLY' : 'START NEXT WAVE';
    }
  };

  UI.renderPreview = function patchedPreview() {
    const nextWaveNumber = STATE.wave + 1;
    const survivalLevel = survivalLevelFor(nextWaveNumber);
    const def = survivalLevel > 0 ? survivalWave(nextWaveNumber) : WAVES[Math.min(STATE.wave, WAVES.length - 1)];
    if (this.previewTitle) this.previewTitle.textContent = survivalLevel > 0 ? `Survival Wave ${survivalLevel}` : `Next: Wave ${nextWaveNumber}`;
    if (!this.previewList) return;
    const signature = `${nextWaveNumber}|${STATE.activeWaves}|${ensureProgressShape().bestWave || 0}`;
    if (this._endlessPreviewSignature === signature) return;
    this._endlessPreviewSignature = signature;
    this.previewList.innerHTML = '';
    Object.entries(def || {}).forEach(([type, count]) => {
      const span = document.createElement('span');
      span.className = 'pill ' + (type === 'rex' ? 'boss' : '');
      span.textContent = `${ENEMIES[type].name} x${count} · ${enemyIntel(type)}${survivalLevel > 0 ? ' · escalating' : ''}`;
      this.previewList.appendChild(span);
    });
    const rec = ensureProgressShape();
    if (this.previewHint) {
      this.previewHint.textContent = survivalLevel > 0
        ? `${recommendedResponse(def)} Best on this map: S${rec.bestWave || 0}.`
        : recommendedResponse(def);
    }
  };

  UI.renderProgress = function patchedProgress() {
    if (this.sectorName) this.sectorName.textContent = `${mapName()} · ${mapConfig().label}`;
    if (this.bestWave) {
      const rec = ensureProgressShape();
      this.bestWave.textContent = `${PROGRESS.bestWave || 0} / S${rec.bestWave || 0}`;
    }
    if (this.eliteKills) this.eliteKills.textContent = PROGRESS.eliteKills || 0;
    this.renderMaps();
  };

  function markCampaignComplete() {
    if (!PROGRESS.stars) PROGRESS.stars = {};
    if (!PROGRESS.unlocked) PROGRESS.unlocked = ['jungle'];
    const next = nextMap();
    if (next && !PROGRESS.unlocked.includes(next.id)) PROGRESS.unlocked.push(next.id);
    PROGRESS.stars[STATE.mapId] = Math.max(PROGRESS.stars[STATE.mapId] || 0, rating());
    saveProgress();
  }

  function showLevelComplete() {
    const panel = document.getElementById('levelCompletePanel');
    const next = nextMap();
    document.getElementById('levelCompleteTitle').textContent = `${mapName()} Complete`;
    document.getElementById('completionStars').textContent = '★'.repeat(rating());
    const run = STATE.runStats || {};
    const seconds = Math.max(0, Math.round((Date.now() - (run.startedAt || Date.now())) / 1000));
    const report = `Run: ${run.score || 0} score · ${run.kills || 0} contained · ${run.towersBuilt || 0} towers · ${run.upgrades || 0} upgrades · ${run.leaks || 0} leaks · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}.`;
    document.getElementById('completionSummary').textContent = `${next ? `${next.name} is unlocked. Continue the expedition or hold this sector in Survival.` : 'The campaign is secure. Hold this sector in Survival while the next chapter is prepared.'} ${report}`;
    document.getElementById('storyTeaser').textContent = STORY_BEATS[Math.min(MAPS.findIndex(map => map.id === STATE.mapId) + 1, STORY_BEATS.length - 1)];
    const nextButton = document.getElementById('nextLevelBtn');
    nextButton.textContent = next ? `CONTINUE TO ${next.name.toUpperCase()}` : 'CAMPAIGN COMPLETE';
    nextButton.disabled = !next;
    nextButton.onclick = () => {
      if (!next) return;
      PROGRESS.currentMap = next.id;
      STATE.mapId = next.id;
      saveProgress();
      window.location.reload();
    };
    document.getElementById('survivalModeBtn').onclick = () => {
      panel.classList.add('hidden');
      STATE.paused = false;
      STATE.over = false;
      UI.log('Survival unlocked. Reinforce the sector, then launch Survival Wave 1.');
      UI.render();
    };
    STATE.paused = true;
    panel.classList.remove('hidden');
  }

  GameScene.prototype.startWave = function patchedStartWave() {
    if (STATE.over) return;
    const nextWaveNumber = STATE.wave + 1;
    const survivalLevel = survivalLevelFor(nextWaveNumber);
    const def = survivalLevel > 0 ? survivalWave(nextWaveNumber) : WAVES[STATE.wave];
    if (!def) return;
    Object.entries(def).forEach(([type, count]) => {
      for (let i = 0; i < count; i++) STATE.queue.push(type);
    });
    Phaser.Utils.Array.Shuffle(STATE.queue);
    STATE.wave++;
    STATE.active = true;
    STATE.activeWaves++;
    STATE.timer = Math.min(STATE.timer, 0);
    updateProgress();
    recordSurvivalProgress();
    if (STATE.wave === 6) UI.log('Large herd leaders now detected.');
    const routeEvent = mapConfig().routeEvents?.[STATE.wave];
    if (routeEvent) {
      this.tacticalAlert?.('NEW TRAIL OPEN', 0xffe58a);
      UI.log(routeEvent);
    }
    if (STATE.wave === CAMPAIGN_WAVES || (survivalLevel > 0 && survivalLevel % 5 === 0)) this.bossWarning();
    UI.log(survivalLevel > 0 ? `Survival Wave ${survivalLevel} launched.` : `Wave ${STATE.wave} launched.`);
    UI.render();
    this.advanceTutorial?.('wave');
  };

  GameScene.prototype.allWavesComplete = function patchedAllWavesComplete() {
    STATE.active = false;
    STATE.activeWaves = 0;
    const survivalLevel = survivalLevelFor(STATE.wave);
    STATE.credits += survivalLevel > 0 ? 75 + survivalLevel * 12 + STATE.elitesDefeated * 5 : 45 + STATE.wave * 8 + STATE.elitesDefeated * 5;
    updateProgress();
    if (STATE.wave >= CAMPAIGN_WAVES) {
      markCampaignComplete();
      recordSurvivalProgress();
      UI.log(survivalLevel > 0 ? `Survival Wave ${survivalLevel} cleared. Best saved.` : 'Campaign cleared. Choose the next sector or Survival.');
      if (survivalLevel === 0) showLevelComplete();
    } else {
      UI.log(`Area clear. ${nextUnlockText()} Elite takedowns: ${STATE.elitesDefeated}.`);
    }
    UI.render();
    this.highlightPads();
  };

  GameScene.prototype.refreshInMapHud = function patchedInMapHud() {
    if (!this.hudCredits) return;
    const survivalLevel = survivalLevelFor(STATE.wave);
    this.hudCredits.setText(`CREDITS ${STATE.credits}`);
    this.hudLives.setText(`LIVES ${STATE.lives}`);
    this.hudWave.setText(survivalLevel > 0 ? `SURVIVAL S${survivalLevel}` : `WAVE ${STATE.wave}/${CAMPAIGN_WAVES}`);
  };

  window.__JO_MODE = { CAMPAIGN_WAVES, ENDLESS_CAP, survivalLevelFor };
})();

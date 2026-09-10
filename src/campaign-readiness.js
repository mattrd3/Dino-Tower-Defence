(() => {
  const REWARDS = {
    jungle: { name: 'Long-range optics', detail: 'Rangers gain +12 range.', rangerRange: 12 },
    canyon: { name: 'Salvage protocol', detail: 'Start each run with +35 credits.', startingCredits: 35 },
    marsh: { name: 'Coolant reserve', detail: 'Cryo towers gain +10 range.', cryoRange: 10 }
  };

  function rewardFor(mapId) { return REWARDS[mapId]; }
  function earnedRewards() { return Object.keys(PROGRESS.rewards || {}).filter(id => PROGRESS.rewards[id]); }
  function rewardSummary() { return earnedRewards().map(id => REWARDS[id]?.name).filter(Boolean).join(' · ') || 'Clear sectors to unlock expedition perks.'; }
  function grantReward(mapId) {
    const reward = rewardFor(mapId);
    if (!reward || PROGRESS.rewards?.[mapId]) return null;
    PROGRESS.rewards ||= {};
    PROGRESS.rewards[mapId] = true;
    saveProgress();
    return reward;
  }
  const MEDALS = [
    { id: 'perfect', name: 'Perfect perimeter', detail: 'Finish with all 20 lives.', earned: run => STATE.lives === 20 },
    { id: 'lean', name: 'Lean command', detail: 'Finish with five or fewer towers.', earned: run => (run.towersBuilt || 0) <= 5 },
    { id: 'veteran', name: 'Veteran builder', detail: 'Install three tower upgrades.', earned: run => (run.upgrades || 0) >= 3 }
  ];
  function recordMedals(mapId) {
    const run = STATE.runStats || {};
    PROGRESS.medals ||= {};
    const earned = MEDALS.filter(medal => medal.earned(run)).map(medal => medal.id);
    const existing = PROGRESS.medals[mapId] || [];
    const fresh = earned.filter(id => !existing.includes(id));
    PROGRESS.medals[mapId] = [...new Set([...existing, ...earned])];
    saveProgress();
    return { earned: fresh, total: PROGRESS.medals[mapId] };
  }

  function masterySummary(mapId) {
    return `${(PROGRESS.medals?.[mapId] || []).length}/${MEDALS.length} mastery medals`;
  }
  function masteryCount(mapId) {
    return (PROGRESS.medals?.[mapId] || []).length;
  }
  function renderMedals(mapId) {
    const target = document.getElementById('completionMedals');
    if (!target) return;
    const result = recordMedals(mapId);
    target.innerHTML = MEDALS.map(medal => {
      const earned = result.total.includes(medal.id);
      const fresh = result.earned.includes(medal.id);
      return `<div class="medalLine${earned ? ' earned' : ''}"><strong>${earned ? '★ ' : '○ '}${medal.name}</strong><span>${earned ? (fresh ? 'NEW' : 'Earned') : medal.detail}</span></div>`;
    }).join('');
  }
  function renderMasteryDirectives() {
    const target = document.getElementById('masteryDirectivesContent');
    if (!target) return;
    const earned = PROGRESS.medals?.[STATE.mapId] || [];
    target.innerHTML = MEDALS.map(medal => {
      const complete = earned.includes(medal.id);
      return `<div class="recordLine${complete ? ' complete' : ''}"><strong>${complete ? '★ ' : '○ '}${medal.name}</strong><span>${complete ? 'Earned' : medal.detail}</span></div>`;
    }).join('');
  }

  const originalCreate = GameScene.prototype.create;
  GameScene.prototype.create = function readinessCreate() {
    originalCreate.call(this);
    const rewards = earnedRewards().map(id => REWARDS[id]);
    const credits = rewards.reduce((total, reward) => total + (reward.startingCredits || 0), 0);
    if (credits) STATE.credits += credits;
  };

  const originalBuildTower = GameScene.prototype.buildTower;
  GameScene.prototype.buildTower = function readinessBuildTower(pad) {
    const count = this.towers.length;
    originalBuildTower.call(this, pad);
    const tower = this.towers[count];
    if (!tower) return;
    const rewards = earnedRewards().map(id => REWARDS[id]);
    const bonus = rewards.reduce((total, reward) => total + (tower.type === 'ranger' ? reward.rangerRange || 0 : tower.type === 'cryo' ? reward.cryoRange || 0 : 0), 0);
    if (bonus) {
      tower.range += bonus;
      tower.rangeCircle.setRadius(tower.range);
    }
  };

  const originalAllWavesComplete = GameScene.prototype.allWavesComplete;
  GameScene.prototype.allWavesComplete = function readinessComplete() {
    const wasCampaignFinale = STATE.wave === 10;
    originalAllWavesComplete.call(this);
    if (!wasCampaignFinale) return;
    const reward = grantReward(STATE.mapId);
    if (reward) {
      const summary = document.getElementById('completionSummary');
      if (summary) summary.textContent += ` Reward unlocked: ${reward.name}.`;
      UI.log(`${reward.name} unlocked — ${reward.detail}`);
    }
    renderMedals(STATE.mapId);
  };

  const originalRenderMaps = UI.renderMaps.bind(UI);
  UI.renderMaps = function readinessRenderMaps() {
    originalRenderMaps();
    if (!this.mapList) return;
    [...this.mapList.children].forEach((item, index) => {
      const map = MAPS[index];
      const unlocked = (PROGRESS.unlocked || []).includes(map.id);
      item.classList.toggle('mapLocked', !unlocked);
      item.classList.toggle('mapCurrent', STATE.mapId === map.id);
      const reward = rewardFor(map.id);
      const medals = masteryCount(map.id);
      const stars = '★'.repeat(PROGRESS.stars?.[map.id] || 0);
      const perk = reward && PROGRESS.rewards?.[map.id] ? ' · ✓ PERK' : '';
      item.title = unlocked ? `${mapConfigFor(map.id).modifier?.name || 'Sector modifier'} · ${medals}/${MEDALS.length} mastery medals${reward ? ` · Reward: ${reward.name}` : ''}` : 'Clear the prior sector to unlock.';
      item.textContent = unlocked
        ? `${index + 1}. ${map.name}${stars ? ` ${stars}` : ''} · ★ ${medals}/${MEDALS.length}${perk}`
        : `${index + 1}. ${map.name} 🔒`;
      item.setAttribute('aria-label', unlocked
        ? `${map.name}, ${stars ? `${stars} earned` : 'no stars yet'}, ${medals} of ${MEDALS.length} mastery medals${perk ? ', perk unlocked' : ''}${STATE.mapId === map.id ? ', current sector' : ''}`
        : `${map.name}, locked`);
    });
  };
  function mapConfigFor(id) { return MAP_CONFIG[id] || MAP_CONFIG.jungle; }

  const originalRenderProgress = UI.renderProgress.bind(UI);
  UI.renderProgress = function readinessRenderProgress() {
    originalRenderProgress();
    if (this.campaignNext) {
      const modifier = mapConfig().modifier;
      this.campaignNext.textContent = `${modifier?.name || 'Sector conditions'}: ${modifier?.detail || nextUnlockText()} Rewards: ${rewardSummary()}. ${masterySummary(STATE.mapId)}.`;
    }
    renderMasteryDirectives();
  };

  const originalEndGame = GameScene.prototype.endGame;
  GameScene.prototype.endGame = function readinessEndGame(win) {
    originalEndGame.call(this, win);
    if (win) return;
    const breaches = STATE.breachTypes || {};
    const top = Object.entries(breaches).sort((a, b) => b[1] - a[1])[0]?.[0];
    const advice = top === 'trike' ? 'Armoured Triceratops broke through: build Cannons near the final bends.'
      : top === 'dilo' ? 'Toxic Dilophosaurs broke through: use Cryo control and focus fire.'
      : top === 'raptor' ? 'Fast Raptors broke through: place Rangers on early pads.'
      : 'Add a Ranger for fast targets, a Cannon for groups, and Cryo near the gate.';
    const run = STATE.runStats || {};
    const seconds = Math.max(0, Math.round((Date.now() - (run.startedAt || Date.now())) / 1000));
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    const stats = `Wave ${STATE.wave}/10 · Score ${run.score || 0} · ${run.kills || 0} contained · ${run.towersBuilt || 0} towers · ${run.upgrades || 0} upgrades · ${run.leaks || 0} leaks · ${time}`;
    const focus = run.towersBuilt < 2 ? 'Build earlier: one tower cannot cover the whole route.'
      : run.upgrades === 0 ? 'Upgrade a key tower before the armoured waves arrive.'
      : run.leaks >= 4 ? 'Shift Cryo toward the final bend to create more gate time.'
      : 'Your line held for a while—use the Next Wave intel to counter the next threat type.';
    showRunSummary('OUTPOST OVERRUN', stats, advice, false, focus);
  };

  const originalBreach = Enemy.prototype.breach;
  Enemy.prototype.breach = function readinessBreach() {
    STATE.breachTypes ||= {};
    STATE.breachTypes[this.type] = (STATE.breachTypes[this.type] || 0) + 1;
    const total = Object.values(STATE.breachTypes).reduce((sum, value) => sum + value, 0);
    if (total === 3 && STATE.lives > this.def.damage) {
      this.scene.tacticalAlert?.('GATE PRESSURE: ADD CRYO TO THE FINAL BEND', 0x9ef5ff);
      UI.log('Gate pressure rising — slow the final bend, then focus fire.');
    }
    originalBreach.call(this);
  };

  function showRunSummary(title, stats, advice, win, focus = 'Review route coverage, then redeploy.') {
    const panel = document.getElementById('runSummaryPanel');
    if (!panel) return;
    document.getElementById('runSummaryTitle').textContent = title;
    document.getElementById('runSummaryStats').textContent = stats;
    document.getElementById('runSummaryAdvice').textContent = advice;
    document.getElementById('runSummaryFocus').textContent = focus;
    panel.classList.remove('hidden');
    document.getElementById('retryRunBtn').onclick = () => window.location.reload();
  }

  window.__JO_CAMPAIGN = { REWARDS, MEDALS, rewardSummary, showRunSummary, renderMedals, masterySummary, masteryCount, renderMasteryDirectives };
})();

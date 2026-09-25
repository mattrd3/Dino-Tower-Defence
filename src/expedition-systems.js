(() => {
  const SAVE = 'jurassic-outpost-expedition-v1';
  const state = JSON.parse(localStorage.getItem(SAVE) || '{}');
  const DAILY_CACHE_CREDITS = 25;
  state.difficulty ||= 'standard'; state.achievements ||= {}; state.daily ||= new Date().toISOString().slice(0,10); state.dailyRecords ||= {}; state.dailyRewards ||= {};
  const save = () => localStorage.setItem(SAVE, JSON.stringify(state));
  const difficulty = () => ({ scout:{hp:.82,reward:.9,label:'Scout'}, standard:{hp:1,reward:1,label:'Standard'}, veteran:{hp:1.22,reward:1.18,label:'Veteran'} })[state.difficulty] || {hp:1,reward:1,label:'Standard'};
  const dailyKey = () => new Date().toISOString().slice(0,10);
  const previousDailyKey = (key, days = 1) => {
    const date = new Date(`${key}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString().slice(0, 10);
  };
  function activeDailyStreak(){
    let days=0;
    let key=dailyKey();
    while(state.dailyRecords[key]){days++;key=previousDailyKey(key);}
    return days;
  }
  function bestDailyStreak(){
    const keys=Object.keys(state.dailyRecords).sort();
    let best=0,current=0,previous='';
    keys.forEach(key=>{current=previous&&previousDailyKey(key)===previous?current+1:1;best=Math.max(best,current);previous=key;});
    return best;
  }
  const dailyAssignment = () => {
    const key=dailyKey();
    const seed=[...key].reduce((sum,char)=>sum+char.charCodeAt(0),0);
    return [
      {id:'gatekeeper',title:'Gatekeeper',detail:'Clear a campaign sector with 16 or more lives remaining.',complete:()=>STATE.wave>=10&&STATE.lives>=16},
      {id:'efficient',title:'Efficient command',detail:'Clear a campaign sector with five or fewer towers built.',complete:()=>STATE.wave>=10&&(STATE.runStats?.towersBuilt||0)<=5},
      {id:'containment',title:'Containment drill',detail:'Reach Survival Wave 3 in any sector.',complete:()=>window.__JO_MODE?.survivalLevelFor(STATE.wave)>=3}
    ][seed%3];
  };

  function claimDailyCache(){
    const reward=state.dailyRewards[dailyKey()];
    if(!reward||reward.claimed)return 0;
    reward.claimed=true;
    save();
    return reward.credits;
  }


  const originalCreate = GameScene.prototype.create;
  GameScene.prototype.create = function expeditionCreate(){ originalCreate.call(this); STATE.runStats={startedAt:Date.now(),kills:0,towersBuilt:0,upgrades:0,leaks:0,score:0};STATE.recordStart={campaign:PROGRESS.bestByMap?.[STATE.mapId]?.bestWave||0,survival:PROGRESS.survival?.[STATE.mapId]?.bestWave||0,score:PROGRESS.bestByMap?.[STATE.mapId]?.bestScore||0}; const bonus=mapConfig().modifier?.startingCredits||0; const cache=claimDailyCache(); if(bonus||cache){STATE.credits+=bonus+cache;UI.render();} if(cache)UI.log(`Daily field cache received: +$${cache} opening credits.`); };
  const originalTower = GameScene.prototype.buildTower;
  GameScene.prototype.buildTower = function expeditionTower(pad){ const before=this.towers.length; originalTower.call(this,pad); const tower=this.towers[before]; if(!tower)return; STATE.runStats.towersBuilt++; const m=mapConfig().modifier||{}; if(tower.type==='ranger'){tower.range+=m.rangerRange||0;tower.rate*=m.rangerRate||1;tower.rangeCircle.setRadius(tower.range);} if(tower.type==='cryo'&&m.cryoRange){tower.range+=m.cryoRange;tower.rangeCircle.setRadius(tower.range);} };
  const originalUpgrade = GameScene.prototype.upgradeSelected;
  GameScene.prototype.upgradeSelected = function expeditionUpgrade(){ const t=STATE.selected; const levelBefore=t?.level||0; if(t?.type==='cannon'&&mapConfig().modifier?.cannonUpgrade){const original=t.upgradeCost;t.upgradeCost=()=>Math.round(original.call(t)*.9); originalUpgrade.call(this);t.upgradeCost=original;}else originalUpgrade.call(this); if(t&&t.level>levelBefore)STATE.runStats.upgrades++; };
  const originalEnemy = Enemy.prototype.damage;
  Enemy.prototype.damage = function expeditionDamage(amount,type,slow){ if(this.shield>0){const absorbed=Math.min(this.shield,amount*.65);this.shield-=absorbed;amount-=absorbed;this.shieldRegenAt=this.scene.time.now+2200;this.hpDirty=true;if(absorbed)this.scene.floatText(this.x,this.y-42,'SHIELD',0x9fdcff);} originalEnemy.call(this,amount,type,slow); };
  const originalKill = Enemy.prototype.kill;
  Enemy.prototype.kill = function expeditionKill(){if(this.alive){STATE.runStats.kills++;STATE.runStats.score+=Math.round(this.def.reward*10);if(this.elite)state.achievements.eliteHunter=(state.achievements.eliteHunter||0)+1;if(this.type==='rex')state.achievements.alphaBreaker=true;save();}originalKill.call(this);};
  const originalBreach = Enemy.prototype.breach;
  Enemy.prototype.breach = function expeditionBreach(){STATE.runStats.leaks++;originalBreach.call(this);};
  const originalEnemyUpdate = Enemy.prototype.update;
  Enemy.prototype.update = function expeditionEnemyUpdate(delta){
    const m=mapConfig().modifier||{};
    if(this.type==='trike'&&!this.behaviourReady){this.maxShield=Math.round(this.maxHp*.2);this.shield=this.maxShield;this.shieldRegenAt=this.scene.time.now+2200;this.behaviourReady=true;}
    if(this.type==='trike'&&this.alive&&this.shield<this.maxShield&&this.scene.time.now>=this.shieldRegenAt){const shieldBefore=this.shield;this.shield=Math.min(this.maxShield,this.shield+Math.max(1,Math.round(delta*.018)));if(this.shield!==shieldBefore)this.hpDirty=true;}
    if(this.type==='raptor'&&!this.behaviourReady){this.sprintUntil=this.scene.time.now+1400;this.behaviourReady=true;}
    if(this.type==='dilo'&&this.alive){const now=this.scene.time.now;if(this.nextHealAt===undefined)this.nextHealAt=now+1700;else if(now>=this.nextHealAt){let healed=0;this.scene.enemies.forEach(e=>{if(e.alive&&e!==this){const dx=e.x-this.x,dy=e.y-this.y;if(dx*dx+dy*dy<110*110&&e.hp<e.maxHp){e.hp=Math.min(e.maxHp,e.hp+7);healed++;}}});this.nextHealAt=now+1700;if(healed)this.scene.floatText(this.x,this.y-70,`PACK HEAL · ${healed}`,0xf2b8ff);}}
    if(this.type==='rex'&&this.alive){const now=this.scene.time.now;if(this.nextRoarAt===undefined)this.nextRoarAt=now+6500;else if(now>=this.nextRoarAt){this.scene.enemies.forEach(e=>{if(e.alive)e.surgeUntil=now+1200;});this.nextRoarAt=now+6500;this.scene.floatText(this.x,this.y-70,'ALPHA ROAR',0xff886e);}}
    const oldSpeed=this.def.speed; if((this.type==='raptor'||this.type==='compy')&&m.fastSpeed)this.def.speed*=m.fastSpeed; if(this.type==='raptor'&&this.sprintUntil>this.scene.time.now)this.def.speed*=1.18; if(this.surgeUntil>this.scene.time.now)this.def.speed*=1.22; originalEnemyUpdate.call(this,delta);this.def.speed=oldSpeed;
  };
  const complete = GameScene.prototype.allWavesComplete;
  GameScene.prototype.allWavesComplete = function expeditionComplete(){complete.call(this);const assignment=dailyAssignment();const key=dailyKey();const newlyCompleted=assignment.complete()&&state.dailyRecords[key]?.id!==assignment.id;if(assignment.complete()){state.dailyRecords[key]={id:assignment.id,completedAt:new Date().toISOString(),map:STATE.mapId};if(newlyCompleted)state.dailyRewards[key]={credits:DAILY_CACHE_CREDITS,claimed:false};save();UI.log(`Daily field assignment complete: ${assignment.title}.${newlyCompleted?` A $${DAILY_CACHE_CREDITS} field cache is ready for your next deployment.`:''}`);if(newlyCompleted)this.tacticalAlert?.(`DAILY COMPLETE · ${assignment.title.toUpperCase()}`,0xffe58a);}const survival=window.__JO_MODE?.survivalLevelFor(STATE.wave)||0;const record=STATE.recordStart||{};const score=STATE.runStats?.score||0;const recordText=survival>0&&survival>record.survival?`NEW SURVIVAL RECORD · S${survival}`:survival===0&&STATE.wave>=10&&score>record.score?`NEW SECTOR SCORE · ${score}`:survival===0&&STATE.wave>=10&&record.campaign<10?'NEW CAMPAIGN RECORD · SECTOR CLEARED':'';if(recordText){const callout=document.getElementById('completionRecord');if(callout){callout.textContent=recordText;callout.classList.remove('hidden');}this.tacticalAlert?.(recordText,0xb7ff7f);UI.log(recordText);}if(STATE.wave>=10){state.achievements.firstClear=true;save();if(STATE.mapId==='citadel')showFinale();}renderExpeditionProgress();};
  function showFinale(){const p=document.getElementById('finalePanel');if(!p)return;document.getElementById('finaleStats').textContent=`Campaign score ${STATE.runStats.score} · ${STATE.runStats.kills} dinosaurs contained · ${STATE.runStats.leaks} leaks`;p.classList.remove('hidden');document.getElementById('finaleCloseBtn').onclick=()=>p.classList.add('hidden');}
  function masteryRecord(){
    const earned=Object.values(PROGRESS.medals||{}).reduce((total,medals)=>total+new Set(medals||[]).size,0);
    const perSector=window.__JO_CAMPAIGN?.MEDALS?.length||3;
    return {earned,total:MAPS.length*perSector};
  }
  function renderExpeditionProgress(){
    const target=document.getElementById('expeditionProgressContent');
    if(!target)return;
    const a=state.achievements;
    const perks=Object.keys(PROGRESS.rewards||{}).filter(id=>PROGRESS.rewards[id]);
    const mastery=masteryRecord();
    const rows=[
      ['First evacuation',a.firstClear?'Campaign cleared':'Clear a sector',!!a.firstClear],
      ['Alpha breaker',a.alphaBreaker?'Rex Alpha contained':'Contain a Rex Alpha',!!a.alphaBreaker],
      ['Elite hunter',`${a.eliteHunter||0} elite contacts contained`,(a.eliteHunter||0)>0],
      ['Sector mastery',`${mastery.earned}/${mastery.total} medals earned`,mastery.earned>0],
      ['Active sector perks',perks.length?`${perks.length}: ${perks.join(', ')}`:'Clear sectors to earn perks',perks.length>0]
    ];
    target.innerHTML=rows.map(([label,value,complete])=>`<div class="recordLine${complete?' complete':''}"><strong>${label}</strong><span>${complete?'✓ ':''}${value}</span></div>`).join('');
    const dailyTarget=document.getElementById('dailyAssignmentContent');
    if(dailyTarget){const assignment=dailyAssignment();const key=dailyKey();const record=state.dailyRecords[key];const reward=state.dailyRewards[key];const completed=Object.keys(state.dailyRecords).length;const streak=activeDailyStreak();const bestStreak=bestDailyStreak();const cacheStatus=reward?.claimed?'✓ Field cache deployed':reward?`$${reward.credits} ready next deployment`:`Complete for a $${DAILY_CACHE_CREDITS} opening cache`;dailyTarget.innerHTML=`<div class="recordLine${record?.id===assignment.id?' complete':''}"><strong>${assignment.title}</strong><span>${record?.id===assignment.id?'✓ Complete today':'Optional daily challenge'}</span></div><div class="recordLine"><strong>Directive</strong><span>${assignment.detail}</span></div><div class="recordLine${reward?' complete':''}"><strong>Opening field cache</strong><span>${cacheStatus}</span></div><div class="recordLine${streak?' complete':''}"><strong>Active streak</strong><span>${streak} ${streak===1?'day':'days'}</span></div><div class="recordLine"><strong>Best streak</strong><span>${bestStreak} ${bestStreak===1?'day':'days'}</span></div><div class="recordLine"><strong>Assignment history</strong><span>${completed} daily ${completed===1?'completion':'completions'}</span></div><div class="recordLine"><strong>Weekly rotation</strong><span>Week ${Math.ceil((Date.now()/86400000)/7)} · same daily seed for all players</span></div>`;}
  }
  const originalRenderProgress=UI.renderProgress.bind(UI);
  UI.renderProgress=function expeditionRenderProgress(){originalRenderProgress();renderExpeditionProgress();};
  function setReducedMotion(enabled){localStorage.setItem('jo-reduce-motion',enabled?'1':'0');document.documentElement.classList.toggle('reduce-motion',enabled);}
  function setDifficulty(value){if(!['scout','standard','veteran'].includes(value))return;state.difficulty=value;save();location.reload();}
  function injectOptions(){setReducedMotion(localStorage.getItem('jo-reduce-motion')==='1');}
  window.addEventListener('DOMContentLoaded',injectOptions);
  window.__JO_EXPEDITION={state,difficulty,setDifficulty,setReducedMotion,dailyAssignment,claimDailyCache,activeDailyStreak,bestDailyStreak,masteryRecord,DAILY_CACHE_CREDITS,challenge:{daily:state.daily,weekly:`W${Math.ceil((Date.now()/86400000)/7)}`}};
})();

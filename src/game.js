window.__JO_READY = false;
// A query-only calibration aid for checking that authored route coordinates sit on
// the painted trails. It is never shown during a normal player session.
const ROUTE_DEBUG = new URLSearchParams(window.location.search).has('route-debug');

const MAPS = [
  {id:'jungle',name:'Meadow Beacon'},
  {id:'canyon',name:'Twinwater Crossing'},
  {id:'marsh',name:'Sunken Orchard'},
  {id:'volcano',name:'Amber Quarry'},
  {id:'river',name:'Cloudstep Terraces'},
  {id:'night',name:'Fireflower Basin'},
  {id:'citadel',name:'Skyneedle Beacon'}
];
const MAP_CONFIG = {
  jungle:{bg:0x58a95b,terrain:[0x72c96c,0x4f9b55,0x3d8549,0x8fd071],gate:{x:1154,y:454},path:[{x:46,y:471},{x:137,y:472},{x:167,y:436},{x:204,y:395},{x:243,y:352},{x:287,y:342},{x:338,y:336},{x:395,y:331},{x:434,y:305},{x:450,y:280},{x:465,y:250},{x:480,y:220},{x:495,y:195},{x:510,y:178},{x:535,y:170},{x:570,y:174},{x:610,y:186},{x:637,y:201},{x:660,y:261},{x:700,y:305},{x:757,y:329},{x:811,y:326},{x:848,y:299},{x:873,y:234},{x:903,y:200},{x:934,y:196},{x:985,y:222},{x:1037,y:235},{x:1077,y:269},{x:1117,y:325},{x:1145,y:391},{x:1154,y:454}],pads:[[493,160],[376,287],[596,235],[763,258],[1030,312],[791,386],[307,411],[130,416]],difficulty:1,label:'Training Sector',modifier:{name:'Canopy cover',detail:'Dinosaur movement is 8% slower in the canopy.',speed:.92}},
  canyon:{background:'service-road-background',bg:0x3d2f22,terrain:[0x5f4730,0x7d5e3c,0x3a2a1d,0xa07945],gate:{x:1188,y:84},path:[{x:31,y:621},{x:317,y:515},{x:529,y:483},{x:606,y:339},{x:691,y:288},{x:991,y:287},{x:1036,y:250},{x:1067,y:115},{x:1136,y:77},{x:1188,y:84}],pads:[[331,457],[492,422],[637,471],[753,347],[903,240],[969,162],[1123,236]],difficulty:1.08,label:'Power Relay',modifier:{name:'Relay choke',detail:'Cannon blasts gain 15% radius near the relay yard.',cannonSplash:1.15}},
  marsh:{background:'quarry-ravine-background',bg:0x5c3824,terrain:[0x67432b,0x9b653a,0x3c261d,0xc78a50],gate:{x:1200,y:86},path:[{x:26,y:650},{x:147,y:566},{x:213,y:485},{x:178,y:356},{x:287,y:319},{x:311,y:240},{x:412,y:200},{x:805,y:204},{x:860,y:253},{x:860,y:301},{x:700,y:371},{x:821,y:391},{x:952,y:449},{x:1106,y:319},{x:1070,y:253},{x:992,y:204},{x:991,y:158},{x:1158,y:71},{x:1200,y:86}],pads:[[107,365],[284,473],[410,244],[658,363],[911,278],[982,106],[1150,310]],difficulty:1.15,label:'Heavy Equipment Bay',modifier:{name:'Quarry echo',detail:'Cannon blasts gain 20% radius around the excavation loop.',cannonSplash:1.2}}
};
MAP_CONFIG.volcano={background:'research-marsh-background',bg:0x18392f,terrain:[0x14352d,0x1f4c40,0x2f5e48,0x456436],gate:{x:1212,y:610},path:[{x:19,y:96},{x:387,y:221},{x:448,y:264},{x:547,y:279},{x:648,y:248},{x:951,y:314},{x:1026,y:435},{x:1084,y:486},{x:1151,y:552},{x:1212,y:610}],pads:[[111,207],[236,127],[346,274],[541,241],[736,308],[898,349],[978,277]],difficulty:1.2,label:'Cryogenic Annex',modifier:{name:'Bogged ground',detail:'Cryo slow lasts 30% longer in the marsh.',frostRecovery:.7}};
MAP_CONFIG.ruins={background:'visitor-centre-background',bg:0x213027,terrain:[0x2d3f33,0x4b5749,0x5f6e56,0x1a221c],gate:{x:1205,y:125},path:[{x:26,y:702},{x:170,y:655},{x:346,y:530},{x:589,y:452},{x:662,y:383},{x:651,y:290},{x:688,y:254},{x:816,y:253},{x:997,y:306},{x:1131,y:290},{x:1139,y:251},{x:1089,y:171},{x:1183,y:90},{x:1205,y:125}],pads:[[313,473],[536,524],[556,385],[644,220],[709,466],[971,343],[1008,157]],difficulty:1.28,label:'Archive Complex',modifier:{name:'Exhibit sightlines',detail:'Rangers gain +12 range across the open plaza.',rangerRange:12}};
MAP_CONFIG.river={background:'containment-paddocks-background',bg:0x1d2930,terrain:[0x26343a,0x425058,0x142027,0x596462],gate:{x:1186,y:78},path:[{x:63,y:680},{x:236,y:632},{x:426,y:534},{x:438,y:479},{x:399,y:423},{x:464,y:394},{x:549,y:398},{x:672,y:492},{x:809,y:442},{x:826,y:407},{x:790,y:299},{x:802,y:259},{x:1072,y:158},{x:1091,y:99},{x:1215,y:56},{x:1186,y:78}],pads:[[200,563],[346,439],[497,433],[716,272],[875,407],[907,161],[1029,208]],difficulty:1.33,label:'Security Grid',modifier:{name:'Paddock alarms',detail:'Elite dinosaurs pay 20% more credits when defeated.',eliteReward:1.2}};
MAP_CONFIG.crater={background:'cliffside-relay-background',bg:0x26343d,terrain:[0x304650,0x53626b,0x17232b,0x73858c],gate:{x:1198,y:102},path:[{x:13,y:651},{x:87,y:533},{x:202,y:500},{x:302,y:431},{x:338,y:303},{x:553,y:287},{x:915,y:211},{x:975,y:177},{x:905,y:130},{x:1050,y:110},{x:1198,y:102}],pads:[[123,475],[310,488],[409,253],[595,228],[661,321],[1026,169]],difficulty:1.38,label:'Relay Ascent',modifier:{name:'Headwind',detail:'Fast dinosaurs lose 10% speed on the exposed climb.',speed:.9}};
MAP_CONFIG.night={background:'fossil-dig-site-background',bg:0x2d302a,terrain:[0x4c4a3d,0x766d50,0x1f2622,0x958361],gate:{x:1192,y:89},path:[{x:24,y:675},{x:167,y:622},{x:335,y:481},{x:340,y:352},{x:193,y:243},{x:237,y:191},{x:387,y:129},{x:538,y:123},{x:678,y:141},{x:839,y:229},{x:1072,y:251},{x:1157,y:211},{x:1110,y:137},{x:1184,y:79},{x:1192,y:89}],pads:[[144,228],[263,488],[409,439],[464,145],[749,235],[812,149],[1187,183]],difficulty:1.45,label:'Hidden Chamber',modifier:{name:'Excavation lights',detail:'Ranger fire rate improves 10% around the dig.',rangerRate:.9}};
MAP_CONFIG.citadel={background:'radio-tower-background',bg:0x1b2d31,terrain:[0x25474c,0x2f6469,0x123337,0x4f8388],gate:{x:1195,y:83},path:[{x:21,y:664},{x:409,y:468},{x:791,y:460},{x:955,y:419},{x:991,y:391},{x:991,y:349},{x:901,y:301},{x:887,y:264},{x:1095,y:180},{x:1157,y:134},{x:1165,y:82},{x:1195,y:83}],pads:[[193,513],[387,432],[527,503],[740,417],[915,381],[970,282],[1040,153]],difficulty:1.53,label:'Main Transmitter',modifier:{name:'Signal lock',detail:'Cryo towers gain +10 range around the transmitter.',cryoRange:10}};
MAP_CONFIG.core={background:'extraction-zone-background',bg:0x2c1218,terrain:[0x490f1f,0x7b1f32,0x2a0812,0xb23a52],gate:{x:1192,y:93},path:[{x:21,y:697},{x:202,y:653},{x:357,y:580},{x:461,y:497},{x:562,y:486},{x:692,y:545},{x:871,y:515},{x:925,y:456},{x:821,y:397},{x:812,y:345},{x:986,y:269},{x:971,y:174},{x:1004,y:123},{x:1164,y:34},{x:1192,y:93}],pads:[[271,535],[508,451],[684,491],[772,334],[919,164],[973,448],[1061,263]],difficulty:1.62,label:'Extraction Protocol',modifier:{name:'Last stand',detail:'Start with 40 additional emergency credits.',startingCredits:40}};
// The Great Bloom campaign deliberately uses distinct route shapes and entrances.  Routes
// marked with minWave join the migration later in the mission.
Object.assign(MAP_CONFIG,{
  jungle:{...MAP_CONFIG.jungle,background:'meadow-beacon-background',bg:0x4f9e6b,gate:{x:1150,y:118},path:[{x:18,y:610},{x:157,y:594},{x:326,y:532},{x:410,y:460},{x:472,y:398},{x:575,y:377},{x:658,y:396},{x:758,y:344},{x:882,y:290},{x:1008,y:316},{x:1087,y:235},{x:1150,y:118}],pads:[[264,530],[385,338],[550,300],[705,425],[812,253],[892,235],[1053,168]],label:'First Waystone',modifier:{name:'Soft meadow',detail:'Bloom pollen slows the first herd by 8%.',speed:.92}},
  canyon:{...MAP_CONFIG.canyon,background:'twinwater-crossing-background',bg:0x4b86a2,gate:{x:1125,y:120},routes:[
    {points:[{x:12,y:40},{x:145,y:74},{x:215,y:150},{x:353,y:190},{x:485,y:226},{x:604,y:267},{x:748,y:304},{x:882,y:289},{x:1022,y:244},{x:1106,y:177},{x:1190,y:98}]},
    {points:[{x:12,y:615},{x:137,y:572},{x:263,y:501},{x:391,y:412},{x:535,y:332},{x:649,y:304},{x:748,y:304},{x:882,y:289},{x:1022,y:244},{x:1106,y:177},{x:1190,y:98}]}
  ],path:[{x:12,y:40},{x:145,y:74},{x:215,y:150},{x:353,y:190},{x:485,y:226},{x:604,y:267},{x:748,y:304},{x:882,y:289},{x:1022,y:244},{x:1106,y:177},{x:1190,y:98}],gate:{x:1190,y:98},pads:[[203,320],[372,353],[523,376],[664,282],[810,458],[960,220],[1086,180]],modifier:{name:'Two crossings',detail:'Two herds share the central bridge—build coverage on both banks.',cannonSplash:1.15}},
  marsh:{...MAP_CONFIG.marsh,background:'sunken-orchard-background',bg:0x768d5b,label:'Rootwater orchard',gate:{x:1150,y:92},routes:[
    {points:[{x:12,y:548},{x:128,y:492},{x:270,y:432},{x:396,y:382},{x:534,y:356},{x:686,y:352},{x:838,y:328},{x:952,y:252},{x:1067,y:137},{x:1150,y:92}]},
    {points:[{x:12,y:66},{x:100,y:104},{x:214,y:190},{x:320,y:274},{x:396,y:320},{x:534,y:356},{x:686,y:352},{x:838,y:328},{x:952,y:252},{x:1067,y:137},{x:1150,y:92}]}
  ],path:[{x:12,y:548},{x:128,y:492},{x:270,y:432},{x:396,y:382},{x:534,y:356},{x:686,y:352},{x:838,y:328},{x:952,y:252},{x:1067,y:137},{x:1150,y:92}],pads:[[175,312],[259,236],[396,305],[450,250],[838,267],[968,320],[1051,229]],modifier:{name:'Fallen fruit',detail:'Rangers gain +12 range across the open orchard.',rangerRange:12}},
  volcano:{...MAP_CONFIG.volcano,background:'amber-quarry-background',bg:0xc4764e,label:'Echo works',gate:{x:1168,y:500},routes:[
    {points:[{x:10,y:46},{x:114,y:74},{x:229,y:137},{x:343,y:187},{x:457,y:236},{x:579,y:290},{x:686,y:309},{x:792,y:328},{x:853,y:381},{x:899,y:457},{x:1029,y:503},{x:1168,y:500}]},
    {points:[{x:10,y:480},{x:137,y:465},{x:251,y:419},{x:381,y:381},{x:495,y:350},{x:610,y:320},{x:686,y:309},{x:792,y:328},{x:853,y:381},{x:899,y:457},{x:1029,y:503},{x:1168,y:500}],minWave:5}
  ],path:[{x:10,y:46},{x:114,y:74},{x:229,y:137},{x:343,y:187},{x:457,y:236},{x:579,y:290},{x:686,y:309},{x:792,y:328},{x:853,y:381},{x:899,y:457},{x:1029,y:503},{x:1168,y:500}],pads:[[320,76],[168,152],[442,171],[305,244],[472,320],[610,229],[800,274]],modifier:{name:'Resonant stone',detail:'Cannon blasts gain 20% radius around the amber seam.',cannonSplash:1.2},routeEvents:{5:'A rumble opens the lower trail — a second herd is joining the migration.'}},
  river:{...MAP_CONFIG.river,background:'cloudstep-terraces-background',bg:0x7c84b8,label:'Three terraces',gate:{x:1150,y:84},routes:[
    {points:[{x:10,y:596},{x:190,y:560},{x:381,y:472},{x:534,y:434},{x:640,y:408},{x:709,y:328},{x:800,y:320},{x:930,y:251},{x:1051,y:168},{x:1150,y:84}]},
    {points:[{x:10,y:312},{x:180,y:308},{x:350,y:338},{x:510,y:380},{x:640,y:408},{x:709,y:328},{x:800,y:320},{x:930,y:251},{x:1051,y:168},{x:1150,y:84}],minWave:4},
    {points:[{x:12,y:66},{x:190,y:76},{x:343,y:137},{x:457,y:198},{x:571,y:267},{x:640,y:310},{x:709,y:328},{x:800,y:320},{x:930,y:251},{x:1051,y:168},{x:1150,y:84}],minWave:7}
  ],path:[{x:10,y:596},{x:190,y:560},{x:381,y:472},{x:534,y:434},{x:640,y:408},{x:709,y:328},{x:800,y:320},{x:930,y:251},{x:1051,y:168},{x:1150,y:84}],pads:[[267,84],[419,122],[469,229],[385,274],[495,427],[823,434],[960,381]],modifier:{name:'Terrace call',detail:'Every new terrace adds a migration entrance—keep the central rise covered.',eliteReward:1.2},routeEvents:{4:'The middle terrace lights up — watch the new entrance.',7:'The high terrace blooms — all three herds are now moving.'}},
  night:{...MAP_CONFIG.night,background:'fireflower-basin-background',bg:0x975a67,label:'Bloom basin',gate:{x:1166,y:91},routes:[
    {points:[{x:10,y:526},{x:190,y:419},{x:343,y:335},{x:457,y:267},{x:495,y:278},{x:648,y:282},{x:800,y:305},{x:952,y:267},{x:1051,y:198},{x:1166,y:91}]},
    {points:[{x:10,y:53},{x:114,y:99},{x:229,y:183},{x:343,y:244},{x:457,y:267},{x:495,y:278},{x:648,y:282},{x:800,y:305},{x:952,y:267},{x:1051,y:198},{x:1166,y:91}],minWave:5}
  ],path:[{x:10,y:526},{x:190,y:419},{x:343,y:335},{x:457,y:267},{x:495,y:278},{x:648,y:282},{x:800,y:305},{x:952,y:267},{x:1051,y:198},{x:1166,y:91}],pads:[[175,160],[274,229],[366,156],[495,248],[709,221],[853,236],[990,290]],modifier:{name:'Fireflower glow',detail:'Rangers fire 10% faster in the luminous basin.',rangerRate:.9},routeEvents:{5:'A flowerbed bursts into light — the upper trail is now active.'}},
  citadel:{...MAP_CONFIG.citadel,background:'skyneedle-background',bg:0x3c6982,label:'The last waystone',gate:{x:1170,y:110},routes:[
    {points:[{x:10,y:602},{x:190,y:533},{x:381,y:465},{x:533,y:404},{x:648,y:369},{x:800,y:358},{x:952,y:267},{x:1067,y:190},{x:1170,y:110}]},
    {points:[{x:10,y:312},{x:180,y:312},{x:381,y:320},{x:533,y:343},{x:648,y:369},{x:800,y:358},{x:952,y:267},{x:1067,y:190},{x:1170,y:110}],minWave:4},
    {points:[{x:10,y:38},{x:152,y:53},{x:305,y:137},{x:457,y:229},{x:571,y:305},{x:648,y:369},{x:800,y:358},{x:952,y:267},{x:1067,y:190},{x:1170,y:110}],minWave:7}
  ],path:[{x:10,y:602},{x:190,y:533},{x:381,y:465},{x:533,y:404},{x:648,y:369},{x:800,y:358},{x:952,y:267},{x:1067,y:190},{x:1170,y:110}],pads:[[305,76],[152,137],[396,156],[549,229],[648,278],[823,286],[990,213]],modifier:{name:'Skyneedle chorus',detail:'Three migration paths converge at the final Waystone.',cryoRange:10},routeEvents:{4:'The north beacon answers — another herd joins the call.',7:'The final beacon wakes. Hold every approach.'}}
});
const STORY_BEATS = [
  'The Great Bloom has begun early. Its glowing pollen is confusing every migration trail.',
  'Two herds meet at the river; guide both toward the safe crossing.',
  'The orchard beacon has gone quiet, and the herd is following fallen fruit instead.',
  'A buried amber seam is echoing the Bloom across the valley.',
  'The high terraces light one by one as migration paths converge.',
  'The Fireflower Basin holds the old route chart and the answer to the broken signal.',
  'The Skyneedle Waystone can carry the correct call across the whole continent.'
];
const STORY_ART = {
  bloom:'story-great-bloom', twinwater:'story-great-bloom-twinwater', orchard:'story-great-bloom-orchard', amber:'story-great-bloom-amber', cloudstep:'story-great-bloom-cloudstep', fireflower:'story-great-bloom-fireflower', skyneedle:'story-great-bloom-skyneedle'
};
const STORY_ART_VERSION = 5;
const STORY_SEQUENCES = {
  jungle:{
    intro:{eyebrow:'WAYFINDER LOG 01 · GREAT BLOOM',title:'The first trail',body:'The Great Bloom is early. Its bright pollen has muddled the herd’s old instinct for safe routes. Tala, the region’s senior Wayfinder, has sent you to relight the Meadow Beacon and lead them home.',art:STORY_ART.bloom},
    objective:'Guide the first confused herd past the Meadow Beacon without letting it cross into the village trail.',
    outro:{eyebrow:'WAYSTONE LIT · NEXT JOURNEY',title:'The river is calling',body:'Tala’s map marks a second beacon at Twinwater. Two herds are heading for the same narrow crossing.'}
  },
  canyon:{
    intro:{eyebrow:'WAYFINDER LOG 02 · TWINWATER',title:'Two trails, one bridge',body:'The east and west herds have both reached Twinwater. Keep them flowing across the safe bridge before they churn the riverbanks into a dead end.'},
    objective:'Cover two entrances and guide both herds through the shared river crossing.',
    outro:{eyebrow:'CROSSING SAFE · NEXT JOURNEY',title:'An orchard out of season',body:'Moss, the orchard keeper, finds pollen drifting uphill toward Sunken Orchard. That should be impossible.'}
  },
  marsh:{
    intro:{eyebrow:'WAYFINDER LOG 03 · SUNKEN ORCHARD',title:'Follow the fruit',body:'The orchard’s heavy bloom has lured two small herds away from their route. Reawaken its song posts before they trample the young trees.'},
    objective:'Hold the orchard’s converging paths and keep the herd moving toward the next waystone.',
    outro:{eyebrow:'ORCHARD SINGING · NEXT JOURNEY',title:'An echo in amber',body:'The pollen is not just drifting. It is resonating from deep inside the Amber Quarry.'}
  },
  volcano:{
    intro:{eyebrow:'WAYFINDER LOG 04 · AMBER QUARRY',title:'The stone that sings',body:'A seam of amber is carrying the Great Bloom farther than it should. When the quarry rumbles, a lower migration trail will crack open.'},
    objective:'Use the quarry’s broad loops to manage armoured herd leaders and the new lower trail.',
    outro:{eyebrow:'ECHO QUIETED · NEXT JOURNEY',title:'Lights on the terraces',body:'The resonance points to Cloudstep, where three mountain paths are beginning to glow at once.'}
  },
  river:{
    intro:{eyebrow:'WAYFINDER LOG 05 · CLOUDSTEP',title:'The terraces wake',body:'The old terrace lights are switching on one by one. Each light calls a new herd onto the mountain route—keep the central rise protected.'},
    objective:'Manage a third entrance as the terraces wake and guide every herd through the same high pass.',
    outro:{eyebrow:'TERRACES CALM · NEXT JOURNEY',title:'A map in the flowers',body:'Tala finds the original migration chart: the final instruction is hidden in Fireflower Basin.'}
  },
  night:{
    intro:{eyebrow:'WAYFINDER LOG 06 · FIREFLOWER',title:'The basin remembers',body:'At the heart of the Bloom, the fireflowers reveal the old route chart. A sudden blossom will open an upper trail—be ready to guide it.'},
    objective:'Keep the basin’s shifting flower paths safe long enough to recover the final Waystone song.',
    outro:{eyebrow:'ROUTE RESTORED · FINAL JOURNEY',title:'Skyneedle is waiting',body:'The correct migration call is ready. Carry it to Skyneedle before every herd reaches the wrong horizon.'}
  },
  citadel:{
    intro:{eyebrow:'WAYFINDER LOG 07 · SKYNEEDLE',title:'The last call',body:'Light the Skyneedle Waystone and every herd will hear the true route. Three paths will answer; keep the beacon shining until the Rex Alpha turns home.'},
    objective:'Hold three converging migration paths through the final call and guide the whole Bloom safely onward.',
    outro:{eyebrow:'THE GREAT BLOOM · GUIDED HOME',title:'Every trail glows',body:'Across the continent, the waystones answer one another. The herds turn toward their old paths, and a new Wayfinder’s first Bloom becomes a legend.'}
  }
};
const STORY_ART_BY_MAP = {jungle:STORY_ART.bloom,canyon:STORY_ART.twinwater,marsh:STORY_ART.orchard,volcano:STORY_ART.amber,river:STORY_ART.cloudstep,night:STORY_ART.fireflower,citadel:STORY_ART.skyneedle};
Object.entries(STORY_SEQUENCES).forEach(([id,story]) => { story.intro.art ||= STORY_ART_BY_MAP[id]; story.outro.art ||= STORY_ART_BY_MAP[id]; });
const SPEEDS = [0.5,1,2,3];
const SAVE_KEY = 'wayfinder-wilds-progress-v1';
const LEGACY_SAVE_KEY = 'jurassic-outpost-progress-v1';
const TUTORIAL_KEY = 'jurassic-outpost-tutorial-v1';
const ENEMY_HP_MULTIPLIER = 1.25;
const DINO_TEXTURES = {
  compy:'assets/sprites/dinosaurs/compy-v05.png',
  raptor:'assets/sprites/dinosaurs/raptor-v05.png',
  trike:'assets/sprites/dinosaurs/triceratops-v05.png',
  dilo:'assets/sprites/dinosaurs/dilophosaur-v05.png',
  rex:'assets/sprites/dinosaurs/rex-alpha-v05.png'
};
const PERFORMANCE_LIMITS = {labels:20,effects:72,projectiles:32,longFrameMs:100,enemyBucketPadding:1,visualHitCooldown:90,hpRefreshMs:70};
const PERF = {
  version:'0.12.5',longFrames:0,maxFrameMs:0,visibleLongFrames:0,hiddenLongFrames:0,
  skippedLabels:0,skippedEffects:0,skippedProjectiles:0,skippedHitVisuals:0,uiRenders:0,batchedUiRequests:0,recent:[],
  maxEnemies:0,maxTargetCandidates:0,enemyCompactions:0,frames:0,avgFrameMs:0,lastFrameMs:0,maxActiveEffects:0,maxActiveProjectiles:0
};
function recordLongFrame(duration,source='game-loop'){
  const rounded=Math.round(duration);
  PERF.longFrames++;
  PERF.maxFrameMs=Math.max(PERF.maxFrameMs,rounded);
  if(document.visibilityState==='hidden')PERF.hiddenLongFrames++;else PERF.visibleLongFrames++;
  PERF.recent.push({duration:rounded,source,visibility:document.visibilityState,at:Date.now()});
  if(PERF.recent.length>20)PERF.recent.shift();
}
window.__JO_PERF=PERF;

const TOWERS = {
  ranger:{name:'Trailcaller',path:'Wayfinding',type:'pierce',cost:75,color:0x9fdcff,range:175,damage:14,rate:430,barrel:0xeafaff,perk:'Fast, focused guidance'},
  cannon:{name:'Stonepulse',path:'Echo Works',type:'blast',cost:120,color:0xffbf73,range:150,damage:32,rate:980,splash:65,barrel:0xffe0b8,perk:'Wide pulse for packed herds'},
  cryo:{name:'Mist Lantern',path:'Bloomcraft',type:'frost',cost:100,color:0x9ef5ff,range:145,damage:8,rate:720,slow:.55,barrel:0xe0ffff,perk:'Calming slow field'},
  beacon:{name:'Beacon Link',path:'Waystone craft',type:'frost',cost:145,color:0xffdf81,range:210,damage:7,rate:580,slow:.7,barrel:0xfff2bb,perk:'Long-range guiding pulse',unlockMap:'volcano'},
  decoy:{name:'Bloom Lure',path:'Trail shaping',type:'frost',cost:110,color:0xf49ac8,range:160,damage:5,rate:390,slow:.64,barrel:0xffd2e7,perk:'Rapid calming lure',unlockMap:'night'}
};

const ENEMIES = {
  compy:{name:'Compy',hp:44,speed:112,reward:8,damage:1,color:0x8de16c,accent:0xd8ffb5,size:12,shape:'small',armour:'light',resist:{pierce:.85,blast:1.15,frost:1}},
  raptor:{name:'Raptor',hp:103,speed:130,reward:16,damage:1,color:0xc7a16f,accent:0xf0d19c,size:19,shape:'raptor',armour:'light',resist:{pierce:.9,blast:1.05,frost:1.1}},
  trike:{name:'Triceratops',hp:288,speed:60,reward:28,damage:2,color:0x7f9e6a,accent:0xe9efe1,size:26,shape:'trike',armour:'armoured',resist:{pierce:1.25,blast:.8,frost:1.05}},
  dilo:{name:'Dilophosaur',hp:138,speed:90,reward:22,damage:1,color:0xc06bd8,accent:0xf2b8ff,size:22,shape:'dilo',armour:'toxic',resist:{pierce:1,blast:1,frost:.78}},
  rex:{name:'Rex Alpha',hp:1500,speed:40,reward:220,damage:8,color:0xc85440,accent:0xffb19c,size:42,shape:'rex',armour:'boss',resist:{pierce:1.15,blast:.9,frost:.85}}
};

const ELITE = {hp:1.55,speed:1.12,reward:1.7,damage:1.3,color:0xffd86d};
const WAVES = [
  {compy:8},{compy:10,raptor:2},{compy:12,raptor:5},{raptor:8,dilo:2},{compy:16,trike:2},
  {raptor:10,dilo:5},{compy:18,trike:4,dilo:4},{raptor:16,trike:5},
  {compy:24,raptor:14,dilo:7,trike:4},{rex:1,compy:18,raptor:10,trike:4}
];

const PROGRESS = loadProgress();
const STARTING_CREDITS = 275;
const STATE = {credits:STARTING_CREDITS,lives:20,wave:0,maxWaves:10,type:'ranger',selected:null,active:false,queue:[],timer:0,speed:1,paused:false,over:false,elitesDefeated:0,activeWaves:0,mapId:PROGRESS.currentMap||'jungle'};
let sceneRef;
const el = id => document.getElementById(id);
const mapConfig = () => MAP_CONFIG[STATE.mapId] || MAP_CONFIG.jungle;
const routes = () => (mapConfig().routes || [{points:mapConfig().path}]).map(routeDef => routeDef.points || routeDef);
const activeRoutes = () => (mapConfig().routes || [{points:mapConfig().path}]).filter(routeDef => (routeDef.minWave || 1) <= Math.max(1, STATE.wave));
const route = () => routes()[0];
const padPositions = () => mapConfig().pads;
function planWave(def){const remaining={...def},queue=[];while(remaining.trike&&remaining.dilo){queue.push('trike','dilo');remaining.trike--;remaining.dilo--;}const pressure=[];Object.entries(remaining).forEach(([type,count])=>{for(let i=0;i<count;i++)pressure.push(type);});Phaser.Utils.Array.Shuffle(pressure);return [...pressure,...queue];}

function defaultProgress(){ return {schemaVersion:4,bestWave:0,eliteKills:0,currentMap:'jungle',unlocked:['jungle'],stars:{},medals:{},storySeen:{},storyVersionByMap:{},bestByMap:{},survival:{},rewards:{},runs:0,lastPlayedAt:null}; }
function normaliseProgress(progress){
  const next={...defaultProgress(),...(progress||{})};
  next.unlocked=Array.isArray(next.unlocked)&&next.unlocked.length?next.unlocked:['jungle'];
  next.stars=next.stars&&typeof next.stars==='object'?next.stars:{};
  next.storySeen=next.storySeen&&typeof next.storySeen==='object'?next.storySeen:{};
  next.storyVersionByMap=next.storyVersionByMap&&typeof next.storyVersionByMap==='object'?next.storyVersionByMap:{};
  next.bestByMap=next.bestByMap&&typeof next.bestByMap==='object'?next.bestByMap:{};
  next.survival=next.survival&&typeof next.survival==='object'?next.survival:{};
  next.rewards=next.rewards&&typeof next.rewards==='object'?next.rewards:{};
  next.medals=next.medals&&typeof next.medals==='object'?next.medals:{};
  next.schemaVersion=4;
  next.bestWave=Number.isFinite(next.bestWave)?next.bestWave:0;
  next.eliteKills=Number.isFinite(next.eliteKills)?next.eliteKills:0;
  next.currentMap=MAP_CONFIG[next.currentMap]?next.currentMap:'jungle';
  return next;
}
function loadProgress(){ try{return normaliseProgress(JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem(LEGACY_SAVE_KEY)));}catch{return defaultProgress();} }
function saveProgress(){ PROGRESS.schemaVersion=4; PROGRESS.lastPlayedAt=new Date().toISOString(); localStorage.setItem(SAVE_KEY,JSON.stringify(PROGRESS)); }
function recordMapBest(){ if(!PROGRESS.bestByMap)PROGRESS.bestByMap={}; const rec=PROGRESS.bestByMap[STATE.mapId]||{bestWave:0,stars:0,eliteKills:0,bestScore:0,plays:0}; rec.bestWave=Math.max(rec.bestWave||0,STATE.wave); rec.stars=Math.max(rec.stars||0,PROGRESS.stars?.[STATE.mapId]||0); rec.eliteKills=Math.max(rec.eliteKills||0,STATE.elitesDefeated); rec.bestScore=Math.max(rec.bestScore||0,STATE.runStats?.score||0); rec.lastPlayedAt=new Date().toISOString(); PROGRESS.bestByMap[STATE.mapId]=rec; }
function rating(){ if(STATE.lives>=18)return 3; if(STATE.lives>=12)return 2; return 1; }
function unlockNextMap(){ const i=MAPS.findIndex(m=>m.id===STATE.mapId); const next=MAPS[i+1]; if(next&&!PROGRESS.unlocked.includes(next.id))PROGRESS.unlocked.push(next.id); }
function updateProgress(){ PROGRESS.bestWave=Math.max(PROGRESS.bestWave||0,STATE.wave); PROGRESS.eliteKills=Math.max(PROGRESS.eliteKills||0,STATE.elitesDefeated); PROGRESS.currentMap=STATE.mapId; if(!PROGRESS.unlocked)PROGRESS.unlocked=['jungle']; if(!PROGRESS.stars)PROGRESS.stars={}; if(STATE.wave>=STATE.maxWaves){ PROGRESS.stars[STATE.mapId]=Math.max(PROGRESS.stars[STATE.mapId]||0,rating()); unlockNextMap(); } recordMapBest(); saveProgress(); }
function effectiveDamage(base, towerType, enemyDef){ return Math.max(1, base * (enemyDef.resist?.[towerType] ?? 1)); }
function formatResist(def){ return `${def.armour}: P${Math.round((def.resist.pierce||1)*100)} B${Math.round((def.resist.blast||1)*100)} F${Math.round((def.resist.frost||1)*100)}`; }
function enemyIntel(type){ return ({compy:'light swarm',raptor:'fast runner',trike:'shielded armour',dilo:'heals nearby herd',rex:'alpha roar: surges herd'})[type]||'unknown threat'; }
function recommendedResponse(def){ const types=Object.keys(def||{}); if(types.includes('rex'))return 'Boss incoming: place Cryo at the gate and Cannons on the final bends.'; if(types.includes('trike')&&types.includes('dilo'))return 'Armour and healing incoming: Cannons first, then Cryo to isolate the healers.'; if(types.includes('trike'))return 'Shielded armour incoming: reinforce the curve with Cannons.'; if(types.includes('dilo'))return 'Healing pack incoming: use Cryo to separate targets, then focus fire.'; if(types.includes('raptor'))return 'Fast runners incoming: Rangers cover the early bends.'; return 'Light swarm incoming: a Ranger gives efficient early coverage.'; }
function speedLabel(){ return STATE.speed === 0.5 ? 'x0.5' : `x${STATE.speed}`; }
function mapName(){ return MAPS.find(m=>m.id===STATE.mapId)?.name||'Jungle Perimeter'; }
function toolUnlocked(type){ const needed=TOWERS[type]?.unlockMap; return !needed || (PROGRESS.unlocked||[]).includes(needed); }
function nextMap(){ const i=MAPS.findIndex(m=>m.id===STATE.mapId); return MAPS[i+1]||null; }
function nextUnlockText(){ const next=nextMap(); if(!next)return 'All campaign sectors cleared. Awaiting the offshore threat.'; return (PROGRESS.unlocked||[]).includes(next.id) ? `${next.name} unlocked — finish current sector to deploy.` : `Finish this sector to unlock ${next.name}.`; }
function storyForMap(id){ const i=Math.max(0,MAPS.findIndex(m=>m.id===id)); return STORY_BEATS[i]||STORY_BEATS[0]; }

const UI = {
  init(){
    this.credits=el('credits'); this.lives=el('lives'); this.wave=el('wave'); this.status=el('status'); this.start=el('startWave'); this.info=el('selectedInfo'); this.upgrade=el('upgradeBtn'); this.sell=el('sellBtn'); this.pause=el('pauseBtn'); this.speed=el('speedBtn'); this.logBox=el('log'); this.previewTitle=el('previewTitle'); this.previewList=el('previewList'); this.previewHint=el('previewHint'); this.cards=[...document.querySelectorAll('.towerCard')]; this.currentSector=el('currentSector'); this.sectorName=el('sectorName'); this.bestWave=el('bestWave'); this.bestScore=el('bestScore'); this.eliteKills=el('eliteKills'); this.mapList=el('mapList'); this.campaignNext=el('campaignNext');
    this.cards.forEach(card => { const select=()=>{ const type=card.dataset.type;if(!toolUnlocked(type)){this.log(`${TOWERS[type].name} becomes available on a later Wayfinder journey.`);return;} STATE.type=type; this.cards.forEach(c=>c.classList.toggle('active',c===card)); this.log(`${TOWERS[STATE.type].name} selected — ${TOWERS[STATE.type].perk}.`); sceneRef?.highlightPads(); this.render(); }; card.onclick=select; card.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}}; });
    this.placementActions = el('placementActions');
    this.confirmPlacement = el('confirmPlacement');
    this.confirmPlacement.onclick = () => sceneRef?.commitPlacementPreview();
    el('cancelPlacement').onclick = () => sceneRef?.hidePlacementPreview();
    this.start.onclick = () => sceneRef?.startWave(); this.upgrade.onclick = () => sceneRef?.upgradeSelected(); this.sell.onclick = () => sceneRef?.sellSelected();
    this.pause.onclick = () => { STATE.paused = !STATE.paused; this.render(); };
    this.speed.onclick = () => { const i=SPEEDS.indexOf(STATE.speed); STATE.speed = SPEEDS[(i+1)%SPEEDS.length]; this.log(STATE.speed === 0.5 ? 'Child speed enabled: slower waves for younger players.' : `Speed set to ${speedLabel()}.`); this.render(); };
    this.render();
  },
  log(message){ if(this.logBox)this.logBox.textContent = message; },
  renderMaps(){ if(!this.mapList)return; const signature=`${STATE.mapId}|${(PROGRESS.unlocked||[]).join(',')}|${JSON.stringify(PROGRESS.stars||{})}`; if(this._mapSignature===signature)return; this._mapSignature=signature; this.mapList.innerHTML=''; MAPS.forEach((map,index)=>{ const unlocked=(PROGRESS.unlocked||['jungle']).includes(map.id); const stars='★'.repeat(PROGRESS.stars?.[map.id]||0); const item=document.createElement('button'); item.type='button'; item.className='pill '+(STATE.mapId===map.id?'boss':''); item.textContent=unlocked?`${index+1}. ${map.name}${stars?' '+stars:''}`:`${index+1}. ${map.name} 🔒`; item.setAttribute('aria-label',unlocked?`${map.name}, ${stars?`${stars} earned`:'no stars yet'}${STATE.mapId===map.id?', current sector':''}`:`${map.name}, locked`); item.disabled=!unlocked; item.onclick=()=>{if(STATE.mapId===map.id)return;STATE.mapId=map.id;PROGRESS.currentMap=map.id;saveProgress();window.location.reload();}; this.mapList.appendChild(item); }); },
  renderProgress(){ if(this.currentSector)this.currentSector.textContent=mapName(); if(this.sectorName)this.sectorName.textContent=`${mapName()} · ${mapConfig().label}`; if(this.bestWave)this.bestWave.textContent=PROGRESS.bestWave||0; if(this.bestScore)this.bestScore.textContent=PROGRESS.bestByMap?.[STATE.mapId]?.bestScore||0; if(this.eliteKills)this.eliteKills.textContent=PROGRESS.eliteKills||0; if(this.campaignNext)this.campaignNext.textContent=`Next objective: ${nextUnlockText()}`; this.renderMaps(); },
  renderPreview(){
    const def = WAVES[Math.min(STATE.wave, WAVES.length-1)]; if(this.previewTitle)this.previewTitle.textContent = STATE.wave >= STATE.maxWaves ? 'All waves launched' : `Next: Wave ${STATE.wave+1}`; if(!this.previewList)return; const signature=`${STATE.wave}|${STATE.activeWaves}`; if(this._previewSignature===signature)return; this._previewSignature=signature; this.previewList.innerHTML='';
    Object.entries(def||{}).forEach(([type,count])=>{ const span=document.createElement('span'); span.className='pill '+(type==='rex'?'boss':''); span.textContent=`${ENEMIES[type].name} x${count} · ${enemyIntel(type)}`; this.previewList.appendChild(span); });
    const eliteText = STATE.wave >= 5 ? ' Elite variants may appear.' : ''; if(this.previewHint)this.previewHint.textContent = STATE.wave>=STATE.maxWaves ? 'Survive the remaining dinosaurs.' : STATE.activeWaves > 0 ? `You can launch early. Active waves: ${STATE.activeWaves}.` : `${recommendedResponse(def)}${eliteText}`;
  },
  requestRender(){
    PERF.batchedUiRequests++;
    if(this._renderPending)return;
    this._renderPending=true;
    this._renderFrame=requestAnimationFrame(()=>{this._renderPending=false;this.render();});
  },
  render(){
    if(this._renderPending){cancelAnimationFrame(this._renderFrame);this._renderPending=false;}
    PERF.uiRenders++;
    sceneRef?.refreshPlacementPreview();
    this.credits.textContent=STATE.credits; this.lives.textContent=STATE.lives; this.wave.textContent=`${STATE.wave}/${STATE.maxWaves}`; this.status.textContent=STATE.over?'Over':STATE.activeWaves>0?'Breach':STATE.wave>=STATE.maxWaves?'Secured':'Ready'; this.start.disabled=STATE.over||STATE.wave>=STATE.maxWaves; this.start.textContent = STATE.activeWaves > 0 && STATE.wave < STATE.maxWaves ? 'LAUNCH NEXT WAVE EARLY' : 'START NEXT WAVE'; this.pause.textContent=STATE.paused?'Resume':'Pause'; this.speed.textContent=speedLabel();
    this.cards.forEach(card => { const def=TOWERS[card.dataset.type], unlocked=toolUnlocked(card.dataset.type), detail=card.querySelector('p'); card.classList.toggle('unaffordable', STATE.credits < def.cost);card.classList.toggle('lockedTool',!unlocked);card.setAttribute('aria-disabled',String(!unlocked)); if(detail?.dataset.ready)detail.textContent=unlocked?detail.dataset.ready:detail.dataset.locked; }); this.renderProgress(); this.renderPreview(); sceneRef?.refreshInMapHud();
    if(!STATE.selected){ const d=TOWERS[STATE.type]; this.info.innerHTML=`Build mode: <strong>${d.name}</strong><br>${d.path} path · ${d.type}<br>${d.perk}<br>Hover or tap a glowing pad to preview range.`; this.upgrade.disabled=true; this.sell.disabled=true; return; }
    const t=STATE.selected, cost=t.upgradeCost(); this.info.innerHTML=`<strong>${t.def.name}</strong> · L${t.level}/5 · ${t.def.path}<br>Damage ${Math.round(t.damage)} · Range ${Math.round(t.range)}<br>Priority: ${t.targetingLabel()}<br>${t.nextPerk()} · $${cost}`; this.upgrade.disabled=STATE.credits<cost||t.level>=5; this.sell.disabled=false;
  }
};

class Tower {
  constructor(scene,pad,type){ this.scene=scene; this.pad=pad; this.type=type; this.def={...TOWERS[type]}; this.x=pad.xp; this.y=pad.yp; this.bucketIndex=scene.nearestRouteIndex(this.x,this.y); this.level=1; this.damage=this.def.damage; this.range=scene.placementRange(type); this.rate=this.def.rate; this.cool=0; this.target=null; this.targetScan=Phaser.Math.Between(0,90); this.parts=[]; this.draw(); }
  addPart(part,interactive=true){ this.parts.push(part); if(interactive)part?.setInteractive?.({useHandCursor:true}).on('pointerdown',()=>this.scene.selectTower(this)); return part; }
  draw(){
    const s=this.scene;
    this.footprint=54;
    this.body=this.addPart(s.add.graphics().setDepth(9),false);
    this.drawBody();
    if(this.type==='ranger'){
      this.turret=this.addPart(s.add.rectangle(this.x,this.y-5,16,24,this.def.color).setStrokeStyle(2,this.def.barrel).setDepth(11));
      this.barrel=this.addPart(s.add.rectangle(this.x+17,this.y-14,34,5,this.def.barrel).setDepth(12));
    }
    if(this.type==='cannon'){
      this.turret=this.addPart(s.add.rectangle(this.x,this.y-2,34,20,this.def.color).setStrokeStyle(2,this.def.barrel).setDepth(11));
      this.barrel=this.addPart(s.add.rectangle(this.x+20,this.y-10,38,10,this.def.barrel).setRotation(-.14).setDepth(12));
    }
    if(this.type==='cryo'||this.type==='beacon'||this.type==='decoy'){
      this.turret=this.addPart(s.add.circle(this.x,this.y-6,17,this.def.color).setStrokeStyle(3,this.def.barrel).setDepth(11));
      this.barrel=this.addPart(s.add.circle(this.x,this.y-6,7,0xffffff,.86).setDepth(12));
    }
    this.rangeCircle=this.addPart(s.add.circle(this.x,this.y,this.range,0xffffff,.04).setStrokeStyle(1,0xffffff,.12).setVisible(false).setDepth(6),false);
  }
  drawBody(selected=false){
    const g=this.body, x=this.x, y=this.y, c=this.def.color, b=this.def.barrel;
    g.clear();
    g.fillStyle(0x000000,.34).fillEllipse(x,y+20,54,16);
    g.fillStyle(0x111f19,.95).lineStyle(selected?4:3,selected?0xf5ff9c:c,selected?1:.92).fillRoundedRect(x-22,y-18,44,38,7).strokeRoundedRect(x-22,y-18,44,38,7);
    g.fillStyle(0x243b31,.98).fillCircle(x,y+1,18);
    g.lineStyle(1,0xffffff,.16).strokeCircle(x,y+1,18);
    if(this.type==='ranger'){
      g.fillStyle(0x77c7e4,.9).fillCircle(x-9,y-20,5);
      g.fillStyle(b,.82).fillRect(x-4,y+10,8,7);
    }else if(this.type==='cannon'){
      g.fillStyle(0x5b3921,.95).fillCircle(x-14,y+12,7);
      g.fillStyle(0xfff0cd,.78).fillCircle(x+4,y-4,5);
    }else{
      g.fillStyle(c,.13).lineStyle(2,b,.36).fillCircle(x,y-6,26).strokeCircle(x,y-6,26);
      g.fillStyle(b,.68).fillRect(x-2,y-26,4,38).fillRect(x-19,y-8,38,4);
    }
    g.fillStyle(selected?0xf5ff9c:0xdfffea,1).fillRoundedRect(x-10,y+24,20,10,3);
    g.fillStyle(0x07100d,1);
    for(let i=0;i<this.level;i++)g.fillRect(x-6+i*3,y+27,2,4);
  }
  select(on){ this.rangeCircle.setVisible(on); this.drawBody(on); }
  upgradeCost(){ return Math.round(this.def.cost*(.7+this.level*.62)); } sellValue(){ return Math.round(this.def.cost*(.45+this.level*.18)); }
  nextPerk(){ if(this.level>=5)return 'MAX: final upgrade installed'; if(this.type==='ranger')return this.level>=3?'Next: Overwatch targeting':'Next: Trailcaller damage'; if(this.type==='cannon')return this.level>=3?'Next: Resonant pulse radius':'Next: Herd-leader pulse'; if(this.type==='beacon')return 'Next: wider guiding light'; if(this.type==='decoy')return 'Next: faster lure rhythm'; return this.level>=3?'Next: Lantern lockdown':'Next: deeper mist field'; }
  upgrade(){ if(this.level>=5)return; this.level++; if(this.type==='ranger'){this.damage*=1.5;this.range+=22;this.rate*=.88;} if(this.type==='cannon'){this.damage*=1.4;this.range+=12;this.rate*=.93;this.def.splash+=this.level>=4?20:12;} if(this.type==='cryo'||this.type==='beacon'||this.type==='decoy'){this.damage*=1.16;this.range+=16;this.rate*=.9;this.def.slow=Math.max(.28,this.def.slow-.075);} this.rangeCircle.setRadius(this.range); this.drawBody(this.rangeCircle.visible); this.scene.floatText(this.x,this.y-42,this.nextPerk().replace('Next: ','UPGRADE: '),0xa7ff8f); this.scene.pulse(this.x,this.y,0xa7ff8f,46); }
  destroy(){ this.parts.forEach(p=>p?.destroy()); }
  aimAt(target){ if(!target)return; const a=Phaser.Math.Angle.Between(this.x,this.y,target.x,target.y); if(this.turret&&this.type!=='cryo')this.turret.setRotation(a+Math.PI/2); if(this.barrel&&this.type!=='cryo')this.barrel.setRotation(a); }
  targetPriority(enemy){const priorities={ranger:{raptor:4,compy:2},cannon:{rex:5,trike:4},cryo:{dilo:5,rex:4,trike:2}};return priorities[this.type]?.[enemy.type]||0;}
  targetingLabel(){return ({ranger:'Raptors → Compies',cannon:'Rex → Triceratops',cryo:'Dilophosaurs → Rex',beacon:'Fast herd → leaders',decoy:'Nearest herd → runners'})[this.type]||'Route progress';}
  chooseTarget(candidates,rangeSq){let chosen=null,best=-Infinity;candidates.forEach(enemy=>{if(!enemy.alive)return;const dx=this.x-enemy.x,dy=this.y-enemy.y,distSq=dx*dx+dy*dy;if(distSq>rangeSq)return;const score=this.targetPriority(enemy)*10000+(enemy.path||0)*100-distSq/Math.max(1,rangeSq);if(score>best){best=score;chosen=enemy;}});return chosen;}
  update(delta,enemies){ this.cool-=delta*STATE.speed; this.targetScan-=delta; const rangeSq=this.range*this.range; if(this.target){const dx=this.x-this.target.x,dy=this.y-this.target.y;if(!this.target.alive||dx*dx+dy*dy>rangeSq)this.target=null;} if(this.targetScan<=0){const previous=this.target;const candidates=this.scene.targetCandidatesFor(this); PERF.maxTargetCandidates=Math.max(PERF.maxTargetCandidates,candidates.length);const preferred=this.chooseTarget(candidates,rangeSq);if(preferred)this.target=preferred;if(previous&&this.target!==previous&&this.targetPriority(this.target)>this.targetPriority(previous))this.scene.floatText(this.x,this.y-45,`TRACK ${this.target.def?.name||this.target.type}`,0xffe58a);this.targetScan=STATE.speed>=3?120:95;} const target=this.target; this.aimAt(target); if(this.cool>0||!target)return; this.cool=this.rate; this.fire(target,enemies); }
  fire(target,enemies){this.scene.launchProjectile(this,target,()=>this.hit(target,enemies));}
  hit(target,enemies){ if(this.def.splash){ const splash=this.def.splash*(mapConfig().modifier?.cannonSplash||1); this.scene.pulse(target.x,target.y,this.def.color,splash); const splashSq=splash*splash; enemies.forEach(e=>{const dx=target.x-e.x,dy=target.y-e.y;if(e.alive&&dx*dx+dy*dy<=splashSq)e.damage(this.damage,this.def.type,0);}); } else target.damage(this.damage,this.def.type,this.def.slow||0); }
}

class Enemy {
  constructor(scene,type){ this.scene=scene; this.type=type; this.base=ENEMIES[type]; this.elite=STATE.wave>=6 && type!=='rex' && Math.random()<.18; this.def={...this.base}; const mapDiff=mapConfig().difficulty||1; const challenge=window.__JO_EXPEDITION?.difficulty?.()||{hp:1,reward:1}; this.def.hp=Math.round(this.def.hp*mapDiff*challenge.hp); this.def.reward=Math.round(this.def.reward*mapDiff*challenge.reward); if(this.elite){this.def={...this.def,hp:Math.round(this.def.hp*ELITE.hp),speed:Math.round(this.def.speed*ELITE.speed),reward:Math.round(this.def.reward*ELITE.reward*(mapConfig().modifier?.eliteReward||1)),damage:Math.ceil(this.def.damage*ELITE.damage),accent:ELITE.color,name:`Elite ${this.def.name}`};} this.alive=true; this.hp=this.def.hp; this.maxHp=this.def.hp; this.maxShield=type==='trike'?Math.round(this.maxHp*.2):0; this.shield=this.maxShield; this.path=0; this.routePoints=Phaser.Utils.Array.GetRandom(activeRoutes()).points; this.slow=1; this.x=this.routePoints[0].x; this.y=this.routePoints[0].y; this.lastVisualAt=-999; this.lastHpRenderAt=-999; this.hpDirty=true; this.group=scene.add.group(); this.draw(); }
  draw(){
    const d=this.def,s=d.size*(this.elite?1.12:1);
    this.drawSize=s;
    this.shadow=this.scene.add.ellipse(this.x,this.y+s*.72,s*3.2,s*.72,0x000000,.34).setDepth(4);
    const textureKey=`dino-${this.type}`;
    if(this.scene.textures.exists(textureKey)){
      const width=s*(this.type==='rex'?5.6:this.type==='trike'?5.1:5.3);
      const height=s*(this.type==='rex'?4.2:this.type==='trike'?3.82:3.98);
      this.artSprite=this.scene.add.image(this.x,this.y,textureKey).setDisplaySize(width,height).setDepth(6);
      this.artSprite.setOrigin(.5,.56);
      this.spriteBaseScaleX=this.artSprite.scaleX;
      this.spriteBaseScaleY=this.artSprite.scaleY;
      if(this.elite)this.artSprite.setTint(0xffe6a3);
      this.body=this.artSprite;
      this.group.addMultiple([this.shadow,this.artSprite]);
    }else{
      this.body=this.scene.add.ellipse(this.x,this.y,s*2.1,s*1.08,d.color).setStrokeStyle(this.elite?4:2,this.elite?0xffd86d:0x0b130f);
      this.head=this.scene.add.circle(this.x+s,this.y-s*.25,s*.48,d.accent).setStrokeStyle(1,0x0b130f);
      this.mark=this.scene.add.rectangle(this.x-s*.2,this.y-s*.12,s*.95,3,d.accent,.55).setRotation(.08);
      this.group.addMultiple([this.shadow,this.body,this.head,this.mark]);
    }
    const barWidth=Phaser.Math.Clamp(s*3.2,44,112);
    this.hpWidth=barWidth;
    this.nameTag=this.scene.add.text(this.x,this.y-s*2.05,`${d.name} · ${formatResist(this.base)}`,{fontSize:'11px',fontStyle:'bold',color:'#eef7f0',backgroundColor:'#06100ddd',padding:{x:5,y:2}}).setOrigin(.5).setAlpha(0).setDepth(12);
    this.hpBg=this.scene.add.rectangle(this.x,this.y-s*1.45,barWidth,7,0x07100d,.9).setStrokeStyle(1,0xffffff,.16).setDepth(11);
    this.hpBar=this.scene.add.rectangle(this.x,this.y-s*1.45,barWidth,7,this.elite?0xffd86d:0x9dff87).setDepth(12);
    this.group.addMultiple([this.nameTag,this.hpBg,this.hpBar]);
    if(this.type==='trike'){this.shieldBg=this.scene.add.rectangle(this.x,this.y-s*1.76,barWidth,4,0x07100d,.9).setStrokeStyle(1,0x9fdcff,.55).setDepth(11);this.shieldBar=this.scene.add.rectangle(this.x,this.y-s*1.76,barWidth,4,0x77d8ff).setDepth(12);this.group.addMultiple([this.shieldBg,this.shieldBar]);}
    this.body.setInteractive().on('pointerover',()=>this.nameTag.setAlpha(1)).on('pointerout',()=>this.nameTag.setAlpha(0)).on('pointerdown',()=>{this.nameTag.setAlpha(1);this.scene.time.delayedCall(1200,()=>this.nameTag?.setAlpha(0));});
  }
  damage(amount,type,slow){
    if(!this.alive)return;
    const real=effectiveDamage(amount,type,this.base);
    this.hp-=real;
    if(slow){this.slow=slow;this.statusType='frost';}
    this.hpDirty=true;
    const now=this.scene.time.now||0;
    const canShowHitVisual=this.scene.allowHitVisual(now,this.lastVisualAt);
    if(this.artSprite&&canShowHitVisual){
      this.artSprite.setTintFill(type==='frost'?0xcffcff:type==='blast'?0xffd09a:0xffffff);
      this.scene.time.delayedCall(72,()=>{if(this.artSprite?.active)this.artSprite.clearTint();});
    }
    if(canShowHitVisual){
      this.lastVisualAt=now;
      const strong=real>amount*1.08;
      this.scene.floatText(this.x,this.y-this.drawSize*1.55,`${strong?'CRIT ':''}${Math.round(real)}`,type==='blast'?0xffbf73:type==='frost'?0x9ef5ff:0xfff2a8);
      if(type==='blast')this.scene.impactBurst(this.x,this.y,0xffbf73,7);
      if(type==='frost')this.scene.frostBurst(this.x,this.y);
    }else PERF.skippedHitVisuals++;
    if(this.hp<=0)this.kill();
  }
  kill(){
    if(!this.alive)return;
    this.alive=false;
    if(this.elite)STATE.elitesDefeated++;
    STATE.credits+=this.def.reward;
    this.scene.floatText(this.x,this.y-28,`+$${this.def.reward}`,0xffd86d);
    this.scene.pulse(this.x,this.y,this.elite?0xffd86d:0xf3ffb0,this.elite?58:40);
    this.scene.impactBurst(this.x,this.y,this.elite?0xffd86d:this.def.color,this.elite?12:7);
    window.JOSettingsSound?.play?.('defeat');
    const targets=this.group.getChildren().filter(Boolean);
    this.scene.tweens.add({targets,alpha:0,y:'-=10',duration:220,ease:'Quad.easeOut',onComplete:()=>this.group.destroy(true)});
    UI.requestRender();
  }
  breach(){ if(!this.alive)return; this.alive=false; STATE.lives-=this.def.damage; this.scene.cameras.main.shake(180,.005); this.scene.pulse(mapConfig().gate.x,mapConfig().gate.y,0xff5c45,70); window.JOSettingsSound?.play?.('breach'); this.group.destroy(true); UI.log(`${this.def.name} breached the gate.`); if(STATE.lives<=0)this.scene.endGame(false); UI.requestRender(); }
  update(delta){ const target=this.routePoints[this.path+1]; if(!target){this.breach();return;} const move=this.def.speed*this.slow*(mapConfig().modifier?.speed||1)*(delta/1000)*STATE.speed; const dx=target.x-this.x,dy=target.y-this.y,distSq=dx*dx+dy*dy; if(distSq<=move*move){this.x=target.x;this.y=target.y;this.path++;}else{const step=move/Math.sqrt(distSq);this.x+=dx*step;this.y+=dy*step;} this.slow=Math.min(1,this.slow+.004*(mapConfig().modifier?.frostRecovery||1)); this.position(); }
  position(){
    const s=this.drawSize;
    const animNow=(typeof performance!=='undefined'?performance.now():Date.now());
    const bob=Math.sin(animNow/(this.type==='trike'||this.type==='rex'?150:92)+this.path)*s*.055;
    this.shadow.setPosition(this.x,this.y+s*.72).setScale(1-bob/(s*7),1);
    if(this.artSprite){
      const stride=Math.sin(animNow/105+this.path)*.025;
      this.artSprite.setPosition(this.x,this.y+bob).setScale(this.spriteBaseScaleX*(1+stride),this.spriteBaseScaleY*(1-stride*.45));
    }else{
      this.body.setPosition(this.x,this.y+bob);
      this.head?.setPosition(this.x+s,this.y-s*.25+bob);
      this.mark?.setPosition(this.x-s*.2,this.y-s*.12+bob);
    }
    this.nameTag.setPosition(this.x,this.y-s*2.05);
    const now=this.scene.time.now||0;
    if(this.hpDirty||now-this.lastHpRenderAt>=PERFORMANCE_LIMITS.hpRefreshMs){
      const barY=this.y-s*1.45;
      const pct=Math.max(0,this.hp/this.maxHp);
      this.hpBg.setPosition(this.x,barY);
      this.hpBar.setPosition(this.x-(this.hpWidth-this.hpWidth*pct)/2,barY).setSize(this.hpWidth*pct,7);
      if(this.shieldBar){const shieldPct=Math.max(0,Math.min(1,this.shield/this.maxShield));const shieldY=this.y-s*1.76;this.shieldBg.setPosition(this.x,shieldY);this.shieldBar.setPosition(this.x-(this.hpWidth-this.hpWidth*shieldPct)/2,shieldY).setSize(this.hpWidth*shieldPct,4);}
      this.lastHpRenderAt=now;
      this.hpDirty=false;
    }
    if(this.statusType==='frost'&&this.slow>=.99)this.statusType=null;
  }
}

class GameScene extends Phaser.Scene {
  constructor(){ super('main'); this.enemies=[]; this.enemyBuckets=[]; this.towers=[]; this.pads=[]; this.mapLayers=[]; this.combatLabels=[]; this.projectilePool=[]; this.activeEffects=0; }
  preload(){ Object.entries(DINO_TEXTURES).forEach(([type,path])=>this.load.image(`dino-${type}`,path)); this.load.image('meadow-beacon-background','assets/maps/meadow-beacon-background-v1.png'); this.load.image('twinwater-crossing-background','assets/maps/twinwater-crossing-background-v1.png'); this.load.image('sunken-orchard-background','assets/maps/sunken-orchard-background-v1.png'); this.load.image('amber-quarry-background','assets/maps/amber-quarry-background-v1.png'); this.load.image('cloudstep-terraces-background','assets/maps/cloudstep-terraces-background-v1.png'); this.load.image('fireflower-basin-background','assets/maps/fireflower-basin-background-v1.png'); this.load.image('skyneedle-background','assets/maps/skyneedle-background-v1.png'); this.load.image('jungle-background','assets/maps/jungle/background-v05.png'); this.load.image('service-road-background','assets/maps/service-road/background-v1.png'); this.load.image('quarry-ravine-background','assets/maps/quarry-ravine/background-v1.png'); this.load.image('research-marsh-background','assets/maps/research-marsh/background-v1.png'); this.load.image('visitor-centre-background','assets/maps/visitor-centre/background-v1.png'); this.load.image('containment-paddocks-background','assets/maps/containment-paddocks/background-v1.png'); this.load.image('cliffside-relay-background','assets/maps/cliffside-relay/background-v1.png'); this.load.image('fossil-dig-site-background','assets/maps/fossil-dig-site/background-v1.png'); this.load.image('radio-tower-background','assets/maps/radio-tower/background-v1.png'); this.load.image('extraction-zone-background','assets/maps/extraction-zone/background-v1.png'); this.load.image('story-great-bloom','assets/story/great-bloom-opening-v1.png'); this.load.image('story-great-bloom-twinwater','assets/story/great-bloom-twinwater-v1.png'); this.load.image('story-great-bloom-orchard','assets/story/great-bloom-orchard-v1.png'); this.load.image('story-great-bloom-amber','assets/story/great-bloom-amber-v1.png'); this.load.image('story-great-bloom-cloudstep','assets/story/great-bloom-cloudstep-v1.png'); this.load.image('story-great-bloom-fireflower','assets/story/great-bloom-fireflower-v1.png'); this.load.image('story-great-bloom-skyneedle','assets/story/great-bloom-skyneedle-v1.png'); }
  create() {
    sceneRef = this;
    window.__JO_SCENE = this;
    this.announcedThreats = new Set();
    PROGRESS.runs = (PROGRESS.runs || 0) + 1;
    saveProgress();
    this.installLongFrameObserver();
    this.drawMap();
    this.createPads();
    this.input.keyboard?.on('keydown-ESC', this.hidePlacementPreview, this);
    let resumeHover = false;
    this.input.on('gameout', () => {
      if (!this.previewPad || this.touchPreview) return;
      resumeHover = true;
      this.hidePlacementPreview();
    });
    this.input.on('pointermove', (pointer, over) => {
      if (pointer.wasTouch || !resumeHover) return;
      resumeHover = false;
      // Phaser can retain the hovered pad across a canvas exit, skipping pointerover on return.
      const pad = this.pads.find(candidate => over.includes(candidate));
      if (pad && !this.touchPreview) this.showPlacementPreview(pad);
    });
    this.createInMapHud();
    UI.render();
    this.highlightPads();
    this.playMissionSequence();
    window.__JO_READY = true;
  }
  update(time,delta){ PERF.frames++; PERF.lastFrameMs=Math.round(delta); PERF.avgFrameMs=Math.round(PERF.avgFrameMs?PERF.avgFrameMs*.96+delta*.04:delta); if(delta>=PERFORMANCE_LIMITS.longFrameMs)recordLongFrame(delta); if(STATE.paused||STATE.over)return; this.spawn(delta); this.compactEnemies(); for(let i=0;i<this.enemies.length;i++)this.enemies[i].update(delta); this.rebuildEnemyBuckets(); for(let i=0;i<this.towers.length;i++)this.towers[i].update(delta,this.enemies); PERF.maxEnemies=Math.max(PERF.maxEnemies,this.enemies.length); PERF.maxActiveEffects=Math.max(PERF.maxActiveEffects,this.activeEffects); PERF.maxActiveProjectiles=Math.max(PERF.maxActiveProjectiles,this.projectilePool.filter(item=>item.active).length); if(STATE.activeWaves>0&&STATE.queue.length===0&&this.enemies.length===0)this.allWavesComplete(); }
  compactEnemies(){
    let write=0, removed=0;
    for(let read=0;read<this.enemies.length;read++){
      const enemy=this.enemies[read];
      if(enemy.alive)this.enemies[write++]=enemy; else removed++;
    }
    if(removed){this.enemies.length=write;PERF.enemyCompactions++;}
  }
  rebuildEnemyBuckets(){
    const count=route().length;
    if(this.enemyBuckets.length!==count)this.enemyBuckets=Array.from({length:count},()=>[]);
    else for(let i=0;i<this.enemyBuckets.length;i++)this.enemyBuckets[i].length=0;
    for(let i=0;i<this.enemies.length;i++){
      const enemy=this.enemies[i];
      const bucket=Math.min(count-1,Math.max(0,enemy.path));
      this.enemyBuckets[bucket].push(enemy);
    }
  }
  targetCandidatesFor(tower){
    if(routes().length>1)return this.enemies;
    if(!this.enemyBuckets.length)return this.enemies;
    const candidates=[];
    const maxPad=PERFORMANCE_LIMITS.enemyBucketPadding+1;
    for(let pad=PERFORMANCE_LIMITS.enemyBucketPadding;pad<=maxPad&&candidates.length===0;pad++){
      for(let i=Math.max(0,tower.bucketIndex-pad);i<=Math.min(this.enemyBuckets.length-1,tower.bucketIndex+pad);i++)candidates.push(...this.enemyBuckets[i]);
    }
    return candidates;
  }
  nearestRouteIndex(x,y){
    let bestIndex=0, bestDist=Infinity;
    const r=route();
    for(let i=0;i<r.length;i++){const dx=x-r[i].x,dy=y-r[i].y,d=dx*dx+dy*dy;if(d<bestDist){bestDist=d;bestIndex=i;}}
    return bestIndex;
  }
  frameLoad(){ return this.enemies.length + this.activeEffects*.65 + this.projectilePool.filter(item=>item.active).length*.5; }
  allowHitVisual(now,lastVisualAt){ return now-lastVisualAt>=PERFORMANCE_LIMITS.visualHitCooldown && this.activeEffects<PERFORMANCE_LIMITS.effects*.82 && (this.enemies.length<34 || this.effectDensity()<.72); }
  installLongFrameObserver(){
    if(!('PerformanceObserver' in window)||!PerformanceObserver.supportedEntryTypes?.includes('longtask'))return;
    this.longFrameObserver=new PerformanceObserver(list=>list.getEntries().forEach(entry=>recordLongFrame(entry.duration,'long-task')));
    this.longFrameObserver.observe({entryTypes:['longtask']});
    this.events.once('shutdown',()=>this.longFrameObserver?.disconnect());
  }
  acquireProjectile(){
    let item=this.projectilePool.find(entry=>!entry.active);
    if(!item&&this.projectilePool.length<PERFORMANCE_LIMITS.projectiles){
      item={active:false,shot:this.add.circle(0,0,5,0xffffff).setVisible(false),trail:this.add.line(0,0,0,0,0,0,0xffffff,.28).setDepth(2).setVisible(false),flash:this.add.circle(0,0,12,0xffffff,.55).setVisible(false)};
      this.projectilePool.push(item);
    }
    return item;
  }
  releaseProjectile(item){
    if(!item)return;
    this.tweens.killTweensOf([item.shot,item.flash]);
    item.shot.setVisible(false).setActive(false);
    item.trail.setVisible(false).setActive(false);
    item.flash.setVisible(false).setActive(false);
    item.active=false;
  }
  launchProjectile(tower,target,onHit){
    const item=this.acquireProjectile();
    if(!item){PERF.skippedProjectiles++;onHit();return;}
    const color=tower.def.barrel||tower.def.color;
    item.active=true;
    item.shot.setPosition(tower.x,tower.y-12).setRadius(tower.type==='cannon'?7:5).setFillStyle(color,1).setAlpha(1).setVisible(true).setActive(true);
    item.trail.setTo(tower.x,tower.y-12,target.x,target.y).setStrokeStyle(1,tower.def.color,.28).setVisible(true).setActive(true);
    item.flash.setPosition(tower.x+14,tower.y-14).setRadius(12).setFillStyle(tower.def.color,.55).setAlpha(1).setVisible(true).setActive(true);
    this.tweens.add({targets:item.flash,alpha:0,radius:24,duration:120});
    this.tweens.add({targets:item.shot,x:target.x,y:target.y,duration:tower.type==='cannon'?180:115,onComplete:()=>{this.releaseProjectile(item);onHit();}});
  }
  clearMapLayers(){ this.mapLayers.forEach(x=>x?.destroy?.()); this.mapLayers=[]; }
  drawMap(){
    this.clearMapLayers();
    const cfg=mapConfig();
    this.mapLayers.push(this.add.rectangle(640,360,1280,720,cfg.bg));
    const terrain=this.add.graphics();
    const terrainCount=STATE.mapId==='jungle'?115:180;
    for(let i=0;i<terrainCount;i++){
      terrain.fillStyle(Phaser.Math.RND.pick(cfg.terrain),Phaser.Math.FloatBetween(.1,.28));
      terrain.fillCircle(Phaser.Math.Between(0,1280),Phaser.Math.Between(0,720),Phaser.Math.Between(7,28));
    }
    this.mapLayers.push(terrain);
    const backgroundKey=cfg.background || null;
    const hasMapArt=Boolean(backgroundKey&&this.textures.exists(backgroundKey));
    if(hasMapArt)this.mapLayers.push(this.add.image(640,360,backgroundKey).setDisplaySize(1280,720));
    if(!hasMapArt&&STATE.mapId!=='jungle')this.drawBiomeProps(STATE.mapId);
    const g=this.add.graphics();
    this.mapLayers.push(g);
    const isJungle=STATE.mapId==='jungle';
    const visualRoutes=routes();
    const pathStyle=hasMapArt?(ROUTE_DEBUG?[[10,0xff3b7d,.82],[3,0xffffff,.96]]:[]):[[92,0x12231b,.7],[78,0x3a3324,1],[58,0x6d5a39,1],[40,0xa28a59,1],[5,0xf1d98b,.24]];
    visualRoutes.forEach((visualPoints, routeIndex)=>pathStyle.forEach(([w,c,a])=>{
      g.lineStyle(w,c,routeIndex===0?a:Math.max(.22,a*.8));
      g.beginPath();
      g.moveTo(visualPoints[0].x,visualPoints[0].y);
      visualPoints.slice(1).forEach(p=>g.lineTo(p.x,p.y));
      g.strokePath();
    }));
    visualRoutes.forEach((points,index)=>{
      const start=points[0];
      this.mapLayers.push(this.add.circle(start.x,start.y,22,0xffdf78,.15).setStrokeStyle(3,0xffeb99,.9));
      this.mapLayers.push(this.add.text(start.x,start.y-34,`TRAIL ${String.fromCharCode(65+index)}`,{fontFamily:'Trebuchet MS, Arial Rounded MT Bold, sans-serif',fontSize:'11px',fontStyle:'bold',color:'#70442f',backgroundColor:'#fff3c9d9',padding:{x:6,y:3}}).setOrigin(.5));
    });
    if(ROUTE_DEBUG){
      visualRoutes.forEach(points=>points.forEach(point=>this.mapLayers.push(this.add.circle(point.x,point.y,7,0xfff7bd,1).setStrokeStyle(3,0x9e174d,1).setDepth(18))));
    }
    const gate=cfg.gate;
    const gateColor=STATE.mapId==='jungle'?0x5ab1d8:0x243239;
    const gateAccent=STATE.mapId==='jungle'?0xffe26d:0x7fffd0;
    if(!hasMapArt){this.mapLayers.push(this.add.rectangle(gate.x,gate.y,132,154,gateColor).setStrokeStyle(5,gateAccent));this.mapLayers.push(this.add.rectangle(gate.x,gate.y,90,108,0x102937,.44).setStrokeStyle(3,0xffffff,.55));this.mapLayers.push(this.add.rectangle(gate.x-66,gate.y+58,14,34,gateAccent,.9));this.mapLayers.push(this.add.rectangle(gate.x+66,gate.y+58,14,34,gateAccent,.9));this.mapLayers.push(this.add.text(gate.x,gate.y-76,'WAY\nSTONE',{fontSize:'24px',align:'center',fontStyle:'bold'}).setOrigin(.5));}
    this.mapLayers.push(this.add.text(24,24,`${mapName().toUpperCase()} · ${cfg.label.toUpperCase()}`,{fontFamily:'Trebuchet MS, Arial Rounded MT Bold, sans-serif',fontSize:'20px',fontStyle:'bold',color:'#653d2b',backgroundColor:'#fff4d9e8',padding:{x:11,y:7},stroke:'#fffaf0',strokeThickness:1}).setDepth(19));
    this.mapLayers.push(this.add.rectangle(640,360,1280,720,0x020605,hasMapArt?0:STATE.mapId==='jungle'?0:.1));
  }
  drawBiomeProps(mapId){
    const addRock=(x,y,s,c)=>{this.mapLayers.push(this.add.ellipse(x,y,s*1.5,s,c,.55).setStrokeStyle(2,0x000000,.25));};
    const addPalm=(x,y,scale=1)=>{const trunk=this.add.rectangle(x,y,9*scale,62*scale,0x493526).setStrokeStyle(1,0x1b241a,.55);const leaves=[];[-1.05,-.52,0,.52,1.05].forEach((angle,index)=>{const leaf=this.add.ellipse(x+Math.sin(angle)*25*scale,y-31*scale-Math.cos(angle)*7*scale,48*scale,15*scale,index%2?0x497e4d:0x315f3c,.84).setRotation(angle*.52);leaves.push(leaf);});this.mapLayers.push(trunk,...leaves);};
    const addLava=(x,y)=>{this.mapLayers.push(this.add.ellipse(x,y,70,20,0xff6a2a,.45)); this.mapLayers.push(this.add.ellipse(x,y,36,11,0xffc16a,.65));};
    const addRuin=(x,y)=>{this.mapLayers.push(this.add.rectangle(x,y,38,62,0x6e7768,.55).setStrokeStyle(2,0x323c31,.8));};
    if(['jungle','ruins','citadel'].includes(mapId)){ [[70,100,1.2],[1180,640,1.35],[1060,520,.9],[180,600,1.1],[1215,90,1.15],[35,650,1.25]].forEach(([x,y,s])=>addPalm(x,y,s)); }
    if(['canyon','volcano','crater','core'].includes(mapId)){ [[120,90,42],[1140,610,50],[280,620,36],[980,110,32]].forEach(([x,y,s])=>addRock(x,y,s,0x594233)); }
    if(['volcano','core'].includes(mapId)){ [[170,180],[1110,510],[880,140]].forEach(([x,y])=>addLava(x,y)); }
    if(['ruins','citadel'].includes(mapId)){ [[102,180],[1170,470],[940,620]].forEach(([x,y])=>addRuin(x,y)); }
    if(['river','marsh','night'].includes(mapId)){ this.mapLayers.push(this.add.ellipse(1080,620,260,72,0x2a5f89,.3)); this.mapLayers.push(this.add.ellipse(240,90,200,54,0x2c6e9e,.22)); }
    if(mapId==='jungle'){
      const jungleArt=this.add.graphics();
      // Deliberately restrained until dedicated jungle-map artwork is available.
      jungleArt.fillStyle(0x1b3a28,.42).fillRoundedRect(22,48,198,94,24).fillRoundedRect(1030,34,196,88,25).fillRoundedRect(26,592,222,88,22).fillRoundedRect(1000,580,218,86,22);
      jungleArt.lineStyle(2,0x86a77b,.16);
      [[190,110,19],[1160,195,16],[365,610,17],[735,520,20],[1115,650,18]].forEach(([x,y,r])=>{
        jungleArt.fillStyle(0x4d5a4b,.58).fillCircle(x,y,r).strokeCircle(x,y,r);
      });
      jungleArt.lineStyle(2,0x9ab17b,.22);
      padPositions().forEach(([x,y])=>jungleArt.strokeCircle(x,y,39));
      this.mapLayers.push(jungleArt);
    }
  }
  createInMapHud(){
    const fieldHud={fontFamily:'Trebuchet MS, Arial Rounded MT Bold, sans-serif',fontStyle:'bold',color:'#643d2a',backgroundColor:'#fff3d8e8',padding:{x:10,y:6},stroke:'#fff9e9',strokeThickness:1};
    this.hudCredits=this.add.text(1248,18,'TRAILMARKS 0',{...fieldHud,fontSize:'20px'}).setOrigin(1,0).setDepth(20);
    this.hudLives=this.add.text(1248,62,'LIVES 0',{...fieldHud,fontSize:'22px',color:'#8a4b37'}).setOrigin(1,0).setDepth(20);
    this.hudWave=this.add.text(1248,674,'WAVE 0/10',{...fieldHud,fontSize:'20px',color:'#5d6330',backgroundColor:'#fff0b6e8'}).setOrigin(1,1).setDepth(20);
  }
  refreshInMapHud(){ if(!this.hudCredits)return; this.hudCredits.setText(`TRAILMARKS ${STATE.credits}`); this.hudLives.setText(`LIVES ${STATE.lives}`); this.hudWave.setText(`WAVE ${STATE.wave}/${STATE.maxWaves}`); }
  playStoryCard(title,body,onClose,options={}){
    const artKey=options.art;
    const hasArt=artKey&&this.textures.exists(artKey);
    const bg=this.add.rectangle(640,360,1280,720,0x24150f,1).setDepth(40);
    const inner=this.add.rectangle(640,360,1280,720,0xffd394,.96).setDepth(40);
    const objects=[bg,inner];
    if(artKey&&this.textures.exists(artKey)){
      const maskShape=this.add.graphics().fillStyle(0xffffff).fillRect(0,0,1280,720).setDepth(40);
      const art=this.add.image(640,360,artKey).setDisplaySize(1280,720).setDepth(41);
      art.setMask(maskShape.createGeometryMask());
      const tint=this.add.rectangle(640,360,1280,720,0x3b2019,.18).setDepth(42);
      objects.push(maskShape,art,tint);
    }
    const shade=this.add.rectangle(305,360,610,720,0x2c160f,hasArt?.6:.88).setDepth(43);
    const textPanel=this.add.rectangle(330,360,490,640,0xfff3d6,hasArt?.93:.98).setStrokeStyle(2,0xffffff,.72).setDepth(44);
    const panelEdge=this.add.rectangle(88,360,10,640,0xe89158,.95).setDepth(45);
    const textStyle={fontFamily:'Trebuchet MS, Arial, sans-serif'};
    const eyebrow=this.add.text(128,110,options.eyebrow||'WAYFINDER FIELD JOURNAL',{...textStyle,fontSize:'15px',fontStyle:'bold',color:'#b45d3c',letterSpacing:2}).setDepth(46);
    const t1=this.add.text(128,157,title,{...textStyle,fontSize:'46px',fontStyle:'bold',color:'#58392b',wordWrap:{width:400}}).setDepth(46);
    const t2=this.add.text(128,270,body,{...textStyle,fontSize:'22px',color:'#6e4b39',lineSpacing:9,wordWrap:{width:392}}).setDepth(46);
    const t3=this.add.text(128,596,'TAP TO CONTINUE  ›',{...textStyle,fontSize:'18px',fontStyle:'bold',color:'#bd683f'}).setDepth(46);
    const t4=this.add.text(128,632,'ESC skips the briefing · Replay from Settings',{...textStyle,fontSize:'13px',color:'#92715a'}).setDepth(46);
    objects.push(shade,textPanel,panelEdge,eyebrow,t1,t2,t3,t4);
    const close=()=>{objects.forEach(x=>x.destroy());this.input.keyboard?.off('keydown-ESC',close);onClose?.();};
    this.input.keyboard?.once('keydown-ESC',close);
    objects.forEach(o=>o.setInteractive().on('pointerdown',close));
  }
  playSequence(cards,done){const wasPaused=STATE.paused;STATE.paused=true;UI.render();const queue=[...cards];const next=()=>{const item=queue.shift();if(!item){STATE.paused=wasPaused;UI.render();done?.();return;}this.playStoryCard(item.title,item.body,next,item);};next();}
  playMissionSequence(){
    if(PROGRESS.storyVersionByMap?.[STATE.mapId]===STORY_ART_VERSION){this.startTutorial();return;}
    const story=STORY_SEQUENCES[STATE.mapId];
    const cards=story?[story.intro,{eyebrow:'MISSION OBJECTIVE',title:mapName(),body:story.objective,art:STORY_ART_BY_MAP[STATE.mapId]}]:[{title:'Campaign Brief',body:storyForMap(STATE.mapId),art:STORY_ART_BY_MAP[STATE.mapId]}];
    this.playSequence(cards,()=>{PROGRESS.storySeen[STATE.mapId]=true;PROGRESS.storyVersionByMap[STATE.mapId]=STORY_ART_VERSION;saveProgress();this.announceToolArrival();this.startTutorial();});
  }
  announceToolArrival(){ const entry=Object.entries(TOWERS).find(([,tower])=>tower.unlockMap===STATE.mapId); if(!entry)return; const [,tower]=entry; this.time.delayedCall(260,()=>this.tacticalAlert(`${tower.name.toUpperCase()} READY · ${tower.perk.toUpperCase()}`,tower.color)); }
  startTutorial(){
    if(STATE.mapId!=='jungle'||localStorage.getItem(TUTORIAL_KEY))return;
    this.tutorialStep=0;
    this.showTutorial('1 · BUILD A RANGER','Hover or tap a glowing pad to preview range, then build. Rangers stop fast runners before they reach the bend.');
    const first=this.pads[0];
    if(first?.glow)this.tweens.add({targets:first.glow,alpha:.36,scale:1.2,duration:520,yoyo:true,repeat:-1});
  }
  showTutorial(title,body){
    this.tutorialObjects?.forEach(o=>o.destroy());
    const bg=this.add.rectangle(640,650,850,92,0x06100d,.94).setStrokeStyle(2,0xffe58a,.85).setDepth(35);
    const heading=this.add.text(250,624,title,{fontSize:'18px',fontStyle:'bold',color:'#ffe58a'}).setDepth(36);
    const copy=this.add.text(250,652,body,{fontSize:'15px',color:'#eff8ef',wordWrap:{width:760}}).setDepth(36);
    this.tutorialObjects=[bg,heading,copy];
  }
  advanceTutorial(action){
    if(this.tutorialStep===0&&action==='build'){
      this.tutorialStep=1;
      this.pads.forEach(p=>this.tweens.killTweensOf(p.glow));
      this.showTutorial('2 · LAUNCH WAVE 1','Start when ready. Ranger handles runners; Cannon handles armoured groups; Cryo buys time at the gate.');
    }else if(this.tutorialStep===1&&action==='wave'){
      this.tutorialStep=2;
      localStorage.setItem(TUTORIAL_KEY,'complete');
      this.showTutorial('WAYSTONE LIT','Trail ready. Tap dinosaurs to inspect their needs and watch for coloured guidance feedback.');
      this.time.delayedCall(3200,()=>{this.tutorialObjects?.forEach(o=>o.destroy());this.tutorialObjects=[];});
    }
  }
  placementRange(type = STATE.type) {
    const modifier = mapConfig().modifier;
    return TOWERS[type].range + (modifier?.[`${type}Range`] || 0);
  }
  canPreviewPlacement(pad) {
    return pad && !pad.tower && !STATE.over && toolUnlocked(STATE.type) &&
      STATE.credits >= TOWERS[STATE.type].cost;
  }
  showPlacementPreview(pad, touch = false) {
    this.previewPad = pad;
    this.touchPreview = touch;
    this.refreshPlacementPreview();
  }
  refreshPlacementPreview() {
    const pad = this.previewPad;
    if (!pad) return;
    if (!this.canPreviewPlacement(pad)) {
      this.hidePlacementPreview();
      return;
    }
    const def = TOWERS[STATE.type];
    const range = this.placementRange();
    const preview = this.placementPreview;
    if (!preview.visible || preview.x !== pad.xp || preview.y !== pad.yp ||
        preview.radius !== range || preview.strokeColor !== def.color) {
      preview.setPosition(pad.xp, pad.yp).setRadius(range)
        .setStrokeStyle(5, def.color, 1).setFillStyle(def.color, .17).setVisible(true);
      this.placementOutline.setPosition(pad.xp, pad.yp).setRadius(range).setVisible(true);
    }
    UI.placementActions.hidden = !this.touchPreview;
    if (this.touchPreview) UI.confirmPlacement.textContent = `Build ${def.name} · $${def.cost}`;
  }
  hidePlacementPreview() {
    this.previewPad = null;
    this.touchPreview = false;
    this.placementPreview?.setVisible(false);
    this.placementOutline?.setVisible(false);
    UI.placementActions.hidden = true;
  }
  commitPlacementPreview() {
    const pad = this.previewPad;
    if (this.canPreviewPlacement(pad)) this.buildTower(pad);
    this.hidePlacementPreview();
  }
  createPads() {
    this.hidePlacementPreview();
    this.pads.forEach(pad => {
      pad.glow?.destroy();
      pad.core?.destroy();
      pad.destroy();
    });
    this.pads = [];
    this.placementOutline?.destroy();
    this.placementPreview?.destroy();
    this.placementOutline = this.add.circle(0, 0, 1, 0xffffff, 0)
      .setStrokeStyle(10, 0x102019, .88).setDepth(7).setVisible(false);
    this.placementPreview = this.add.circle(0, 0, 1, 0xffffff, 0).setDepth(8).setVisible(false);
    const compact = STATE.mapId === 'jungle';
    padPositions().forEach(([x, y]) => {
      const pad = this.add.circle(x, y, compact ? 22 : 35, 0x14261c, compact ? .66 : 1);
      pad.xp = x;
      pad.yp = y;
      pad.tower = null;
      pad.setInteractive();
      pad.on('pointerdown', pointer => {
        if (!pointer.wasTouch && this.previewPad === pad && !this.touchPreview) {
          this.commitPlacementPreview();
        } else {
          this.showPlacementPreview(pad, pointer.wasTouch);
        }
      });
      pad.on('pointerover', pointer => {
        if (!pointer.wasTouch) this.showPlacementPreview(pad);
      });
      pad.on('pointerout', () => {
        if (!this.touchPreview && this.previewPad === pad) this.hidePlacementPreview();
      });
      pad.glow = this.add.circle(x, y, compact ? 31 : 47, 0x9cff7d);
      pad.core = this.add.circle(x, y, compact ? 6 : 10, 0xa7ff8f, compact ? .64 : .72);
      this.pads.push(pad);
    });
  }
  highlightPads() {
    const compact = STATE.mapId === 'jungle';
    this.pads.forEach(pad => {
      const eligible = this.canPreviewPlacement(pad);
      pad.setStrokeStyle(eligible ? (compact ? 4 : 6) : (compact ? 3 : 4), eligible ? 0xb8ff9d : 0x547060);
      pad.glow.setAlpha(eligible ? (compact ? .075 : .12) : (compact ? .018 : .025));
    });
  }
  buildTower(pad){ if(pad.tower||STATE.over)return; const def=TOWERS[STATE.type]; if(!toolUnlocked(STATE.type)){UI.log(`${def.name} is not yet unlocked.`);return;} if(STATE.credits<def.cost){UI.log(`Need $${def.cost} for ${def.name}.`);return;} STATE.credits-=def.cost; const tower=new Tower(this,pad,STATE.type); pad.tower=tower; this.towers.push(tower); this.selectTower(tower); this.floatText(pad.xp,pad.yp-46,`${def.name} built`,0xa7ff8f); this.impactBurst(pad.xp,pad.yp,def.color,10); UI.log(`${def.name} built. ${def.perk}.`); UI.render(); this.highlightPads(); this.advanceTutorial('build'); }
  selectTower(tower){ this.hidePlacementPreview(); if(STATE.selected)STATE.selected.select(false); STATE.selected=tower; tower.select(true); UI.render(); }
  upgradeSelected(){ const tower=STATE.selected; if(!tower)return; const cost=tower.upgradeCost(); if(STATE.credits<cost||tower.level>=5)return; STATE.credits-=cost; tower.upgrade(); UI.log(`${tower.def.name} upgraded on ${tower.def.path} path.`); UI.render(); this.highlightPads(); }
  sellSelected(){ const tower=STATE.selected; if(!tower)return; STATE.credits+=tower.sellValue(); tower.pad.tower=null; this.towers=this.towers.filter(t=>t!==tower); tower.destroy(); STATE.selected=null; UI.log('Tower sold.'); UI.render(); this.highlightPads(); }
  startWave(){ if(STATE.over||STATE.wave>=STATE.maxWaves)return; const def=WAVES[STATE.wave]; STATE.queue.push(...planWave(def)); STATE.wave++; STATE.active=true; STATE.activeWaves++; STATE.timer=Math.min(STATE.timer,0); updateProgress(); if(STATE.wave===6)UI.log('Elite variants now detected.'); if(def.trike&&def.dilo)UI.log('Armoured healing pack detected: split the Dilophosaurs with Cryo.'); if(STATE.wave===10)this.bossWarning(); else UI.log(`Wave ${STATE.wave} launched. Active waves: ${STATE.activeWaves}.`); UI.render(); }
  bossWarning(){ const bg=this.add.rectangle(640,110,680,76,0xffd487,.96).setStrokeStyle(4,0xb95c3e); const tx=this.add.text(640,110,'⚠ REX ALPHA INBOUND ⚠',{fontFamily:'Trebuchet MS, Arial Rounded MT Bold, sans-serif',fontSize:'32px',fontStyle:'bold',color:'#7e3629',stroke:'#fff7df',strokeThickness:2}).setOrigin(.5); this.cameras.main.shake(700,.009); this.tweens.add({targets:[bg,tx],alpha:0,delay:1300,duration:700,onComplete:()=>{bg.destroy();tx.destroy();}}); }
  tacticalAlert(message,color=0xffe58a){ const note=this.add.text(640,156,message,{fontFamily:'Trebuchet MS, Arial Rounded MT Bold, sans-serif',fontSize:'19px',fontStyle:'bold',color:'#69402d',backgroundColor:'#fff0c8ed',padding:{x:14,y:8}}).setOrigin(.5).setDepth(32).setStroke('#fffaf0',2); this.tweens.add({targets:note,alpha:0,y:132,delay:1600,duration:420,onComplete:()=>note.destroy()}); this.pulse(640,180,color,42); }
  announceThreat(enemy){ const key=enemy.type==='rex'?'rex':enemy.elite?'elite':enemy.type; if(this.announcedThreats.has(key))return; this.announcedThreats.add(key); const alerts={raptor:'RAPTORS: RANGERS ON FAST TARGETS',trike:'SHIELDED TRIKES: CANNONS BREAK ARMOUR',dilo:'DILOS: CRYO THEN FOCUS FIRE',rex:'REX ALPHA: HOLD THE EVAC GATE',elite:'ELITE CONTACT: REINFORCE THE LINE'}; if(alerts[key])this.tacticalAlert(alerts[key],enemy.elite?0xffd86d:enemy.def.accent); }
  spawn(delta){ if(STATE.activeWaves<=0)return; STATE.timer-=delta*STATE.speed; if(STATE.timer>0||STATE.queue.length===0)return; const enemy=new Enemy(this,STATE.queue.shift()); this.enemies.push(enemy); this.announceThreat(enemy); if(enemy.elite)this.floatText(enemy.x+75,enemy.y-20,'ELITE',0xffd86d); if(enemy.type==='rex')this.cameras.main.shake(600,.008); STATE.timer=STATE.wave===STATE.maxWaves?430:650; }
  allWavesComplete(){ STATE.active=false; STATE.activeWaves=0; STATE.credits+=45+STATE.wave*8+STATE.elitesDefeated*5; updateProgress(); if(STATE.wave>=STATE.maxWaves){this.endGame(true);return;} UI.log(`Area clear. ${nextUnlockText()} Elite takedowns: ${STATE.elitesDefeated}.`); UI.render(); this.highlightPads(); }
  endGame(win){ STATE.over=true; STATE.active=false; STATE.activeWaves=0; updateProgress(); const stars=win?'★'.repeat(rating()):''; UI.log(win?`${mapName()} guided ${stars}. ${nextUnlockText()}`:'The herd lost the trail. Reinforce your Wayfinder tools and try again.'); this.add.rectangle(640,360,670,210,0xffedc1,.96).setStrokeStyle(4,win?0x73ae66:0xd67857); this.add.rectangle(640,360,642,182,0xfff8e6,.52).setStrokeStyle(1,0xffffff,.72); this.add.text(640,323,win?'TRAIL GUIDED':'TRAIL LOST',{fontFamily:'Trebuchet MS, Arial Rounded MT Bold, sans-serif',fontSize:'42px',fontStyle:'bold',color:win?'#3d7148':'#a74f39',stroke:'#fffaf0',strokeThickness:2}).setOrigin(.5); this.add.text(640,375,win?`${stars}  Herds safely guided`:'Try again: this herd needs more time at the turning points.',{fontFamily:'Trebuchet MS, Arial Rounded MT Bold, sans-serif',fontSize:'20px',fontStyle:'bold',color:'#70442f'}).setOrigin(.5); if(win){ const next=nextMap(); const outro=STORY_SEQUENCES[STATE.mapId]?.outro||{title:next?`Next: ${next.name}`:'To Be Continued',body:STORY_BEATS[STORY_BEATS.length-1]}; this.time.delayedCall(900,()=>this.playSequence([outro],next?()=>{STATE.mapId=next.id; PROGRESS.currentMap=next.id; saveProgress(); window.location.reload();}:undefined)); } UI.render(); this.refreshInMapHud(); }
  effectDensity(){const speedScale=STATE.speed>=3?.45:STATE.speed>=2?.65:1; const crowdScale=this.enemies.length>44?.42:this.enemies.length>30?.62:1; return Math.min(speedScale,crowdScale);}
  reserveEffects(requested){const scaled=Math.max(1,Math.ceil(requested*this.effectDensity()));const available=Math.max(0,PERFORMANCE_LIMITS.effects-this.activeEffects);const granted=Math.min(scaled,available);PERF.skippedEffects+=requested-granted;this.activeEffects+=granted;return granted;}
  releaseEffect(item){item?.destroy();this.activeEffects=Math.max(0,this.activeEffects-1);}
  pulse(x,y,color,r){if(!this.reserveEffects(1))return;const c=this.add.circle(x,y,8,color,.22).setStrokeStyle(2,color,.5).setDepth(15);this.tweens.add({targets:c,radius:r,alpha:0,duration:340,onComplete:()=>this.releaseEffect(c)});}
  impactBurst(x,y,color,count=7){const granted=this.reserveEffects(count);for(let i=0;i<granted;i++){const a=(Math.PI*2*i/Math.max(1,granted))+Phaser.Math.FloatBetween(-.2,.2);const p=this.add.circle(x,y,Phaser.Math.Between(2,5),color,.9).setDepth(16);this.tweens.add({targets:p,x:x+Math.cos(a)*Phaser.Math.Between(18,46),y:y+Math.sin(a)*Phaser.Math.Between(18,46),alpha:0,scale:.3,duration:Phaser.Math.Between(170,310),ease:'Quad.easeOut',onComplete:()=>this.releaseEffect(p)});}}
  frostBurst(x,y){const granted=this.reserveEffects(7);if(!granted)return;const ring=this.add.circle(x,y,10,0x9ef5ff,.12).setStrokeStyle(3,0xcffcff,.8).setDepth(15);this.tweens.add({targets:ring,radius:36,alpha:0,duration:360,onComplete:()=>this.releaseEffect(ring)});for(let i=0;i<granted-1;i++){const shard=this.add.rectangle(x,y,3,10,0xcffcff,.85).setRotation(i*Math.PI/3).setDepth(16);this.tweens.add({targets:shard,x:x+Math.cos(i*Math.PI/3)*28,y:y+Math.sin(i*Math.PI/3)*28,alpha:0,duration:300,onComplete:()=>this.releaseEffect(shard)});}}
  floatText(x,y,text,color){
    let label=this.combatLabels.find(item=>!item.visible);
    if(!label&&this.combatLabels.length<PERFORMANCE_LIMITS.labels){label=this.add.text(0,0,'',{fontSize:'13px',fontStyle:'bold'}).setOrigin(.5).setDepth(17).setVisible(false);this.combatLabels.push(label);}
    if(!label){PERF.skippedLabels++;return;}
    this.tweens.killTweensOf(label);
    label.setPosition(x,y).setText(text).setColor('#'+color.toString(16).padStart(6,'0')).setAlpha(.95).setVisible(true).setActive(true);
    this.tweens.add({targets:label,y:y-24,alpha:0,duration:700,onComplete:()=>label.setVisible(false).setActive(false)});
  }
}

UI.init();
window.__JO_DEBUG={STATE,PROGRESS,WAVES,ENEMIES,TOWERS,MAP_CONFIG,STORY_SEQUENCES,UI,enemyIntel,planWave,resetRun(){STATE.credits=STARTING_CREDITS;STATE.lives=20;STATE.wave=0;STATE.active=false;STATE.activeWaves=0;STATE.queue=[];STATE.timer=0;STATE.paused=false;STATE.over=false;STATE.elitesDefeated=0;STATE.breachTypes={};}};
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:1280,height:720,backgroundColor:'#12251d',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:GameScene});

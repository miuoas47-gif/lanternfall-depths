"use strict";
/* Lanternfall Depths — an original roguelike deckbuilder.
   No dependencies, no network. Everything below was written for this game. */

/* ---------- Seeded RNG ---------- */
function hashSeed(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const params=new URLSearchParams(location.search);
let seedStr=params.get("seed")||"";
let rng=mulberry32(hashSeed(seedStr||"lanternfall"));
const R={next:()=>rng(),int:(a,b)=>a+Math.floor(rng()*(b-a+1)),chance:p=>rng()<p,
  pick:arr=>arr[Math.floor(rng()*arr.length)],
  shuffle:arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
  sample:(arr,n)=>R.shuffle(arr).slice(0,n)};

/* ---------- Card pool ---------- */
/* fx fields: dmg, hits, block, draw, energy, vuln, weak, poison, str, heal, gold,
   exhaustSelf, all (hits all enemies), special (named effect), selfDmg, retainBlock */
const CARDS={
  strike:{name:"Lantern Strike",cost:1,type:"Attack",rarity:"starter",glyph:"🕯️",hue:32,fx:{dmg:6},up:{dmg:9}},
  defend:{name:"Tideguard",cost:1,type:"Skill",rarity:"starter",glyph:"🌊",hue:195,fx:{block:5},up:{block:8}},
  spark:{name:"Moth Spark",cost:0,type:"Attack",rarity:"starter",glyph:"🦋",hue:45,fx:{dmg:3,draw:1},up:{dmg:5,draw:1}},
  /* commons */
  ember:{name:"Ember Jab",cost:1,type:"Attack",rarity:"common",glyph:"🔥",hue:18,fx:{dmg:7},up:{dmg:10}},
  twin:{name:"Twin Wicks",cost:1,type:"Attack",rarity:"common",glyph:"✌️",hue:38,fx:{dmg:4,hits:2},up:{dmg:6,hits:2}},
  shell:{name:"Barnacle Shell",cost:1,type:"Skill",rarity:"common",glyph:"🐚",hue:170,fx:{block:8},up:{block:11}},
  oil:{name:"Lamp Oil",cost:1,type:"Skill",rarity:"common",glyph:"🪔",hue:42,fx:{vuln:2},up:{vuln:3}},
  fog:{name:"Harbor Fog",cost:1,type:"Skill",rarity:"common",glyph:"🌫️",hue:210,fx:{weak:2,block:4},up:{weak:3,block:6}},
  brine:{name:"Brine Dart",cost:1,type:"Attack",rarity:"common",glyph:"💧",hue:200,fx:{dmg:5,poison:3},up:{dmg:7,poison:4}},
  sweep:{name:"Net Sweep",cost:1,type:"Attack",rarity:"common",glyph:"🕸️",hue:150,fx:{dmg:5,all:true},up:{dmg:8,all:true}},
  focus:{name:"Trim the Wick",cost:1,type:"Skill",rarity:"common",glyph:"✂️",hue:50,fx:{draw:2},up:{draw:3}},
  surge:{name:"Undertow",cost:1,type:"Attack",rarity:"common",glyph:"🌀",hue:190,fx:{dmg:8,selfDmg:2},up:{dmg:12,selfDmg:2}},
  brace:{name:"Iron Keel",cost:2,type:"Skill",rarity:"common",glyph:"⚓",hue:220,fx:{block:13},up:{block:17}},
  /* uncommons */
  flare:{name:"Signal Flare",cost:2,type:"Attack",rarity:"uncommon",glyph:"🎆",hue:25,fx:{dmg:9,all:true,vuln:1},up:{dmg:12,all:true,vuln:2}},
  venom:{name:"Jellyfish Sting",cost:1,type:"Attack",rarity:"uncommon",glyph:"🪼",hue:280,fx:{dmg:4,poison:6},up:{dmg:6,poison:8}},
  rhythm:{name:"Tide Rhythm",cost:1,type:"Power",rarity:"uncommon",glyph:"🌙",hue:240,fx:{special:"tideRhythm"},up:{special:"tideRhythmPlus"}},
  bellows:{name:"Bellows Breath",cost:1,type:"Skill",rarity:"uncommon",glyph:"💨",hue:30,fx:{str:2,exhaustSelf:true},up:{str:3,exhaustSelf:true}},
  mirror:{name:"Mirror Shard",cost:1,type:"Skill",rarity:"uncommon",glyph:"🪞",hue:260,fx:{special:"mirror"},up:{special:"mirrorPlus"}},
  harvest:{name:"Moth Harvest",cost:1,type:"Attack",rarity:"uncommon",glyph:"🌾",hue:70,fx:{dmg:6,gold:6},up:{dmg:9,gold:9}},
  gale:{name:"Gale Lash",cost:2,type:"Attack",rarity:"uncommon",glyph:"🌪️",hue:180,fx:{dmg:5,hits:3},up:{dmg:7,hits:3}},
  sanctuary:{name:"Lantern Sanctuary",cost:2,type:"Skill",rarity:"uncommon",glyph:"🏮",hue:40,fx:{block:10,heal:4},up:{block:14,heal:6}},
  shackle:{name:"Anchor Shackle",cost:1,type:"Skill",rarity:"uncommon",glyph:"⛓️",hue:230,fx:{weak:2,vuln:1},up:{weak:3,vuln:2}},
  secondwind:{name:"Second Wind",cost:0,type:"Skill",rarity:"uncommon",glyph:"🍃",hue:130,fx:{energy:1,exhaustSelf:true},up:{energy:2,exhaustSelf:true}},
  bulwark:{name:"Breakwater",cost:2,type:"Power",rarity:"uncommon",glyph:"🧱",hue:205,fx:{special:"breakwater"},up:{special:"breakwaterPlus"}},
  /* rares */
  supernova:{name:"Drowned Sun",cost:3,type:"Attack",rarity:"rare",glyph:"☀️",hue:45,fx:{dmg:16,all:true},up:{dmg:22,all:true}},
  phoenix:{name:"Phoenix Moth",cost:2,type:"Attack",rarity:"rare",glyph:"🦚",hue:12,fx:{dmg:14,heal:5},up:{dmg:19,heal:8}},
  tempest:{name:"Tempest Crown",cost:2,type:"Power",rarity:"rare",glyph:"👑",hue:265,fx:{special:"tempest"},up:{special:"tempestPlus"}},
  abyss:{name:"Gaze of the Abyss",cost:2,type:"Skill",rarity:"rare",glyph:"👁️",hue:290,fx:{poison:10,weak:2},up:{poison:14,weak:3}},
  colossus:{name:"Colossus Slam",cost:3,type:"Attack",rarity:"rare",glyph:"🗿",hue:90,fx:{dmg:24},up:{dmg:32}},
  eternity:{name:"Eternal Flame",cost:1,type:"Power",rarity:"rare",glyph:"♾️",hue:35,fx:{special:"eternal"},up:{special:"eternalPlus"}},
  maelstrom:{name:"Maelstrom",cost:2,type:"Attack",rarity:"rare",glyph:"🌊",hue:200,fx:{dmg:6,hits:2,all:true},up:{dmg:8,hits:2,all:true}},
  /* curses / status */
  soggy:{name:"Soggy Page",cost:1,type:"Status",rarity:"curse",glyph:"📄",hue:210,fx:{exhaustSelf:true},up:{exhaustSelf:true}},
};
const DRAFTABLE=Object.keys(CARDS).filter(id=>["common","uncommon","rare"].includes(CARDS[id].rarity));
function cardFx(inst){const c=CARDS[inst.id];return inst.up?Object.assign({},c.fx,c.up):c.fx}
function cardCost(inst){const c=CARDS[inst.id];return inst.up&&c.upCost!==undefined?c.upCost:c.cost}
function cardText(inst){
  const c=CARDS[inst.id],f=cardFx(inst),p=[];
  if(f.dmg)p.push(`Deal <b>${f.dmg}</b> damage${f.hits>1?` <b>${f.hits}</b> times`:""}${f.all?" to <b>ALL</b> enemies":""}.`);
  if(f.block)p.push(`Gain <b>${f.block}</b> Block.`);
  if(f.vuln)p.push(`Apply <b>${f.vuln}</b> Vulnerable${f.all?" to ALL":""}.`);
  if(f.weak)p.push(`Apply <b>${f.weak}</b> Weak.`);
  if(f.poison)p.push(`Apply <b>${f.poison}</b> Poison.`);
  if(f.str)p.push(`Gain <b>${f.str}</b> Strength.`);
  if(f.draw)p.push(`Draw <b>${f.draw}</b> card${f.draw>1?"s":""}.`);
  if(f.energy)p.push(`Gain <b>${f.energy}</b> Energy.`);
  if(f.heal)p.push(`Heal <b>${f.heal}</b> HP.`);
  if(f.gold)p.push(`Gain <b>${f.gold}</b> gold.`);
  if(f.selfDmg)p.push(`Lose <b>${f.selfDmg}</b> HP.`);
  const sp={tideRhythm:"At the start of your turn, draw <b>1</b> extra card.",
    tideRhythmPlus:"At the start of your turn, draw <b>1</b> extra card and gain <b>3</b> Block.",
    mirror:"Gain Block equal to the damage the targeted enemy intends to deal.",
    mirrorPlus:"Gain Block equal to the targeted enemy's intent <b>+6</b>.",
    breakwater:"At the start of your turn, gain <b>4</b> Block.",
    breakwaterPlus:"At the start of your turn, gain <b>6</b> Block.",
    tempest:"Gain <b>1</b> extra Energy each turn.",
    tempestPlus:"Gain <b>1</b> extra Energy each turn and draw <b>1</b> extra card.",
    eternal:"Your Block no longer expires at the start of your turn.",
    eternalPlus:"Your Block no longer expires, and you gain <b>3</b> Block each turn."};
  if(f.special)p.push(sp[f.special]||"");
  if(inst.id==="soggy")p.push("A useless, dripping page. Exhausts when played.");
  if(f.exhaustSelf)p.push("<i>Exhaust.</i>");
  return p.join(" ")||"—";
}
function needsTarget(inst){const f=cardFx(inst);return !f.all&&(f.dmg||f.vuln||f.weak||f.poison||f.special==="mirror"||f.special==="mirrorPlus")}

/* ---------- Relics & potions ---------- */
const RELICS={
  emberheart:{name:"Ember Heart",glyph:"❤️‍🔥",text:"Heal 6 HP after every fight."},
  brasskey:{name:"Brass Key",glyph:"🗝️",text:"Shops are 25% cheaper."},
  mothcrown:{name:"Moth Crown",glyph:"🦋",text:"Start each combat with 1 Strength."},
  tidepearl:{name:"Tide Pearl",glyph:"🦪",text:"Start each combat with 8 Block."},
  luckycoin:{name:"Lucky Doubloon",glyph:"🪙",text:"Gain 35% more gold."},
  glassvial:{name:"Glass Vial",glyph:"🧪",text:"Potions are twice as strong."},
  ironlung:{name:"Iron Lung",glyph:"🫁",text:"+12 Max HP. (Applied when gained.)"},
  stormrod:{name:"Storm Rod",glyph:"⚡",text:"At the start of combat, deal 6 damage to ALL enemies."},
  quietbell:{name:"Quiet Bell",glyph:"🔔",text:"Rest sites also upgrade a random card."},
  gambler:{name:"Gambler's Die",glyph:"🎲",text:"Draw 1 extra card on turn 1 of each combat."},
  bloodlantern:{name:"Blood Lantern",glyph:"🩸",text:"Whenever you lose HP, gain 1 Energy next turn."},
  cartographer:{name:"Cartographer's Lens",glyph:"🔭",text:"Card rewards offer 4 choices instead of 3."},
};
const POTIONS={
  heal:{name:"Mending Draught",glyph:"🧴",text:"Heal 14 HP.",price:45},
  fire:{name:"Bottled Ember",glyph:"🔥",text:"Deal 14 damage to a random enemy.",price:40},
  block:{name:"Stone Skin Tonic",glyph:"🪨",text:"Gain 14 Block.",price:40},
  energy:{name:"Spark Serum",glyph:"⚡",text:"Gain 2 Energy.",price:45},
  strength:{name:"Giant's Grog",glyph:"🍺",text:"Gain 2 Strength this combat.",price:50},
  poison:{name:"Eel Venom",glyph:"☠️",text:"Apply 8 Poison to ALL enemies.",price:50},
};

/* ---------- Enemies ---------- */
const ENEMIES={
  crab:{name:"Lantern Crab",glyph:"🦀",hue:16,hp:[26,32],moves:[["attack",7],["attack",9],["defend",8],["attack",6,2]]},
  eel:{name:"Static Eel",glyph:"🐍",hue:190,hp:[22,28],moves:[["attack",6],["debuff","weak"],["attack",10]]},
  jelly:{name:"Drift Jelly",glyph:"🪼",hue:285,hp:[20,26],moves:[["attack",5,2],["debuff","vuln"],["attack",8]]},
  gull:{name:"Razor Gull",glyph:"🕊️",hue:210,hp:[24,30],moves:[["attack",8],["attack",5,2],["buff",2]]},
  barnacle:{name:"Barnacle Brute",glyph:"🐌",hue:120,hp:[38,46],moves:[["attack",11],["defend",12],["attack",8]]},
  moth:{name:"Grave Moth",glyph:"🦋",hue:265,hp:[28,34],moves:[["attack",9],["debuff","frail"],["attack",6,2]]},
  keeper:{name:"Drowned Keeper",glyph:"🧟",hue:160,hp:[44,52],moves:[["attack",12],["buff",2],["attack",7,2],["defend",10]]},
  /* elites */
  kraken:{name:"Kraken Herald",glyph:"🦑",hue:330,hp:[68,76],elite:true,moves:[["attack",9,2],["debuff","weak"],["attack",16],["buff",2]]},
  warden:{name:"Tide Warden",glyph:"🗿",hue:200,hp:[80,88],elite:true,moves:[["attack",15],["defend",16],["attack",8,2],["buff",3]]},
  widow:{name:"Lantern Widow",glyph:"🕷️",hue:300,hp:[62,70],elite:true,moves:[["attack",11],["debuff","vuln"],["attack",7,3]]},
  boss:{name:"The Drowned Sun",glyph:"☀️",hue:42,hp:[165,165],boss:true,moves:[["attack",13],["attack",7,2],["buff",2],["debuff","weak"],["attack",16],["defend",16]]},
};
const NORMAL_POOL=["crab","eel","jelly","gull","barnacle","moth","keeper"];
const ELITE_POOL=["kraken","warden","widow"];

/* ---------- Events ---------- */
const EVENTS=[
 {title:"A Shrine of Salt",glyph:"⛩️",body:"A shrine crusted with salt hums faintly. A bowl waits for an offering — or for a thief.",
  choices:[
   {label:"Offer 30 gold — heal 18 HP",can:s=>s.gold>=30,apply:s=>{s.gold-=30;healPlayer(18);return "Warmth floods the lantern. You heal 18 HP."}},
   {label:"Pray — gain a random relic, lose 6 HP",apply:s=>{hurtPlayer(6,true);const r=gainRandomRelic();return r?`The shrine takes its tithe and grants the ${RELICS[r].name}.`:"The shrine is silent. You lose 6 HP."}},
   {label:"Walk away",apply:()=>"You leave the shrine to the tide."}]},
 {title:"The Sunken Casino",glyph:"🎰",body:"A one-armed bandit of brass and barnacles glitters in the gloom. Its lever still moves.",
  choices:[
   {label:"Pull for 25 gold",can:s=>s.gold>=25,apply:s=>{s.gold-=25;const roll=R.next();
     if(roll<.3){s.gold+=90;return "Three suns! You win 90 gold."}
     if(roll<.6){s.gold+=35;return "Two moths. You win 35 gold."}
     if(roll<.85)return "Nothing. The machine chuckles in bubbles.";
     s.deck.push({id:"soggy",up:false});return "It spits out a Soggy Page, which sticks to your deck."}},
   {label:"Smash it open — gain 40 gold, lose 5 HP",apply:s=>{s.gold+=40;hurtPlayer(5,true);return "Glass bites your knuckles, but 40 gold spills out."}},
   {label:"Leave it be",apply:()=>"Some jackpots are traps. You move on."}]},
 {title:"A Wounded Moth",glyph:"🦋",body:"A moth the size of a cat drags a torn wing. Its eyes reflect your lantern like twin moons.",
  choices:[
   {label:"Bandage it — lose 4 HP, gain a rare card",apply:s=>{hurtPlayer(4,true);const c=randomCard("rare");s.deck.push({id:c,up:false});
     return `It presses a glowing scale into your palm: ${CARDS[c].name} joins your deck.`}},
   {label:"Feed it lamp oil — upgrade 2 random cards",apply:s=>{const n=upgradeRandom(2);return n?`It flutters around your deck, gilding ${n} card${n>1?"s":""}.`:"Your deck is already gleaming."}},
   {label:"Shoo it away",apply:()=>"It vanishes into the dark, offended."}]},
 {title:"The Drowned Library",glyph:"📚",body:"Shelves of swollen books. One volume is dry, warm, and whispering your name.",
  choices:[
   {label:"Read it — remove a card from your deck",apply:s=>{s.pendingRemove=true;return "A page detaches itself… choose a card to forget."}},
   {label:"Copy a spell — gain a random uncommon card",apply:s=>{const c=randomCard("uncommon");s.deck.push({id:c,up:false});
     return `${CARDS[c].name} is copied into your deck.`}},
   {label:"Burn it for warmth — heal 12 HP",apply:s=>{healPlayer(12);return "The whispering stops. You heal 12 HP."}}]},
 {title:"A Merchant of Teeth",glyph:"🦷",body:"\"Teeth for treasures, treasures for teeth,\" grins something in a hooded coat.",
  choices:[
   {label:"Trade 8 HP for a potion and 50 gold",apply:s=>{hurtPlayer(8,true);s.gold+=50;const p=gainRandomPotion();
     return p?`A fair trade. You gain 50 gold and a ${POTIONS[p].name}.`:"Your belt is full; you gain 50 gold."}},
   {label:"Sell a memory — gain 70 gold, add a Soggy Page",apply:s=>{s.gold+=70;s.deck.push({id:"soggy",up:false});
     return "You can't recall what you sold. 70 gold, and something damp in your deck."}},
   {label:"Decline politely",apply:()=>"\"Another tide, then,\" it sighs."}]},
];

/* ---------- Audio (WebAudio, no assets) ---------- */
let audioCtx=null,muted=localStorage.getItem("lanternfall-muted")==="1";
function beep(freq,dur=0.12,type="sine",vol=0.08,slide=0){
  if(muted)return;
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==="suspended")audioCtx.resume();
    const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
    o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide),t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+dur+0.02);
  }catch(e){/* audio is decorative */}
}
const sfx={
  play:()=>beep(520,.1,"triangle",.06,240), hit:()=>beep(150,.16,"sawtooth",.07,-70),
  block:()=>beep(300,.12,"square",.045,80), hurt:()=>beep(210,.2,"sawtooth",.08,-110),
  gold:()=>{beep(950,.09,"sine",.06);setTimeout(()=>beep(1320,.13,"sine",.06),70)},
  win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.22,"triangle",.07),i*115)),
  lose:()=>[392,330,262,196].forEach((f,i)=>setTimeout(()=>beep(f,.3,"triangle",.07),i*170)),
  click:()=>beep(660,.06,"sine",.04), potion:()=>beep(440,.16,"sine",.06,330),
};

/* ---------- Game state ---------- */
const ROWS=12; // rows 0..10 climb, row 11 boss
let S=null;   // run state
let C=null;   // combat state
const app=document.getElementById("app");
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function newRun(seed){
  seedStr=seed||seedStr||("run-"+Math.floor(Math.random()*1e9).toString(36));
  rng=mulberry32(hashSeed(seedStr));
  S={seed:seedStr,hp:82,maxHp:82,gold:99,
    deck:[...Array(5)].map(()=>({id:"strike",up:false}))
      .concat([...Array(4)].map(()=>({id:"defend",up:false})),[{id:"spark",up:false}]),
    relics:[],potions:["heal"],map:genMap(),pos:{row:-1,col:0},visited:[],
    screen:"map",stats:{fights:0,elites:0,cardsPlayed:0,goldEarned:0,damageDealt:0,turns:0},
    pendingRemove:false,shop:null,reward:null,event:null,removeCost:75};
  C=null;saveRun();render();
}
function genMap(){
  const rows=[];
  for(let r=0;r<ROWS;r++){
    if(r===ROWS-1){rows.push([{type:"boss",col:0}]);continue}
    const n=r===0?3:R.int(2,4),nodes=[];
    for(let c=0;c<n;c++){
      let type="fight";
      const roll=R.next();
      if(r===0)type="fight";
      else if(r===ROWS-2)type="rest";
      else if(roll<.46)type="fight";
      else if(roll<.58)type=r>=3?"elite":"fight";
      else if(roll<.70)type="event";
      else if(roll<.82)type="rest";
      else if(roll<.92)type="shop";
      else type="treasure";
      nodes.push({type,col:c});
    }
    // guarantee variety: at least one non-fight after row 1
    if(r>1&&nodes.every(n=>n.type==="fight"))nodes[R.int(0,nodes.length-1)].type=R.pick(["event","rest","shop"]);
    rows.push(nodes);
  }
  return rows;
}
function saveRun(){try{if(S&&S.screen!=="dead"&&S.screen!=="victory")localStorage.setItem("lanternfall-save",JSON.stringify(S));
  else localStorage.removeItem("lanternfall-save")}catch(e){}}
function loadRun(){try{const raw=localStorage.getItem("lanternfall-save");if(!raw)return false;
  S=JSON.parse(raw);seedStr=S.seed;rng=mulberry32(hashSeed(seedStr+"|resume|"+S.pos.row+"|"+S.deck.length));
  if(S.screen==="combat")S.screen="map";C=null;render();return true}catch(e){return false}}

function healPlayer(n){S.hp=Math.min(S.maxHp,S.hp+n)}
function hurtPlayer(n,ignoreBlock){
  if(C&&!ignoreBlock&&C.block>0){const absorbed=Math.min(C.block,n);C.block-=absorbed;n-=absorbed}
  if(n>0){S.hp-=n;if(C&&S.relics.includes("bloodlantern"))C.bonusEnergyNext=(C.bonusEnergyNext||0)+1}
  return n;
}
function gainGold(n){if(S.relics.includes("luckycoin"))n=Math.round(n*1.35);S.gold+=n;S.stats.goldEarned+=n;return n}
function gainRandomRelic(){
  const pool=Object.keys(RELICS).filter(r=>!S.relics.includes(r));
  if(!pool.length){gainGold(60);return null}
  const r=R.pick(pool);S.relics.push(r);
  if(r==="ironlung"){S.maxHp+=12;healPlayer(12)}
  return r;
}
function gainRandomPotion(){
  if(S.potions.length>=3)return null;
  const p=R.pick(Object.keys(POTIONS));S.potions.push(p);return p;
}
function randomCard(rarity){
  if(rarity)return R.pick(DRAFTABLE.filter(id=>CARDS[id].rarity===rarity));
  const roll=R.next();
  const want=roll<.58?"common":roll<.9?"uncommon":"rare";
  return R.pick(DRAFTABLE.filter(id=>CARDS[id].rarity===want));
}
function upgradeRandom(n){
  const idx=S.deck.map((c,i)=>c.up||CARDS[c.id].rarity==="curse"?-1:i).filter(i=>i>=0);
  const chosen=R.sample(idx,Math.min(n,idx.length));
  chosen.forEach(i=>S.deck[i].up=true);return chosen.length;
}
function toast(msg){const t=$("toast");t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2600)}

/* ---------- Rendering: chrome ---------- */
function renderHud(){
  const inRun=!!S&&S.screen!=="title";
  $("hud").hidden=!inRun;$("btn-deck").hidden=!inRun;$("btn-restart").hidden=!inRun;
  $("seed-label").textContent=(S&&S.seed)?("seed: "+S.seed):"a roguelike deckbuilder";
  $("btn-mute").textContent=muted?"🔇":"🔊";
  if(!inRun)return;
  $("hud-hp").textContent=`❤️ ${Math.max(0,S.hp)} / ${S.maxHp}`;
  $("hud-gold").textContent=`🪙 ${S.gold}`;
  $("hud-floor").textContent=S.pos.row<0?"🌊 The flooded base":`🏮 Floor ${S.pos.row+1} / ${ROWS}`;
  $("hud-relics").innerHTML=S.relics.map(r=>`<span class="relic" title="${esc(RELICS[r].name)} — ${esc(RELICS[r].text)}">${RELICS[r].glyph}</span>`).join("");
  $("hud-potions").innerHTML=S.potions.map((p,i)=>
    `<button class="potion" data-potion="${i}" title="${esc(POTIONS[p].name)} — ${esc(POTIONS[p].text)}${C?" (click to use)":""}">${POTIONS[p].glyph}</button>`).join("");
  document.querySelectorAll("[data-potion]").forEach(b=>b.onclick=()=>usePotion(+b.dataset.potion));
}
function render(){
  renderHud();saveRun();
  if(!S||S.screen==="title")return renderTitle();
  ({map:renderMap,combat:renderCombat,reward:renderReward,shop:renderShop,rest:renderRest,
    event:renderEvent,treasure:renderTreasure,remove:renderRemove,upgrade:renderUpgrade,
    dead:renderEnd,victory:renderEnd}[S.screen]||renderMap)();
}
function cardHTML(inst,opts={}){
  const c=CARDS[inst.id];
  return `<button class="card r-${c.rarity}${inst.up?" upgraded":""}${opts.selected?" selected":""}${opts.disabled?"":" playable"}"
    ${opts.attrs||""} ${opts.disabled?"disabled":""} title="${esc(c.name)}">
    <span class="cost">${cardCost(inst)}</span>${opts.key?`<span class="key">${opts.key}</span>`:""}
    <span class="cname">${esc(c.name)}${inst.up?" +":""}</span>
    <span class="ctype">${c.type} · ${c.rarity}</span>
    <span class="art" style="background:radial-gradient(circle at 50% 35%,hsl(${c.hue} 85% 62% / .85),hsl(${c.hue} 70% 26%) 78%)">${c.glyph}</span>
    <span class="text">${cardText(inst)}</span>
    <span class="rarity">${inst.up?"upgraded":""}</span></button>`;
}

/* ---------- Title ---------- */
function renderTitle(){
  const hasSave=!!localStorage.getItem("lanternfall-save");
  app.innerHTML=`
  <section class="panel hero">
    <div>
      <p class="muted" style="letter-spacing:2px;text-transform:uppercase;font-size:12px">A roguelike deckbuilder in your browser</p>
      <h1>Relight the<br>Drowned Sun.</h1>
      <p class="lede">You are the last lantern-keeper of a flooded spire. Draft a deck of moths, tides and
      ember-light, choose your path up a branching tower of fights, elites, shrines and shops — and face
      <b>The Drowned Sun</b> at the top. Every run is seeded: share the seed, share the tower.</p>
      <div class="row" style="margin:20px 0 12px">
        <button class="btn" id="btn-start">🏮 Begin the climb</button>
        ${hasSave?`<button class="btn secondary" id="btn-continue">Continue saved run</button>`:""}
        <input type="text" id="seed-input" placeholder="Seed (optional)" value="${esc(seedStr)}" size="18" aria-label="Seed">
      </div>
      <p class="small muted">12 floors · 28 draftable cards with upgrades · 12 relics · 6 potions · telegraphed enemy intents.
      No downloads, no account — keyboard and mouse both work.</p>
    </div>
    <div class="hero-art" aria-hidden="true"><div class="sun"></div><div class="spire"></div>
      ${[18,30,44,58,70].map((t,i)=>`<span class="win" style="top:${t}%;left:${47+(i%3-1)*6}%"></span>`).join("")}
      <div class="tide"></div></div>
  </section>
  <div class="feature-grid">
    <div class="feature"><b>🗺️ Branching map</b><p class="muted small">Pick your route: safe rests and shops, or elites guarding relics. The boss waits on floor 12 either way.</p></div>
    <div class="feature"><b>🃏 Build the deck</b><p class="muted small">Win fights to draft from commons, uncommons and rares. Upgrade at rest sites, thin the deck at shops.</p></div>
    <div class="feature"><b>👁️ Read the intent</b><p class="muted small">Every enemy telegraphs its next move. Block the big hit, race the buff, poison the brute.</p></div>
    <div class="feature"><b>🌱 Seeded runs</b><p class="muted small">Add <code>?seed=yourword</code> to the URL. Same seed, same tower, same offers — perfect for rematches.</p></div>
  </div>`;
  $("btn-start").onclick=()=>{sfx.click();newRun($("seed-input").value.trim()||undefined)};
  const cont=$("btn-continue");if(cont)cont.onclick=()=>{if(!loadRun())toast("No saved run found")};
  $("seed-input").addEventListener("keydown",e=>{if(e.key==="Enter")$("btn-start").click()});
}

/* ---------- Map ---------- */
const NODE_INFO={fight:["⚔️","Fight"],elite:["💀","Elite"],rest:["🔥","Rest"],shop:["🛒","Shop"],
  event:["❓","Event"],treasure:["🎁","Treasure"],boss:["☀️","BOSS"]};
function renderMap(){
  const nextRow=S.pos.row+1;
  const rowsHtml=S.map.map((nodes,r)=>{
    const cells=nodes.map(n=>{
      const visited=S.visited.some(v=>v.row===r&&v.col===n.col);
      const isCurrent=S.pos.row===r&&S.pos.col===n.col;
      const avail=r===nextRow;
      const cls=["node",n.type==="boss"?"boss":"",visited?"done":"",isCurrent?"current":"",avail?"avail":"locked"].join(" ");
      return `<button class="${cls}" ${avail?`data-node="${r}:${n.col}"`:"disabled"}
        title="${NODE_INFO[n.type][1]} — floor ${r+1}">${NODE_INFO[n.type][0]}<small>${NODE_INFO[n.type][1]}</small></button>`;
    }).join("");
    return `<div class="map-row">${cells}</div>`;
  }).reverse().join("");
  app.innerHTML=`<section class="panel">
    <h2 class="center">🗺️ The Flooded Spire</h2>
    <p class="center muted">${S.pos.row<0?"Choose your first landing. Every path leads to the Drowned Sun on floor 12.":
      `You are on floor ${S.pos.row+1}. Choose the next step up.`}</p>
    <div class="map-wrap">${rowsHtml}</div>
    <div class="legend">${Object.values(NODE_INFO).map(([g,l])=>`<span>${g} ${l}</span>`).join("")}</div>
    <p class="center small muted" style="margin-top:14px">Deck: ${S.deck.length} cards · Relics: ${S.relics.length} · Potions: ${S.potions.length}/3</p>
  </section>`;
  document.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>{
    const [r,c]=b.dataset.node.split(":").map(Number);enterNode(r,c)});
}
function enterNode(row,col){
  const node=S.map[row][col];
  S.pos={row,col};S.visited.push({row,col});sfx.click();
  if(node.type==="fight"||node.type==="elite"||node.type==="boss")startCombat(node.type);
  else if(node.type==="shop"){S.shop=genShop();S.screen="shop";render()}
  else if(node.type==="rest"){S.screen="rest";render()}
  else if(node.type==="event"){S.event={idx:R.int(0,EVENTS.length-1),result:null};S.screen="event";render()}
  else if(node.type==="treasure"){S.screen="treasure";render()}
  else render();
}

/* ---------- Combat ---------- */
function makeEnemy(id,row){
  const d=ENEMIES[id],scale=1+row*0.03;
  const hp=Math.round(R.int(d.hp[0],d.hp[1])*(d.boss?1:scale));
  return {id,name:d.name,glyph:d.glyph,hue:d.hue,hp,maxHp:hp,block:0,str:0,
    vuln:0,weak:0,poison:0,intent:null,elite:!!d.elite,boss:!!d.boss,moveIdx:R.int(0,d.moves.length-1)};
}
function startCombat(kind){
  const row=S.pos.row;let ids=[];
  if(kind==="boss")ids=["boss"];
  else if(kind==="elite")ids=[R.pick(ELITE_POOL)];
  else{
    const count=row<2?1:(R.chance(.38)?2:1)+(row>=8&&R.chance(.22)?1:0);
    const pool=NORMAL_POOL.filter(id=>row>=2||!["keeper","barnacle"].includes(id));
    for(let i=0;i<count;i++)ids.push(R.pick(pool));
  }
  C={kind,enemies:ids.map(id=>makeEnemy(id,row)),
    draw:R.shuffle(S.deck.map(c=>({id:c.id,up:c.up}))),hand:[],discard:[],exhaust:[],
    energy:3,maxEnergy:3,block:0,str:S.relics.includes("mothcrown")?1:0,
    vuln:0,weak:0,frail:0,powers:{},turn:0,selectedCard:-1,log:[],over:false,bonusEnergyNext:0,floaters:{}};
  if(S.relics.includes("tidepearl"))C.block+=8;
  S.screen="combat";
  log(`⚔️ ${kind==="boss"?"The Drowned Sun rises from the flood!":kind==="elite"?"An elite blocks the stair!":"Enemies emerge from the tide!"}`);
  if(S.relics.includes("stormrod")){C.enemies.forEach(e=>damageEnemy(e,6,true));log("⚡ Storm Rod crackles: 6 damage to ALL enemies.")}
  C.enemies.forEach(chooseIntent);
  startTurn(true);
  render();
}
function log(msg){if(C){C.log.push(msg);if(C.log.length>40)C.log.shift()}}
function chooseIntent(e){
  const moves=ENEMIES[e.id].moves;
  e.intent=moves[e.moveIdx%moves.length];e.moveIdx++;
  // Boss enrages below half health: favors heavy attacks
  if(e.boss&&e.hp<e.maxHp/2){
    if(!e.enraged){e.enraged=true;log("☀️ The Drowned Sun cracks open — it is ENRAGED and strikes twice as often!")}
    if(R.chance(.5))e.intent=["attack",11,2];
  }
}
function intentText(e){
  const [kind,a,b]=e.intent;
  if(kind==="attack"){const per=Math.max(0,Math.floor((a+e.str)*(e.weak>0?.75:1)));
    return `⚔️ ${per}${b>1?" × "+b:""}`}
  if(kind==="defend")return `🛡️ Block ${a}`;
  if(kind==="buff")return `💪 +${a} Strength`;
  if(kind==="debuff")return a==="weak"?"🌀 Weak":a==="vuln"?"🎯 Vulnerable":"🥀 Frail";
  return "?";
}
function intentClass(e){const k=e.intent[0];return k==="buff"||k==="debuff"?"buff":k==="defend"?"defend":""}
function startTurn(first){
  C.turn++;S.stats.turns++;
  if(!first||C.turn>1){
    if(!C.powers.eternal)C.block=0;
    if(C.powers.eternalPlus)C.block+=3;
  }
  C.energy=C.maxEnergy+(C.powers.tempest?1:0)+(C.bonusEnergyNext||0);C.bonusEnergyNext=0;
  if(C.powers.breakwater)C.block+=C.powers.breakwaterPlus?6:4;
  if(C.powers.tideRhythmPlus)C.block+=3;
  let drawN=5+(C.powers.tideRhythm||C.powers.tideRhythmPlus?1:0)+(C.powers.tempestPlus?1:0);
  if(first&&S.relics.includes("gambler"))drawN+=1;
  drawCards(drawN);
  log(`— Turn ${C.turn}: you draw ${drawN}. Energy ${C.energy}. —`);
}
function drawCards(n){
  for(let i=0;i<n;i++){
    if(!C.draw.length){if(!C.discard.length)break;C.draw=R.shuffle(C.discard);C.discard=[];log("♻️ Discard pile shuffled into draw pile.")}
    if(C.hand.length>=10){C.discard.push(C.draw.pop());log("✋ Hand full — a card is discarded.")}
    else C.hand.push(C.draw.pop());
  }
}
function damageEnemy(e,amount,ignoreVuln){
  if(e.hp<=0)return 0;
  let dmg=amount;
  if(!ignoreVuln&&e.vuln>0)dmg=Math.floor(dmg*1.5);
  if(e.block>0){const absorbed=Math.min(e.block,dmg);e.block-=absorbed;dmg-=absorbed}
  e.hp-=dmg;S.stats.damageDealt+=dmg;
  C.floaters[e.name+"|"+C.enemies.indexOf(e)]=(dmg>0?"-"+dmg:"Blocked");
  return dmg;
}
function playCard(handIdx,targetIdx){
  if(!C||C.over)return;
  const inst=C.hand[handIdx];if(!inst)return;
  const cost=cardCost(inst);
  if(cost>C.energy){toast("Not enough Energy");return}
  const alive=C.enemies.map((e,i)=>e.hp>0?i:-1).filter(i=>i>=0);
  if(needsTarget(inst)){
    if(targetIdx===undefined||targetIdx===null){
      if(alive.length===1)targetIdx=alive[0];
      else{C.selectedCard=handIdx;render();return}
    }
  }
  C.energy-=cost;C.hand.splice(handIdx,1);C.selectedCard=-1;S.stats.cardsPlayed++;
  const f=cardFx(inst),target=C.enemies[targetIdx];
  sfx.play();
  log(`🃏 You play ${CARDS[inst.id].name}${inst.up?" +":""}.`);
  if(f.selfDmg){hurtPlayer(f.selfDmg,true);log(`🩸 You lose ${f.selfDmg} HP.`)}
  if(f.str){C.str+=f.str;log(`💪 +${f.str} Strength.`)}
  if(f.block){let b=f.block;if(C.frail>0)b=Math.floor(b*.75);C.block+=b;sfx.block();log(`🛡️ +${b} Block.`)}
  if(f.special==="mirror"||f.special==="mirrorPlus"){
    const inc=target&&target.intent[0]==="attack"?target.intent[1]*(target.intent[2]||1)+target.str:0;
    const b=inc+(f.special==="mirrorPlus"?6:0);C.block+=b;sfx.block();log(`🪞 Mirror Shard grants ${b} Block.`);
  }
  if(f.special&&!f.special.startsWith("mirror")){C.powers[f.special]=true;log(`✨ ${CARDS[inst.id].name} takes hold.`)}
  if(f.dmg){
    const hits=f.hits||1,targets=f.all?C.enemies.filter(e=>e.hp>0):[target];
    for(const t of targets)for(let h=0;h<hits;h++){
      if(t.hp<=0)break;
      const raw=Math.max(0,f.dmg+C.str);
      const dealt=damageEnemy(t,C.weak>0?Math.floor(raw*.75):raw);
      log(`💥 ${t.name} takes ${dealt} damage${t.hp<=0?" and falls!":` (${Math.max(0,t.hp)}/${t.maxHp} HP)`}.`);
    }
    sfx.hit();
  }
  const applyTo=f.all?C.enemies.filter(e=>e.hp>0):(target?[target]:[]);
  if(f.vuln)applyTo.forEach(e=>{e.vuln+=f.vuln;log(`🎯 ${e.name} is Vulnerable (${e.vuln}).`)});
  if(f.weak&&target){target.weak+=f.weak;log(`🌀 ${target.name} is Weak (${target.weak}).`)}
  if(f.poison&&target){target.poison+=f.poison;log(`☠️ ${target.name} is Poisoned (${target.poison}).`)}
  if(f.draw)drawCards(f.draw);
  if(f.energy){C.energy+=f.energy;log(`⚡ +${f.energy} Energy.`)}
  if(f.heal){healPlayer(f.heal);log(`💚 Heal ${f.heal} HP.`)}
  if(f.gold){const g=gainGold(f.gold);sfx.gold();log(`🪙 +${g} gold.`)}
  if(CARDS[inst.id].type==="Power"||f.exhaustSelf)C.exhaust.push(inst);else C.discard.push(inst);
  afterAction();
}
function afterAction(){
  if(S.hp<=0)return defeat();
  if(C.enemies.every(e=>e.hp<=0))return victory();
  render();
}
function endTurn(){
  if(!C||C.over)return;
  C.selectedCard=-1;
  C.discard.push(...C.hand);C.hand=[];
  // Enemy phase
  for(const e of C.enemies){
    if(e.hp<=0)continue;
    if(e.poison>0){e.hp-=e.poison;S.stats.damageDealt+=e.poison;
      log(`☠️ Poison deals ${e.poison} to ${e.name}${e.hp<=0?" — it falls!":"."}`);e.poison--}
    if(e.hp<=0)continue;
    e.block=0;
    const [kind,a,b]=e.intent;
    if(kind==="attack"){
      const hits=b||1;let total=0;
      for(let h=0;h<hits;h++){
        let dmg=Math.max(0,Math.floor((a+e.str)*(e.weak>0?.75:1)));
        if(C.vuln>0)dmg=Math.floor(dmg*1.5);
        total+=hurtPlayer(dmg);
        if(S.hp<=0)break;
      }
      log(`⚔️ ${e.name} attacks${hits>1?` ${hits} times`:""} — you take ${total} damage.`);
      if(total>0)sfx.hurt();else sfx.block();
    }else if(kind==="defend"){e.block+=a;log(`🛡️ ${e.name} gains ${a} Block.`)}
    else if(kind==="buff"){e.str+=a;log(`💪 ${e.name} gains ${a} Strength.`)}
    else if(kind==="debuff"){
      if(a==="weak"){C.weak+=2;log(`🌀 ${e.name} makes you Weak.`)}
      if(a==="vuln"){C.vuln+=2;log(`🎯 ${e.name} makes you Vulnerable.`)}
      if(a==="frail"){C.frail+=2;log(`🥀 ${e.name} makes you Frail.`)}
    }
    if(S.hp<=0)return defeat();
    chooseIntent(e);
  }
  if(C.enemies.every(e=>e.hp<=0))return victory();
  // tick player statuses
  if(C.vuln>0)C.vuln--;if(C.weak>0)C.weak--;if(C.frail>0)C.frail--;
  C.enemies.forEach(e=>{if(e.vuln>0)e.vuln--;if(e.weak>0)e.weak--});
  startTurn(false);
  render();
}
function usePotion(idx){
  const id=S.potions[idx];if(!id)return;
  if(!C||S.screen!=="combat"){toast("Potions are used in combat");return}
  S.potions.splice(idx,1);sfx.potion();
  const mult=S.relics.includes("glassvial")?2:1;
  if(id==="heal"){healPlayer(14*mult);log(`🧴 Mending Draught heals ${14*mult} HP.`)}
  if(id==="fire"){const alive=C.enemies.filter(e=>e.hp>0);const t=R.pick(alive);
    const d=damageEnemy(t,14*mult,true);log(`🔥 Bottled Ember deals ${d} to ${t.name}.`);sfx.hit()}
  if(id==="block"){C.block+=14*mult;log(`🪨 +${14*mult} Block.`);sfx.block()}
  if(id==="energy"){C.energy+=2*mult;log(`⚡ +${2*mult} Energy.`)}
  if(id==="strength"){C.str+=2*mult;log(`🍺 +${2*mult} Strength.`)}
  if(id==="poison"){C.enemies.forEach(e=>{if(e.hp>0)e.poison+=8*mult});log(`☠️ Eel Venom poisons ALL enemies.`)}
  afterAction();
}
function victory(){
  C.over=true;S.stats.fights++;if(C.kind==="elite")S.stats.elites++;
  if(S.relics.includes("emberheart"))healPlayer(6);
  const kind=C.kind;C=null;
  if(kind==="boss"){S.screen="victory";sfx.win();render();return}
  const gold=gainGold(kind==="elite"?R.int(55,80):R.int(18,34));
  const choices=[];const nChoices=S.relics.includes("cartographer")?4:3;
  const seen=new Set();
  while(choices.length<nChoices){const id=randomCard();if(!seen.has(id)){seen.add(id);choices.push({id,up:false})}}
  S.reward={gold,choices,kind,
    relic:kind==="elite"?gainRandomRelic():null,
    potion:R.chance(.35)?gainRandomPotion():null};
  S.screen="reward";sfx.win();render();
}
function defeat(){if(C)C.over=true;C=null;S.screen="dead";sfx.lose();render()}

function statusPills(e){
  const p=[];
  if(e.block>0)p.push(`<span class="status st-block">🛡️ ${e.block}</span>`);
  if(e.str>0)p.push(`<span class="status st-str">💪 ${e.str}</span>`);
  if(e.vuln>0)p.push(`<span class="status st-vuln">🎯 Vuln ${e.vuln}</span>`);
  if(e.weak>0)p.push(`<span class="status st-weak">🌀 Weak ${e.weak}</span>`);
  if(e.poison>0)p.push(`<span class="status st-poison">☠️ Poison ${e.poison}</span>`);
  return p.join("");
}
function renderCombat(){
  const enemies=C.enemies.map((e,i)=>{
    if(e.hp<=0)return `<div class="enemy" style="opacity:.25"><div class="creature" style="background:#223"><span class="glyph">💀</span></div><div class="name">${esc(e.name)}</div><div class="muted small">defeated</div></div>`;
    const targetable=C.selectedCard>=0;
    const floater=C.floaters[e.name+"|"+i];
    return `<div class="enemy ${targetable?"targetable":""}" data-enemy="${i}" role="${targetable?"button":""}"
      title="${esc(e.name)}${e.elite?" (elite)":e.boss?" (boss)":""}">
      ${floater?`<span class="float-num">${esc(floater)}</span>`:""}
      <span class="intent ${intentClass(e)}" title="Next move">${intentText(e)}</span>
      <div class="creature" style="background:radial-gradient(circle at 38% 28%,hsl(${e.hue} 80% 62%),hsl(${e.hue} 65% 30%) 72%)">
        ${e.elite||e.boss?'<span class="horn l"></span><span class="horn r"></span>':""}
        <span class="glyph">${e.glyph}</span><span class="mouth"></span></div>
      <div class="name">${esc(e.name)}${e.elite?" ⭐":e.boss?" ☀️":""}</div>
      <div class="hpbar"><i style="width:${Math.max(0,e.hp/e.maxHp*100)}%"></i><span>${Math.max(0,e.hp)} / ${e.maxHp}</span></div>
      <div class="statuses">${statusPills(e)}</div></div>`;
  }).join("");
  C.floaters={};
  const playerStatuses=[
    C.block>0?`<span class="status st-block">🛡️ Block ${C.block}</span>`:"",
    C.str>0?`<span class="status st-str">💪 Str ${C.str}</span>`:"",
    C.vuln>0?`<span class="status st-vuln">🎯 Vuln ${C.vuln}</span>`:"",
    C.weak>0?`<span class="status st-weak">🌀 Weak ${C.weak}</span>`:"",
    C.frail>0?`<span class="status st-frail">🥀 Frail ${C.frail}</span>`:"",
    ...Object.keys(C.powers).filter(k=>!k.endsWith("Plus")||!C.powers[k.replace("Plus","")])
      .map(k=>`<span class="status">✨ ${k}</span>`),
  ].join("");
  const incoming=C.enemies.filter(e=>e.hp>0&&e.intent[0]==="attack")
    .reduce((sum,e)=>{let per=Math.max(0,Math.floor((e.intent[1]+e.str)*(e.weak>0?.75:1)));
      if(C.vuln>0)per=Math.floor(per*1.5);return sum+per*(e.intent[2]||1)},0);
  const hand=C.hand.map((inst,i)=>cardHTML(inst,{
    key:i<9?String(i+1):"",selected:C.selectedCard===i,
    disabled:cardCost(inst)>C.energy,attrs:`data-hand="${i}"`})).join("")
    ||`<p class="muted" style="align-self:center">Your hand is empty — end the turn.</p>`;
  app.innerHTML=`
  <section class="arena">
    <div class="enemies">${enemies}</div>
    <div class="combat-mid">
      <div class="keeper"><div class="keeper-art"></div>
        <div><b>The Lantern-Keeper</b><div class="small muted">❤️ ${Math.max(0,S.hp)} / ${S.maxHp} · Floor ${S.pos.row+1} · Turn ${C.turn}</div>
        <div class="statuses" style="justify-content:flex-start">${playerStatuses}</div></div></div>
      <div class="energy" title="Energy">${Array.from({length:Math.max(C.maxEnergy,C.energy)},(_,i)=>
        `<span class="orb ${i<C.energy?"":"spent"}"></span>`).join("")} ${C.energy} Energy</div>
      <div class="piles"><span class="pile">🂠 Draw ${C.draw.length}</span>
        <span class="pile">🗑️ Discard ${C.discard.length}</span>
        <span class="pile">🔥 Exhaust ${C.exhaust.length}</span></div>
      <div class="pile" title="Total incoming attack damage before Block" style="color:${incoming>0?"#ffb3b3":"var(--muted)"}">
        ${incoming>0?`⚠️ Incoming ≈ ${incoming}`:"✓ No incoming attack"}</div>
      <button class="btn" id="btn-end">End Turn <kbd>E</kbd></button>
    </div>
    ${C.selectedCard>=0?`<p class="center" style="color:#ffd98a;font-weight:700">Choose a target for ${esc(CARDS[C.hand[C.selectedCard].id].name)} — or press Esc to cancel.</p>`:""}
    <div class="log" id="combat-log">${C.log.slice(-14).map(esc).join("<br>")}</div>
    <div class="hand">${hand}</div>
  </section>`;
  const lg=$("combat-log");lg.scrollTop=lg.scrollHeight;
  document.querySelectorAll("[data-hand]").forEach(b=>b.onclick=()=>playCard(+b.dataset.hand));
  document.querySelectorAll("[data-enemy]").forEach(el=>el.onclick=()=>{
    if(C.selectedCard>=0)playCard(C.selectedCard,+el.dataset.enemy)});
  $("btn-end").onclick=endTurn;
}

/* ---------- Reward / shop / rest / event / treasure ---------- */
function renderReward(){
  const r=S.reward;
  app.innerHTML=`<section class="panel center">
    <span class="big-emoji">${r.kind==="elite"?"⭐":"🏆"}</span>
    <h2>${r.kind==="elite"?"Elite defeated!":"Victory!"}</h2>
    <p>You gather <b style="color:var(--gold)">🪙 ${r.gold} gold</b>${r.potion?` and a <b>${POTIONS[r.potion].glyph} ${POTIONS[r.potion].name}</b>`:""}.
    ${r.relic?`<br>Relic claimed: <b>${RELICS[r.relic].glyph} ${RELICS[r.relic].name}</b> — ${esc(RELICS[r.relic].text)}`:""}</p>
    <h3>Draft a card into your deck</h3>
    <div class="choices">${r.choices.map((c,i)=>cardHTML(c,{attrs:`data-reward="${i}"`})).join("")}</div>
    <button class="btn secondary" id="btn-skip">Skip — keep the deck lean</button>
  </section>`;
  document.querySelectorAll("[data-reward]").forEach(b=>b.onclick=()=>{
    const c=r.choices[+b.dataset.reward];S.deck.push({id:c.id,up:false});
    toast(`${CARDS[c.id].name} added to your deck`);sfx.gold();S.reward=null;S.screen="map";render()});
  $("btn-skip").onclick=()=>{S.reward=null;S.screen="map";render()};
}
function shopPrice(base){return Math.round(base*(S.relics.includes("brasskey")?.75:1))}
function genShop(){
  const cards=R.sample(DRAFTABLE,4).map(id=>({id,up:R.chance(.25),
    price:shopPrice(CARDS[id].rarity==="rare"?150:CARDS[id].rarity==="uncommon"?95:55)}));
  const relicPool=Object.keys(RELICS).filter(r=>!S.relics.includes(r));
  return {cards,relic:relicPool.length?{id:R.pick(relicPool),price:shopPrice(160)}:null,
    potions:R.sample(Object.keys(POTIONS),2).map(id=>({id,price:shopPrice(POTIONS[id].price)})),
    removePrice:shopPrice(S.removeCost),healPrice:shopPrice(50)};
}
function renderShop(){
  const sh=S.shop;
  app.innerHTML=`<section class="panel">
    <h2 class="center">🛒 The Tide-Merchant</h2>
    <p class="center muted">"Everything washed up is for sale, keeper. You have <b style="color:var(--gold)">🪙 ${S.gold}</b>."</p>
    <div class="shop-grid">
      ${sh.cards.map((c,i)=>`<div class="shop-item">${cardHTML(c,{disabled:S.gold<c.price||c.sold,attrs:`data-shop-card="${i}"`})}
        <div class="price">${c.sold?"SOLD":"🪙 "+c.price}</div></div>`).join("")}
      ${sh.relic?`<div class="shop-item"><span class="big-emoji">${RELICS[sh.relic.id].glyph}</span>
        <h3>${esc(RELICS[sh.relic.id].name)}</h3><p class="small muted">${esc(RELICS[sh.relic.id].text)}</p>
        <div class="price">${sh.relic.sold?"SOLD":"🪙 "+sh.relic.price}</div>
        <button class="btn secondary" data-shop-relic ${S.gold<sh.relic.price||sh.relic.sold?"disabled":""}>Buy relic</button></div>`:""}
      ${sh.potions.map((p,i)=>`<div class="shop-item"><span class="big-emoji">${POTIONS[p.id].glyph}</span>
        <h3>${esc(POTIONS[p.id].name)}</h3><p class="small muted">${esc(POTIONS[p.id].text)}</p>
        <div class="price">${p.sold?"SOLD":"🪙 "+p.price}</div>
        <button class="btn secondary" data-shop-potion="${i}" ${S.gold<p.price||p.sold||S.potions.length>=3?"disabled":""}>
        ${S.potions.length>=3?"Belt full":"Buy potion"}</button></div>`).join("")}
      <div class="shop-item"><span class="big-emoji">✂️</span><h3>Card Removal</h3>
        <p class="small muted">The merchant eats one card from your deck. Permanently.</p>
        <div class="price">🪙 ${sh.removePrice}</div>
        <button class="btn secondary" id="shop-remove" ${S.gold<sh.removePrice?"disabled":""}>Remove a card</button></div>
      <div class="shop-item"><span class="big-emoji">🍲</span><h3>Hot Meal</h3>
        <p class="small muted">Heal 20 HP, no questions about the ingredients.</p>
        <div class="price">🪙 ${sh.healPrice}</div>
        <button class="btn secondary" id="shop-heal" ${S.gold<sh.healPrice||S.hp>=S.maxHp?"disabled":""}>Eat & heal</button></div>
    </div>
    <p class="center"><button class="btn" id="shop-leave">Leave the shop →</button></p>
  </section>`;
  document.querySelectorAll("[data-shop-card]").forEach(b=>b.onclick=()=>{
    const c=sh.cards[+b.dataset.shopCard];if(c.sold||S.gold<c.price)return;
    S.gold-=c.price;c.sold=true;S.deck.push({id:c.id,up:c.up});sfx.gold();
    toast(`${CARDS[c.id].name} added to your deck`);render()});
  const rb=document.querySelector("[data-shop-relic]");
  if(rb)rb.onclick=()=>{if(S.gold<sh.relic.price)return;S.gold-=sh.relic.price;sh.relic.sold=true;
    S.relics.push(sh.relic.id);if(sh.relic.id==="ironlung"){S.maxHp+=12;healPlayer(12)}
    sfx.gold();toast(`${RELICS[sh.relic.id].name} claimed`);render()};
  document.querySelectorAll("[data-shop-potion]").forEach(b=>b.onclick=()=>{
    const p=sh.potions[+b.dataset.shopPotion];if(p.sold||S.gold<p.price||S.potions.length>=3)return;
    S.gold-=p.price;p.sold=true;S.potions.push(p.id);sfx.potion();render()});
  $("shop-remove").onclick=()=>{if(S.gold<sh.removePrice)return;S.gold-=sh.removePrice;
    S.removeCost+=25;S.pendingRemove="shop";S.screen="remove";render()};
  $("shop-heal").onclick=()=>{if(S.gold<sh.healPrice)return;S.gold-=sh.healPrice;healPlayer(20);sfx.potion();render()};
  $("shop-leave").onclick=()=>{S.shop=null;S.screen="map";render()};
}
function renderRest(){
  const healAmt=Math.floor(S.maxHp*.3);
  app.innerHTML=`<section class="panel center">
    <span class="big-emoji">🔥</span><h2>A Dry Landing</h2>
    <p class="muted">A brazier, a bench, a moment above the waterline. Choose one:</p>
    <div class="choices">
      <div class="shop-item" style="width:230px"><span class="big-emoji">🛌</span><h3>Rest</h3>
        <p class="small muted">Heal ${healAmt} HP (30% of max).${S.relics.includes("quietbell")?" Quiet Bell also upgrades a random card.":""}</p>
        <button class="btn" id="rest-heal">Rest & heal</button></div>
      <div class="shop-item" style="width:230px"><span class="big-emoji">🔨</span><h3>Smith</h3>
        <p class="small muted">Upgrade a card in your deck, permanently.</p>
        <button class="btn" id="rest-smith">Upgrade a card</button></div>
    </div></section>`;
  $("rest-heal").onclick=()=>{healPlayer(healAmt);
    if(S.relics.includes("quietbell"))upgradeRandom(1);
    toast(`Healed ${healAmt} HP`);sfx.potion();S.screen="map";render()};
  $("rest-smith").onclick=()=>{S.screen="upgrade";render()};
}
function renderUpgrade(){
  const opts=S.deck.map((c,i)=>({c,i})).filter(x=>!x.c.up&&CARDS[x.c.id].rarity!=="curse");
  app.innerHTML=`<section class="panel center"><h2>🔨 Choose a card to upgrade</h2>
    ${opts.length?`<div class="deck-grid">${opts.map(({c,i})=>cardHTML({id:c.id,up:true},{attrs:`data-upgrade="${i}"`})).join("")}</div>`
      :`<p class="muted">Every card is already upgraded.</p>`}
    <p><button class="btn secondary" id="upgrade-back">Back</button></p></section>`;
  document.querySelectorAll("[data-upgrade]").forEach(b=>b.onclick=()=>{
    S.deck[+b.dataset.upgrade].up=true;sfx.gold();
    toast(`${CARDS[S.deck[+b.dataset.upgrade].id].name} upgraded!`);S.screen="map";render()});
  $("upgrade-back").onclick=()=>{S.screen="rest";render()};
}
function renderRemove(){
  app.innerHTML=`<section class="panel center"><h2>✂️ Choose a card to remove forever</h2>
    <div class="deck-grid">${S.deck.map((c,i)=>cardHTML(c,{attrs:`data-remove="${i}"`})).join("")}</div>
    <p><button class="btn secondary" id="remove-cancel">Cancel</button></p></section>`;
  document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{
    const [gone]=S.deck.splice(+b.dataset.remove,1);
    toast(`${CARDS[gone.id].name} removed from your deck`);
    const back=S.pendingRemove==="shop"?"shop":"map";S.pendingRemove=false;S.screen=back;render()});
  $("remove-cancel").onclick=()=>{
    const back=S.pendingRemove==="shop"?"shop":"map";S.pendingRemove=false;S.screen=back;render()};
}
function renderEvent(){
  const ev=EVENTS[S.event.idx];
  app.innerHTML=`<section class="panel center" style="max-width:720px;margin:0 auto">
    <span class="big-emoji">${ev.glyph}</span><h2>${esc(ev.title)}</h2>
    <p class="lede" style="margin:0 auto">${esc(ev.body)}</p>
    ${S.event.result?`<p style="font-size:17px;color:#ffe2ae;margin:22px 0">${esc(S.event.result)}</p>
      <button class="btn" id="event-continue">Continue the climb →</button>`
    :`<div style="display:grid;gap:11px;margin-top:24px;text-align:left">
      ${ev.choices.map((ch,i)=>`<button class="btn secondary" data-choice="${i}"
        ${ch.can&&!ch.can(S)?"disabled":""} style="text-align:left">${esc(ch.label)}${ch.can&&!ch.can(S)?" (can't afford)":""}</button>`).join("")}
    </div>`}
  </section>`;
  document.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>{
    const ch=ev.choices[+b.dataset.choice];sfx.click();
    S.event.result=ch.apply(S);
    if(S.hp<=0){S.event=null;return defeat()}
    render()});
  const cont=$("event-continue");
  if(cont)cont.onclick=()=>{const rm=S.pendingRemove;S.event=null;
    if(rm){S.pendingRemove=true;S.screen="remove"}else S.screen="map";render()};
}
function renderTreasure(){
  if(!S.treasure){
    const relic=gainRandomRelic(),gold=gainGold(R.int(30,55)),potion=gainRandomPotion();
    S.treasure={relic,gold,potion};
  }
  const t=S.treasure;
  app.innerHTML=`<section class="panel center"><span class="big-emoji">🎁</span>
    <h2>A Waterlogged Chest</h2>
    <p>Inside, miraculously dry: <b style="color:var(--gold)">🪙 ${t.gold} gold</b>
    ${t.relic?`, the <b>${RELICS[t.relic].glyph} ${RELICS[t.relic].name}</b> (${esc(RELICS[t.relic].text)})`:""}
    ${t.potion?`, and a <b>${POTIONS[t.potion].glyph} ${POTIONS[t.potion].name}</b>`:""}.</p>
    <button class="btn" id="treasure-continue">Pocket it all →</button></section>`;
  $("treasure-continue").onclick=()=>{S.treasure=null;sfx.gold();S.screen="map";render()};
}

/* ---------- End screens ---------- */
function renderEnd(){
  const won=S.screen==="victory",st=S.stats;
  app.innerHTML=`<section class="panel center">
    <span class="big-emoji">${won?"☀️":"🌊"}</span>
    <h1 style="font-size:clamp(30px,5vw,46px)">${won?"The sun rises over the spire.":"The tide takes the lantern."}</h1>
    <p class="lede" style="margin:0 auto">${won
      ?"Light spills down twelve floors of floodwater. Moths rise like sparks, the tide sighs, and somewhere below a kettle starts to sing. You did it, keeper."
      :`Your light gutters out on floor ${S.pos.row+1}. The spire keeps its secrets — this time. The seed <b>${esc(S.seed)}</b> will rebuild the exact same tower whenever you're ready for revenge.`}</p>
    <div class="stat-grid">
      <div class="stat"><b>${S.pos.row+1} / ${ROWS}</b>floor reached</div>
      <div class="stat"><b>${st.fights}</b>fights won</div>
      <div class="stat"><b>${st.elites}</b>elites felled</div>
      <div class="stat"><b>${S.deck.length}</b>cards in deck</div>
      <div class="stat"><b>${S.relics.length}</b>relics held</div>
      <div class="stat"><b>${st.damageDealt}</b>damage dealt</div>
      <div class="stat"><b>${st.cardsPlayed}</b>cards played</div>
      <div class="stat"><b>🪙 ${S.gold}</b>gold at the end</div>
    </div>
    <div class="row" style="justify-content:center">
      <button class="btn" id="end-again">🏮 New run (new seed)</button>
      <button class="btn secondary" id="end-retry">↻ Retry seed “${esc(S.seed)}”</button>
    </div></section>`;
  $("end-again").onclick=()=>newRun();
  $("end-retry").onclick=()=>newRun(S.seed);
}

/* ---------- Modal: help & deck ---------- */
function openModal(html){$("modal-body").innerHTML=html;$("modal").hidden=false}
function closeModal(){$("modal").hidden=true}
function showHelp(){
  openModal(`<h2>🏮 How to play Lanternfall Depths</h2>
  <p><b>Goal:</b> climb 12 floors of the flooded spire and defeat <b>The Drowned Sun</b>.</p>
  <ul style="line-height:1.65">
    <li><b>Map:</b> click a glowing node on the next floor. ⚔️ fights draft cards, 💀 elites drop relics,
    🔥 rests heal or upgrade, 🛒 shops sell cards/relics/potions and card removal, ❓ events gamble, 🎁 treasure is free loot.</li>
    <li><b>Combat:</b> you have <b>3 Energy</b> per turn and draw 5 cards. Click a card to play it;
    if it needs a target and several enemies live, then click the enemy. <kbd>1</kbd>–<kbd>9</kbd> play cards, <kbd>E</kbd> ends the turn.</li>
    <li><b>Block</b> absorbs damage and expires at the start of your turn. <b>Vulnerable</b> = +50% damage taken.
    <b>Weak</b> = −25% damage dealt. <b>Frail</b> = −25% Block gained. <b>Poison</b> ticks down each enemy turn, ignoring Block.</li>
    <li><b>Intents:</b> the badge above each enemy is its next move — plan around it.</li>
    <li><b>Deckbuilding:</b> a lean, upgraded deck beats a bloated one. Skipping a draft and removing starter cards are real strategies.</li>
    <li><b>Potions</b> (top bar) can be clicked mid-combat. You can carry 3.</li>
    <li><b>Seeds:</b> add <code>?seed=anything</code> to the URL for a reproducible tower. Your run auto-saves in this browser.</li>
  </ul>
  <p class="muted small">Sound: <kbd>M</kbd> or the speaker button. Deck viewer: <kbd>D</kbd>.</p>`);
}
function showDeck(){
  if(!S)return;
  const sorted=S.deck.slice().sort((a,b)=>CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  openModal(`<h2>🃏 Your deck (${S.deck.length} cards)</h2>
    <p class="muted small">${S.relics.length?("Relics: "+S.relics.map(r=>`${RELICS[r].glyph} ${RELICS[r].name}`).join(" · ")):"No relics yet — hunt an elite 💀."}</p>
    <div class="deck-grid">${sorted.map(c=>cardHTML(c,{disabled:true})).join("")}</div>`);
}

/* ---------- Wiring ---------- */
$("modal-close").onclick=closeModal;
$("modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
$("btn-help").onclick=showHelp;
$("btn-deck").onclick=showDeck;
$("btn-mute").onclick=()=>{muted=!muted;localStorage.setItem("lanternfall-muted",muted?"1":"0");renderHud();if(!muted)sfx.click()};
$("btn-restart").onclick=()=>{if(confirm("Abandon this run and start a new one?"))newRun()};
document.addEventListener("keydown",e=>{
  if(e.target.tagName==="INPUT")return;
  const k=e.key.toLowerCase();
  if(k==="escape"){closeModal();if(C&&C.selectedCard>=0){C.selectedCard=-1;render()}return}
  if(k==="m"){$("btn-mute").click();return}
  if(k==="d"&&S){$("modal").hidden?showDeck():closeModal();return}
  if(!C||S.screen!=="combat"||!$("modal").hidden)return;
  if(k==="e"){endTurn();return}
  const n=parseInt(k,10);
  if(n>=1&&n<=9&&C.hand[n-1])playCard(n-1);
});
/* ambient motes */
(function(){const box=$("motes");let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<36;i++){const m=document.createElement("span");m.className="mote";
    m.style.left=(rnd()*100)+"%";m.style.bottom=(-4+rnd()*30)+"%";
    m.style.animationDuration=(9+rnd()*14)+"s";m.style.animationDelay=(-rnd()*16)+"s";
    box.appendChild(m)}})();

/* ---------- Boot ---------- */
S={screen:"title"};render();
/* Small public handle (also used by the headless play-test). */
window.Lanternfall={newRun,enterNode,playCard,endTurn,usePotion,
  get state(){return S},get combat(){return C},CARDS,RELICS,POTIONS,ENEMIES};

"use strict";
const Watch = (() => {
  function trap(t) {
    let s = Game.state;
    if (s.cleared[t.id]) return;
    s.cleared[t.id] = true;
    let all = ["falling block", "fire", "gas"].includes(t.type),
      targets = s.party.filter((p) => p.hp > 0);
    if (!all) targets = [targets[Math.floor(Math.random() * targets.length)]];
    for (let p of targets) {
      let harm = Rules.roll(4) + s.floor + Math.ceil(Game.world.adventure.range[0] / 2);
      if (Rules.roll(20) >= Rules.saves(p)[t.type === "gas" ? 0 : 3]) harm = Math.ceil(harm / 2);
      if (t.type === "gas" && Rules.gearBonus(p, "gasWard")) harm = 0;
      p.hp = Math.max(0, p.hp - Math.max(0, harm - Rules.gearBonus(p, "trapGuard")));
    }
    Game.note("A " + t.type + " trap strikes " + (all ? "the company" : targets[0].name) + ".", "story");
  }
  function search() {
    let s = Game.state;
    if (s.area === "wild") {
      Game.note(Game.world.adventure.rumours[Rules.roll(2) - 1]);
      return;
    }
    let found = 0;
    let scout = s.party.find((p) => p.hp > 0 && p.cls === "Thief");
    let skill = s.party.some((p) => p.hp > 0 && (p.race === "Dwarf" || p.cls === "Thief")) ? 0.86 : 0.48;
    skill += Math.max(0, ...s.party.filter(p => p.hp > 0).map(p => Rules.gearBonus(p, "search"))) / 100;
    let trapChance = scout ? Rules.skills(scout)["Find traps"] / 100 : 0.2;
    for (let [x, y] of Game.level.doors || []) {
      let k = Game.tileKey(x, y);
      if (!s.opened[k] && Math.abs(x - s.x) + Math.abs(y - s.y) <= 1 && Math.random() < skill) {
        s.opened[k] = true;
        found++;
        Game.note("A concealed stone panel slides aside.", "good");
      }
    }
    for (let t of Game.level.traps || []) {
      if (
        !s.seen[t.id] &&
        !s.cleared[t.id] &&
        Math.abs(t.x - s.x) + Math.abs(t.y - s.y) <= 1 &&
        Math.random() < trapChance
      ) {
        s.seen[t.id] = true;
        found++;
        Game.note("You find a " + t.type + " trap. Interact to disarm it.", "story");
      }
    }
    if (!found)
      Game.note(
        s.area === "town"
          ? "You inspect the old cobbles. The street is clear."
          : "You search the surrounding stonework and find nothing.",
      );
    s.minutes += 5;
  }
  function disarm(t) {
    let thief = Game.state.party.find((p) => p.cls === "Thief" && p.hp > 0);
    if (!thief) {
      Game.note("A thief is needed to remove this trap.");
      return;
    }
    if (Rules.roll(100) <= Rules.skills(thief)["Remove traps"]) {
      Game.state.cleared[t.id] = true;
      Game.note(thief.name + " disarms the " + t.type + " trap.", "good");
    } else trap(t);
  }
  function camp() {
    let s = Game.state;
    UI.modal(
      "Make camp",
      "<p>Set watches and rest for eight hours. A healer uses available prayers on wounded companions. Spells return after each rest.</p><p>Company fatigue · " +
        s.fatigue +
        ' / 100</p><div class="btns">' +
        UI.btn("Rest eight hours", "rest", "once") +
        UI.btn("Rest until healed", "rest", "heal") +
        "</div>",
      "Company",
    );
  }
  function rest(mode) {
    let s = Game.state,
      n = 0;
    do {
      for (let healer of s.party.filter((p) => p.hp > 0))
        for (let [id, casts] of Object.entries(healer.ready)) {
          let sp = Data.spell(id);
          if (sp.effect !== "heal") continue;
          while (casts--) {
            let target = s.party
              .filter((p) => p.hp > 0 && p.hp < p.maxHp)
              .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
            if (!target) break;
            target.hp = Math.min(target.maxHp, target.hp + Math.max(1, sp.dice[0] * Rules.roll(sp.dice[1])));
          }
        }
      for (let p of s.party)
        if (p.hp > 0) {
          p.hp = Math.min(p.maxHp, p.hp + Math.max(1, Math.floor(p.level / 3)) + Rules.gearBonus(p, "restHeal"));
          Rules.refresh(p);
          for (const obj of Object.values(p.worn || {})) {
            const it = Data.item(obj.id);
            if (it.rechargeable) obj.charges = it.charges;
          }
        }
      n++;
      s.minutes += 480;
      s.fatigue = 0;
    } while (mode === "heal" && s.party.some((p) => p.hp > 0 && p.hp < p.maxHp) && n < 200);
    UI.close();
    Game.note("The company rests for " + n * 8 + " hours. Spells are memorized.", "good");
  }
  // Deliberately leave silent creatures (oozes, ghosts, etc.) without a voice.
  const voices = [
    [/rat|shrew|bat\b/i,'squeaks','sine',1450,2100,.10],
    [/wolf|hound|dog|bear|lion|tiger|dragon|drake|troll|ogre|broodmother/i,'growling','sawtooth',93,47,.38],
    [/raven|hawk|eagle|owl|roc\b|vulture|griff/i,'bird calls','triangle',630,340,.22],
    [/skeleton|bone colossus|beetle|spider|scorpion/i,'clicking','square',360,110,.055],
    [/snake|cobra|viper|serpent|lizard|basilisk/i,'hissing','sawtooth',720,390,.25],
    [/goblin|orc\b|kobold|bandit|hobgoblin|giant$/i,'footsteps','triangle',105,40,.14],
  ];
  function listeningCues(s, entities) {
    const [fx,fy] = Modules.dirs[s.dir];
    return entities.flatMap(e => {
      const dx=e.x-s.x, dy=e.y-s.y, distance=Math.hypot(dx,dy);
      if (s.cleared[e.id] || distance>5) return [];
      const voice=voices.find(([pattern]) => pattern.test(Monsters.get(e.name)?.name || ''));
      return voice ? [{voice,distance,id:e.id,pan:(dy*fx-dx*fy)/Math.max(1,distance),gain:.12/(1+.5*distance*distance)}] : [];
    }).sort((a,b)=>a.distance-b.distance);
  }
  let audio, playback;
  async function sound(cues) {
    const token = playback = {};
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio || !cues.length) return;
    try {
      audio ||= new Audio();
      if (audio.state==='suspended') await audio.resume();
      if (playback!==token || audio.state!=='running') return;
      // Let the nearest few calls answer in turn rather than stacking a loud chord.
      cues.slice(0,3).forEach(({voice,pan,gain},i) => {
        const [, ,type,from,to,length]=voice;
        for(let j=0;j<2;j++) {
          const start=audio.currentTime+.02+i*.29+j*(length+.065), end=start+length;
          const osc=audio.createOscillator(), volume=audio.createGain(), stereo=audio.createStereoPanner?.();
          osc.type=type; osc.frequency.setValueAtTime(from,start); osc.frequency.exponentialRampToValueAtTime(to,end);
          volume.gain.setValueAtTime(.0001,start); volume.gain.exponentialRampToValueAtTime(gain,start+.014);
          volume.gain.exponentialRampToValueAtTime(.0001,end); osc.connect(volume);
          if(stereo){ stereo.pan.value=pan; volume.connect(stereo); stereo.connect(audio.destination); }
          else volume.connect(audio.destination);
          osc.onended=()=>{osc.disconnect();volume.disconnect();stereo?.disconnect();};
          osc.start(start); osc.stop(end);
        }
      });
    } catch { /* Text cues remain available when the browser cannot play audio. */ }
  }
  function listen() {
    const s=Game.state, entities=Game.level?.entities || [];
    // Preserve the existing ambush detection radius independently of audio support.
    for(const e of entities) if(!s.cleared[e.id] && Math.abs(e.x-s.x)+Math.abs(e.y-s.y)<=5) s.seen[e.id]=true;
    const cues=listeningCues(s,entities);
    sound(cues);
    const descriptions=[...new Set(cues.slice(0,3).map(c=>(c.distance<=2?'Nearby ':c.distance<=3.5?'Further away: ':'Faint, distant ')+c.voice[1]))];
    Game.note(descriptions.length ? descriptions.join('; ')+'.' : s.area==='town' ? 'Beyond the shutters, a tavern keeper hums an old marching song.' : 'You listen carefully. All is quiet.');
    s.minutes++;
  }
  return { trap, search, disarm, camp, rest, listen, listeningCues };
})();

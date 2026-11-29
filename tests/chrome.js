// Exercise the same local entry point and real DOM in a disposable Chrome profile.
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const root = path.resolve(__dirname, "..");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "emberfall-browser-"));
try {
  const dir = path.join(temp, "subdirectory");
  fs.mkdirSync(dir);
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const [, file] of html.matchAll(/(?:href|src)="([\w.-]+\.(?:css|js))"/g)) {
    fs.copyFileSync(path.join(root, file), path.join(dir, file));
  }
  const scenario = fs.readFileSync(path.join(__dirname, "scenarios.js"), "utf8");
  const controls = `
    const initialState = JSON.stringify(Game.state);
    // Draw the actual battlefield models in isolation: distinct species must not
    // collapse to the same family image, and action poses must remain animated.
    const sample = document.createElement('canvas'); sample.width = sample.height = 64;
    const brush = sample.getContext('2d');
    const poseImage = (name, t) => {
      brush.clearRect(0,0,64,64);
      Figures.unit(brush,32,40,0,name,null,{phase:t,stride:t*2,action:t*.7,facing:1,hit:0});
      return sample.toDataURL();
    };
    const view = document.getElementById('view'), box = view.getBoundingClientRect();
    if (Math.abs(view.width * box.height / box.width - view.height) > .51) throw Error('Exploration canvas stretches the scene');
    const originalUnit = Figures.unit;
    let seenModel;
    Figures.unit = (...args) => {
      const transform = args[0].getTransform();
      if (transform.a !== transform.d) throw Error('Nonuniform exploration model scale');
      seenModel = args[4]; originalUnit(...args);
    };
    try {
      View3D.draw(sample,{...Game.state,area:'dungeon',x:1,y:2,dir:0},
        {grid:['####','#..#','#..#','####'],entities:[{id:'test/sprite',name:'bone_colossus',x:1,y:1}]});
      if (seenModel !== 'Bone Colossus') throw Error('Exploration did not use the catalog figurine');
    } finally { Figures.unit = originalUnit; }
    const proto=CanvasRenderingContext2D.prototype, oldDraw=proto.drawImage, offsets=[];
    try {
      proto.drawImage=function(img,...args){
        if(img.width===112 && img.height===88 && args.length===4) offsets.push(args[0]);
        return oldDraw.call(this,img,...args);
      };
      View3D.draw(sample,{...Game.state,area:'dungeon',x:2,y:3,dir:0},
        {grid:['#####','#...#','#...#','#...#','#####'],entities:[{id:'test/pack',name:'cellar_rat',x:2,y:1}]});
    } finally {proto.drawImage=oldDraw;}
    const expected=Monsters.encounterCount(Monsters.get('cellar_rat'),'test/pack',false,Game.state.party.length,1);
    if(expected<2 || offsets.length!==expected || new Set(offsets).size!==expected) throw Error('Encounter pack is not drawn separately');
    const cues=Watch.listeningCues({x:0,y:0,dir:0,cleared:{gone:true}},[
      {id:'near',name:'cellar_rat',x:-1,y:0},{id:'far',name:'wolf',x:4,y:0},
      {id:'silent',name:'gelatinous_cube',x:1,y:1},{id:'gone',name:'wolf',x:1,y:0},{id:'outside',name:'wolf',x:6,y:0}]);
    if(cues.length!==2 || cues[0].gain<=cues[1].gain || cues[0].pan>=0 || cues[1].pan<=0 || cues[0].voice===cues[1].voice) throw Error('Distance and direction of monster sounds');
    const silhouettes = new Set();
    for (const name of ['Basilisk','Fire Beetle','Carrion Crawler','Cockatrice','Displacer Cat','Gelatinous Cube','Kobold','Manticore','Owlbear','Marsh Troglodyte','Ochre Jelly','Wolf','Human Bandit']) {
      const still = poseImage(name,0);
      if (silhouettes.has(still) || poseImage(name,1) === still) throw Error('Missing distinct animated model: ' + name);
      silhouettes.add(still);
    }
    if (document.querySelector('.mast').getBoundingClientRect().height !== 10) throw Error('Masthead is not 10px tall');
    const options = document.querySelector('.view-options');
    const sceneTop = () => document.querySelector('.scene').getBoundingClientRect().top;
    const mastBottom = document.querySelector('.mast').getBoundingClientRect().bottom;
    if (sceneTop() !== mastBottom) throw Error('Closed options reserve space above the scene');
    options.querySelector('summary').click();
    if (!options.open || sceneTop() !== mastBottom) throw Error('Options failed to overlay the scene');
    const menuButton = document.querySelector('.chapter [data-act="menu"]');
    if (!menuButton.getClientRects().length || (innerWidth <= 720 && menuButton.getBoundingClientRect().height < 44))
      throw Error('Compact layout lost the game menu target');
    const boxes = Array.from(options.querySelectorAll('input'));
    for (const box of boxes) {
      box.click();
      for (const id of box.getAttribute('aria-controls').split(' ')) {
        if (document.getElementById(id).getClientRects().length) throw Error('View option did not hide ' + id);
      }
    }
    if (document.querySelector('.readouts').getClientRects().length || !options.getClientRects().length ||
        !document.getElementById('interact').getClientRects().length) throw Error('Empty panels or lost layout controls');
    if (JSON.parse(localStorage.getItem('emberfall.hiddenViewPanels')).length !== boxes.length) throw Error('Layout not saved');
    for (const box of boxes) {
      box.click();
      if (box.getAttribute('aria-controls').split(' ').some(id => !document.getElementById(id).getClientRects().length)) throw Error('Panel not restored');
    }
    options.open = false;
    if (matchMedia('(max-width: 720px), (max-height: 480px)').matches &&
        document.getElementById('interact').getBoundingClientRect().top < document.getElementById('view').getBoundingClientRect().bottom - 1)
      throw Error('Interact covers small-screen scene');
    const padButton = document.querySelector('#commands [data-act="pad"]');
    const padInitiallyOpen = Game.state.pad;
    Navpad.show(true);
    const pad = document.querySelector('.scene #touchpad'), keys = [...pad.querySelectorAll('button')];
    const bounds = pad.getBoundingClientRect(), scene = document.querySelector('.scene').getBoundingClientRect();
    if (keys.map(k=>k.textContent).join('') !== '←↑→↶↓↷' || keys[0].offsetTop !== keys[2].offsetTop ||
        keys[3].offsetTop <= keys[0].offsetTop || keys[3].offsetLeft !== keys[0].offsetLeft ||
        Math.abs(bounds.left-scene.left)>10 || Math.abs(bounds.bottom-scene.bottom)>10 ||
        getComputedStyle(keys[0]).backgroundColor !== 'rgba(0, 0, 0, 0)' || !getComputedStyle(keys[0]).color.startsWith('rgba(')) throw Error('Movement pad overlay layout');
    Navpad.show(padInitiallyOpen);
    padButton.focus();
    padButton.dispatchEvent(new MouseEvent("click", {bubbles:true, detail:1}));
    if (document.activeElement === padButton || Game.state.pad === padInitiallyOpen)
      throw Error("Pointer command stayed focused or failed to activate");
    padButton.focus();
    padButton.click();
    if (document.activeElement !== padButton || Game.state.pad !== padInitiallyOpen)
      throw Error("Keyboard-style activation lost focus or failed to activate");
    const inventoryButton = document.querySelector('#commands [data-act="inventory"]');
    inventoryButton.focus();
    inventoryButton.dispatchEvent(new MouseEvent("click", {bubbles:true, detail:1}));
    document.querySelector('[data-act="close"]').click();
    if (document.activeElement === inventoryButton) throw Error("Closed dialog refocused pointer command");
    Combat.begin("cellar_rat", "test/hotkeys");
    const turnTitle = document.getElementById('modal-title');
    if (turnTitle.getBoundingClientRect().height > 1 || !turnTitle.textContent.includes('turn'))
      throw Error('Turn heading must be available without taking up battlefield space');
    const panel = document.getElementById("dialog").getBoundingClientRect();
    if (Math.abs(panel.width - innerWidth * 0.95) > 1 || Math.abs(panel.height - innerHeight * 0.95) > 1)
      throw Error("Combat panel size");
    const battle = Game.state.battle;
    const foe = battle.units.find(v => v.enemy);
    const selected = document.querySelector('[data-act="battleInspect"][data-arg="' + battle.units.indexOf(foe) + '"]');
    const turn = battle.index;
    selected.click();
    const details = document.getElementById("unit-description");
    const pinned = details.textContent;
    if (!pinned.includes(Monsters.get(foe.monster).description) || selected.getAttribute("aria-pressed") !== "true" ||
        battle.index !== turn) throw Error("Roster inspection");
    const canvas = document.getElementById("battlefield");
    const scale = Math.min(2, Math.max(1, Math.ceil(devicePixelRatio)));
    if (canvas.width !== 960 * scale || canvas.height !== 480 * scale || getComputedStyle(canvas).imageRendering !== 'auto')
      throw Error('Battlefield backing resolution or smoothing');
    const rect = canvas.getBoundingClientRect();
    const ally = battle.units.filter(v => !v.enemy).sort((a,b) => b.x+b.y-a.x-a.y)[0];
    canvas.dispatchEvent(new PointerEvent("pointermove", {pointerType:"mouse",
      clientX:rect.left+(420+(ally.x-ally.y)*29)*rect.width/960,
      clientY:rect.top+(38+(ally.x+ally.y)*14-10)*rect.height/480}));
    if (!details.textContent.includes(Game.state.party[ally.index].name)) throw Error("Battlefield hover");
    canvas.dispatchEvent(new PointerEvent("pointerleave"));
    if (details.textContent !== pinned) throw Error("Restore inspected unit");
    const actions = document.querySelectorAll("#modal-body button");
    if (!actions.length) throw Error("Missing combat actions");
    for (const action of actions) {
      const hint = action.querySelector("kbd");
      if (!hint || !/^[1-9]+$/.test(hint.textContent) || !hint.getBoundingClientRect().width || !hint.getBoundingClientRect().height)
        throw Error("Missing visible shortcut for " + action.textContent);
    }
    document.dispatchEvent(new KeyboardEvent("keydown",{key:"2",bubbles:true}));
    if (Game.state.battle.mode !== "move") throw Error("Combat Move shortcut");
    if (document.querySelector('[data-act="battleDelay"]')) throw Error("Unexpected combat delay control");
    Game.setState(JSON.parse(initialState));
    UI.close();
    Game.finish();
    document.querySelector('[data-act="menu"]').click();
    const shortcut = document.querySelector('#modal-body [data-act="help"] kbd').textContent;
    document.dispatchEvent(new KeyboardEvent("keydown",{key:shortcut,bubbles:true}));
    if (!document.getElementById("modal-body").textContent.includes("Lower armour class")) throw Error("Dialog shortcut");
    const dialog = document.getElementById('dialog');
    document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
    if (dialog.dispatchEvent(new Event('cancel', {cancelable:true})) || !dialog.open) throw Error('Escape dismissed dialog');
    document.dispatchEvent(new KeyboardEvent('keydown', {key:'Delete', bubbles:true}));
    if (!dialog.open) throw Error('Delete dismissed dialog');
    document.dispatchEvent(new KeyboardEvent('keydown', {key:'Tab', shiftKey:true, bubbles:true}));
    if (!dialog.open) throw Error('Shift+Tab dismissed dialog');
    const tab = new KeyboardEvent('keydown', {key:'Tab', bubbles:true, cancelable:true});
    dialog.querySelector('[data-act="close"]').dispatchEvent(tab);
    if (dialog.open || !tab.defaultPrevented) throw Error('Tab did not dismiss dialog');
    document.querySelector('[data-act="journal"]').click();
    if (!document.getElementById("dialog").open) throw Error("Journal click");
    document.querySelector('[data-act="close"]').click();
    document.dispatchEvent(new KeyboardEvent("keydown",{key:"w",bubbles:true}));
    if(Game.state.y!==10)throw Error("Forward key");
    document.dispatchEvent(new KeyboardEvent("keydown",{key:"s",bubbles:true}));
    if(document.documentElement.scrollWidth>window.innerWidth+1)throw Error("Horizontal layout overflow");
    if(document.querySelectorAll("#roster .portrait").length!==6)throw Error("Missing portrait");
  `;
  const test =
    "<script>try {" +
    controls +
    scenario +
    '\ndocument.body.dataset.playtest="passed";} catch(e){document.body.dataset.failure=e.stack;}</script>';
  fs.writeFileSync(path.join(dir, "index.html"), html.replace("</body>", test + "</body>"));
  const galleryTest = `<script>try {
    const q = id => document.getElementById(id), list = q('models'), motion = q('motion');
    if (list.length !== Monsters.list.length + Rules.classes.length || q('play').textContent !== 'Play') throw Error('Gallery catalog or reduced motion');
    const probe = document.createElement('canvas'); probe.width = probe.height = 96;
    const ctx = probe.getContext('2d',{willReadFrequently:true});
    const pose = {phase:.8,stride:1.2,action:.55,hit:0,facing:1};
    for (const m of Monsters.list) {
      if (!MonsterMinis.get(m.name)) throw Error('Missing anatomy: '+m.name);
      ctx.clearRect(0,0,96,96); Figures.unit(ctx,48,56,0,m.name,null,pose);
      const pixels = ctx.getImageData(0,0,96,96).data;
      let coverage=0; for (let i=3;i<pixels.length;i+=4) if(pixels[i]>60) coverage++;
      if(coverage < 30) throw Error('Empty figurine: '+m.name);
    }
    for (const [name,rig] of Object.entries({'Giant Spider':'spider','Giant Scorpion':'scorpion','Ettin':'giant','Hydra':'hydra','Wyvern':'dragon','Giant Squid':'squid','Treant':'plant','Purple Worm':'worm','Nightmare':'horse','Rock Piercer':'piercer','Lantern Eye':'eye','Stone Mimic':'mimic','Elephant':'elephant','Griffin':'wingedCat','Red Dragon':'dragon','Giant Frog':'frog'})) {
      if (MonsterMinis.get(name)?.rig !== rig) throw Error('Wrong anatomy: '+name);
    }
    const search = text => { q('search').value=text; q('search').dispatchEvent(new Event('input')); };
    search('Black Dragon');
    if (list.length !== 1 || !Array.from(motion.options).some(o=>o.value==='breath')) throw Error('Missing dragon breath clip');
    motion.value='breath'; motion.dispatchEvent(new Event('change'));
    const before=q('preview').toDataURL(); q('frame').value=480; q('frame').dispatchEvent(new Event('input'));
    if(before===q('preview').toDataURL()) throw Error('Scrub did not change the rendered frame');
    search('not-a-creature'); if(list.length || !q('play').disabled) throw Error('Empty filter');
    search('Mage'); list.value='hero-Mage'; list.dispatchEvent(new Event('change'));
    if(q('palette-label').hidden || q('name').textContent!=='Mage') throw Error('Hero preview');
    q('play').click(); if(q('play').textContent!=='Pause') throw Error('Play control');
    document.body.dataset.playtest='passed';
  } catch(e){document.body.dataset.failure=e.stack;}</script>`;
  fs.copyFileSync(path.join(root,'model-gallery.js'),path.join(dir,'model-gallery.js'));
  fs.writeFileSync(path.join(dir,'models.html'),fs.readFileSync(path.join(root,'models.html'),'utf8').replace('</body>',galleryTest+'</body>'));
  const chrome =
    process.env.CHROME_BIN ||
    (process.platform === "darwin"
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : "google-chrome");
  for (const [page,size] of [...["1360,900", "390,844", "844,390", "810,1080"].map(size=>['index.html',size]), ['models.html','390,844']]) {
    const result = spawnSync(
      chrome,
      [
        "--headless",
        "--force-prefers-reduced-motion",
        "--disable-gpu",
        "--force-device-scale-factor=" + (size === "390,844" ? 2 : 1),
        "--disable-dev-shm-usage",
        "--user-data-dir=" + path.join(temp, "profile-" + size),
        "--window-size=" + size,
        "--dump-dom",
        pathToFileURL(path.join(dir, page)).href,
      ],
      { encoding: "utf8", timeout: 60000, maxBuffer: 4 * 1024 * 1024 },
    );
    if (!result.stdout?.includes('data-playtest="passed"')) {
      throw new Error(
        result.error?.message ||
          result.stdout?.match(/data-failure="([^"]+)/)?.[1] ||
          result.stderr ||
          "Chrome did not complete the scenarios.",
      );
    }
    console.log("PASS headless Chrome " + page + ' ' + size);
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

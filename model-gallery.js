// Standalone viewer: no game initialization, network requests or save mutations.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const catalog = [...Rules.classes.map((name, portrait) => ({ name, portrait, kind:'Hero', id:'hero-'+name })),
    ...Monsters.list.slice().sort((a,b) => a.name.localeCompare(b.name))];
  const byId = new Map(catalog.map(m => [m.id,m]));
  const canvas = $('preview'), g = canvas.getContext('2d');
  let model, clips = [], time = 0, last = null, pending = 0;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labels = {idle:'Idle', walk:'Walk', melee:'Melee attack', missile:'Ranged attack', spell:'Cast spell', breath:'Breath attack', hit:'Hit reaction', defeat:'Defeat sequence'};
  const period = {idle:1600, walk:800, melee:720, missile:840, spell:1060, breath:1060, hit:600, defeat:1120};
  for (let i=0;i<6;i++) $('palette').add(new Option(String(i+1),i));

  function selectModel() {
    model = byId.get($('models').value);
    const hero = model?.kind === 'Hero';
    $('name').textContent = model?.name || 'No matching models';
    $('note').textContent = model ? [model.kind,model.description].filter(Boolean).join(' · ') : 'Try another search.';
    $('palette-label').hidden = !hero;
    if (hero) $('palette').value = model.portrait;
    clips = [];
    if (model) {
      const traits = model.special || [];
      clips.push('idle','walk');
      if (hero || !traits.includes('missile')) clips.push('melee');
      if (hero || traits.includes('missile')) clips.push('missile');
      if (traits.includes('spell') || ['Mage','Cleric','Paladin','Ranger'].includes(model.name)) clips.push('spell');
      if (model.breathColor) clips.push('breath');
      clips.push('hit','defeat');
    }
    $('motion').replaceChildren(...(model ? [new Option('Cycle all','cycle'),...clips.map(k => new Option(labels[k],k))] : []));
    for (const id of ['motion','frame','play']) $(id).disabled = !model;
    reset();
  }
  function filter() {
    const previous = $('models').value, term = $('search').value.trim().toLowerCase();
    const matches = catalog.filter(m => (m.name+' '+m.kind).toLowerCase().includes(term));
    $('models').replaceChildren(...matches.map(m => new Option(m.name,m.id)));
    $('models').value = matches.some(m => m.id === previous) ? previous : matches[0]?.id || '';
    $('count').textContent = `${matches.length} of ${catalog.length} models`;
    selectModel();
  }
  function sequence() { return $('motion').value === 'cycle' ? clips : [$('motion').value]; }
  function duration() { return sequence().reduce((sum,k) => sum+period[k],0); }
  function draw() {
    g.setTransform(6,0,0,6,0,0); g.clearRect(0,0,120,60);
    if (!model) return;
    let at = time, k;
    for (k of sequence()) { if (at < period[k]) break; at -= period[k]; }
    const p = Math.min(1,at/period[k]), wave = Math.sin(p*Math.PI*2);
    const hero = model.kind === 'Hero', start = [44,47], target = [92,47];
    const melee = k === 'melee', fx = ['missile','spell','breath'].includes(k);
    const action = melee ? AttackFX.meleePose(p) : fx ? Math.sin(p*Math.PI) : 0;
    const hit = k === 'hit' ? Math.sin(p*Math.PI) : 0;
    const x = start[0]+(melee ? 26*action : k === 'walk' ? 6*wave : -3*hit);
    g.fillStyle = '#14201c'; g.beginPath(); g.ellipse(x,48,13,3,0,0,Math.PI*2); g.fill();
    const figure = (px,py) => Figures.unit(g,px,py,+$('palette').value,hero ? null : model.name,hero ? model.name : null,
      {phase:time*.004,stride:k==='walk'?3*wave:0,action,facing:1,hit});
    if (k==='defeat') AttackFX.defeat(g,x,start[1],hero ? null : model,p,1,() => figure(0,0));
    else figure(x,start[1]-hit*2);
    if (melee || fx) AttackFX.draw(g,{kind:k,hit:true,style:model.strikeStyle || (k==='missile'?'arrow':'weapon'),
      color:k==='breath'?model.breathColor:null,sp:k==='spell'?{id:'magic_missile',effect:'damage'}:null},p,start,target);
    $('frame').value = Math.round(time/duration()*1000);
  }
  function sync() {
    $('play').textContent = playing ? 'Pause' : 'Play';
    if (playing && model && !document.hidden && !pending) pending = requestAnimationFrame(tick);
  }
  function tick(now) {
    pending = 0;
    if (!playing || !model || document.hidden) return;
    time = (time + (last === null ? 0 : Math.min(now-last,100))) % duration();
    last = now; draw(); sync();
  }
  function reset() { time=0; last=null; $('frame').value=0; draw(); sync(); }
  $('search').oninput = filter; $('models').onchange = selectModel;
  $('motion').onchange = reset; $('palette').onchange = draw;
  $('play').onclick = () => { playing=!playing; last=null; sync(); };
  $('frame').oninput = () => { playing=false; time=Math.min(duration()-.001,duration()*$('frame').value/1000); draw(); sync(); };
  document.addEventListener('visibilitychange',() => { last=null; sync(); });
  filter();
})();

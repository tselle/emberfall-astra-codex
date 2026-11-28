/* Battlefield sculpts. Anatomy is assigned once from the actual catalog, not guessed
   from substrings every frame. Coordinates are in board pixels relative to the feet. */
const MonsterMinis = (() => {
  'use strict';
  const families = {
    'Burrow beast':'mustelid', 'Woodland beast':'canine', 'Stalking beast':'cat', 'Winged beast':'bird',
    'Great herbivore':'elephant', Crawler:'beetle', 'Silk hunter':'spider', 'Scaled beast':'snake',
    'Water hunter':'fish', 'Ancient saurian':'saurian', 'Company fighter':'fighter', 'Giant kin':'giant',
    'Restless dead':'undead', 'Dragon kin':'dragon', Construct:'construct', Shapeshifter:'werebeast',
    'Fey and woodkin':'fey', Spirit:'fiend',
  };
  // Ordered overrides within a family; every hybrid and deep dweller has an explicit assignment.
  const routes = {
    'Burrow beast': [[/Rat|Shrew|Mole|Broodmother/,'rodent'],[/Porcupine|Hedgehog/,'quills']],
    'Woodland beast': [[/Bear/,'bear'],[/Boar|Warthog/,'boar'],[/Stag|Elk|Moose/,'deer'],[/Ram|Goat|Bison|Aurochs/,'bovid'],[/Horse|Mule/,'horse']],
    'Stalking beast': [[/Baboon|Ape|Gorilla/,'ape']], 'Winged beast': [[/Bat/,'bat']],
    'Great herbivore': [[/Rhino/,'rhino'],[/Hippopotamus/,'hippo'],[/Camel/,'camel'],[/Giraffe/,'giraffe']],
    Crawler: [[/Centipede|Millipede/,'centipede'],[/Scorpion/,'scorpion'],[/Tick/,'tick'],[/Leech|Grub/,'worm'],[/Ant/,'ant'],[/Bee|Wasp|Hornet/,'wasp'],[/Dragonfly|Fly|Mosquito/,'fly'],[/Mantis|Cricket/,'hopper']],
    'Scaled beast': [[/Crocodile|Alligator/,'croc'],[/Lizard/,'lizard'],[/Toad|Frog/,'frog'],[/Turtle/,'turtle']],
    'Water hunter': [[/Eel|Moray/,'eel'],[/Ray|Stingray/,'ray'],[/Crab|Crayfish/,'crab'],[/Octopus|Squid|Kraken/,'squid'],[/Whale|Narwhal/,'whale']],
    'Ancient saurian': [[/Sky Sail|Wingjaw/,'pterosaur'],[/Reef Paddler/,'plesiosaur']],
    'Company fighter': [[/War Toad/,'frog'],[/Lizardfolk|Deep Fisher/,'lizardfolk']],
    'Restless dead': [[/Shadow|Ghost|Wraith|Spectre|Banshee/,'ghost'],[/Lantern/,'orb'],[/Barrow Rider/,'rider']],
    'Enchanted beast': [[/Basilisk/,'lizard'],[/Cockatrice|Harpy/,'bird'],[/Chimera/,'chimera'],[/Manticore|Sphinx|Lamassu|Griffin|Hippogriff/,'wingedCat'],[/Pegasus|Unicorn/,'horse'],[/Owlbear/,'bear'],[/Displacer/,'cat'],[/Hound|Dog/,'canine'],[/Hydra/,'hydra'],[/Gorgon/,'bovid'],[/Satyr|Minotaur|Medusa|Siren/,'hybrid'],[/Centaur|Lamia/,'centaur'],[/Naga/,'naga']],
    'Deep dweller': [[/Rust Eater|Ceiling Fisher/,'rust'],[/Stone Borer|Purple Worm|Tunnel Maw|Brain Leech|Crystal Slug|Carrion/,'worm'],[/Piercer/,'piercer'],[/Lantern Eye/,'eye'],[/Thought Eater/,'rodent'],[/Mimic/,'mimic'],[/Cloak Bat/,'bat'],[/Lurker|Trapper/,'mantle'],[/Hook Horror/,'hook'],[/Moth/,'moth'],[/Fungus Hound/,'canine'],[/Cap|Mold/,'fungus'],[/Jelly|Pudding|Ooze|Cube|Slime/,'ooze']],
    'Dragon kin': [[/Turtle/,'turtle'],[/Lindworm/,'snake']],
    Spirit: [[/Elemental|Invisible Stalker/,'elemental'],[/Salamander/,'naga'],[/Djinn|Marid|Dao|Efreet/,'genie'],[/Hound/,'canine'],[/Nightmare/,'horse']],
    'Fey and woodkin': [[/Wisp/,'orb'],[/Treant|Mound|Vine/,'plant']],
    Shapeshifter: [[/Doppelganger|Skin Thief/,'changeling']],
  };
  const profiles = new Map(Monsters.list.map(m => {
    const rig = routes[m.kind]?.find(([pattern])=>pattern.test(m.name))?.[1] || families[m.kind];
    if (!rig) throw Error('Missing battlefield anatomy: '+m.name);
    return [m.name,{rig,name:m.name}];
  }));
  const leather='#76543d', ivory='#e8d9b1', steel='#aebec1', dark='#302d31';
  const palettes = [[/White|Ice Bear|Rime|Frost|Pegasus|Unicorn/,'#e2e4d6'],[/Silver|Mirror|Iron|Gorgon|Steel/,'#a9b5ba'],[/Black|Shadow|Death|Nightmare|Hell Hound|Panther/,'#4d4b53'],[/Red|Cinder|Fire|Ember|Rust Eater/,'#ba6348'],[/Blue|Storm/,'#5b8fb4'],[/Gold|Amber|Ochre/,'#d5b060'],[/Brass/,'#b8a46d'],[/Bronze/,'#9d9475'],[/Copper/,'#c38968'],[/Green|Marsh|Moss/,'#78916b']];
  // The same primitives and pose clock as the heroes; no external image assets.
  function draw(profile, tools) {
    const {rig:r,name:n}=profile, {g,form:F,oval:O,limb:L,paint,phase,stride,action,hit}=tools;
    const w=Math.sin(phase), a=action, s=stride, has=re=>re.test(n);
    const shade=(c,hi=-22,lo=-5)=>paint(c,'#454047',hi,lo);
    const eye=(x,y,c='#edce87')=>O(x,y,.9,.85,c);
    const wave=(i)=>Math.sin(phase+i);
    const col=base=>palettes.find(([re])=>has(re))?.[1] || base;
    const tail=(c,h=-10,tip=-15)=>F(c,[-5,h],[-14,h+2,-19,tip+w*2],[-16,h+7,-5,h+4]);
    function legs(pairs,width,c,hip=-10,spread=13,hoof=false) {
      for (const far of [true,false]) for(let i=0;i<pairs;i++) {
        const x=(pairs===1?0:i/(pairs-1)-.5)*spread+(far?2:-1), step=s*((i+Number(far))%2?1:-1);
        const y=-1-(far?2:0)-Math.max(step,0)*.6, toe=x+step+(far?2:-1);
        L(far?'#574e4b':c,width,[x,hip],[toe-1,hip*.5],[toe,y]);
        L(hoof?dark:c,hoof?2:width,[toe,y],[toe+2,y]);
      }
    }
    function wing(c,baseX=0,baseY=-15,membrane=false) {
      const lift=w*3+a*3;
      F(shade(c,-29,-12),[baseX+3,baseY],[baseX-2,baseY-13-lift,baseX-17,baseY-15-lift],
        [baseX-12,baseY-7],[baseX-14,baseY-6],[baseX-7,baseY-5,baseX-7,baseY-1],[baseX-3,baseY-4,baseX+3,baseY]);
      L(membrane?'#ad9281':c,.7,[baseX+1,baseY-1],[baseX-6,baseY-9-lift],[baseX-12,baseY-9-lift]);
    }
    const snout=(x,y,c,long=5)=>{
      F(shade(c,y-4,y+3),[x-4,y+2],[x-5,y-4,x-1,y-4.5],[x+2,y-5,x+3,y-2],
        [x+long+2,y-.4],[x+long+1,y+1.6],[x+2,y+3.2],[x-2,y+3.6,x-4,y+2]);
      O(x+long+1,y-.25,.72,.55,dark);eye(x+1.9,y-2.1);
    };
    const horn=(x,y,dx,dy)=>F(ivory,[x-1,y],[x+dx,y+dy],[x+2,y]);
    const ear=(x,y,c)=>F(c,[x-2,y],[x-2,y-5],[x+2,y-1]);
    const head=(x,y,c)=>{O(x,y,4,4.7,c);F(c,[x+2,y-1],[x+5,y+1],[x+2,y+2]);eye(x+2,y-1);};
    const feathers=(c)=>{ for(let i=0;i<3;i++)F(c,[-6+i*2,-12],[-16+i*2,-10+i],[-8+i*2,-8]); };
    const mammal=['rodent','mustelid','quills','canine','cat','bear','boar','deer','bovid','horse','rhino','hippo','elephant','camel','giraffe','wingedCat','chimera','centaur','rider'];
    g.translate(0,w*.5-Math.abs(s)*.14); g.rotate(a*.055);
    if (has(/^(Cellar Rat|Bat|Pixie|Sprite|Gnome|Halfling)/)) g.scale(.85,.85);
    else if (has(/^Giant |^Great |^Dire /)) g.scale(1.08,1.08);
    if (mammal.includes(r)) {
      const tall=['horse','deer','camel','giraffe','centaur','rider'].includes(r), small=['rodent','mustelid','quills'].includes(r);
      const bulky=['elephant','rhino','hippo','bear','bovid','boar'].includes(r);
      const c=col(r==='elephant'||r==='rhino'||r==='hippo'?'#a59b91':has(/Tiger|Lion|Giraffe|Camel|Sphinx/)?'#c39a5b':has(/Wolf|Badger|Mole|Rat/)?'#938981':'#ab8a67');
      const h=tall?-15:small?-7:-11, body=shade(c,h-8,h+5);
      // Haunch and hock bend opposite the foreleg. Offset the far pair so all four feet read in profile.
      for(const far of [true,false])for(const front of [false,true]) {
        const hip=(front?5:-6)+(far?-1.8:1), step=s*(far===front?1:-1), foot=hip+(far?2:-1)+step;
        const floor=(far?-2.6:-.8)-Math.max(0,step)*.48, bend=hip+(front?-.7:2.6)+step*.5;
        const thick=bulky?2.5:small?1.35:1.85, fur=far?'#645b52':c;
        F(shade(fur,h-2,floor),[hip-thick,h-1],[hip+thick,h-2],[bend+1.1,h*.52],[foot+.7,floor-1],
          [foot+2.4,floor-.9],[foot+2.8,floor],[foot-1,floor],[foot-1.3,h*.29],[bend-1.4,h*.56],[hip-thick,h+2]);
      }
      if (r==='rodent'||r==='mustelid'||r==='cat'||r==='canine'||r==='wingedCat') tail(r==='rodent'?'#bb9083':c,h,r==='cat'?-20:h-3);
      else if (tall) F(shade('#706153'),[-7,h-3],[-13,h-4,-13,-4],[-11,-6,-10,-2],[-9,-9,-7,h]);
      const rump=small?8.5:11, depth=bulky?7.2:small?4:5.5;
      F(body,[-rump,h+1],[-rump-1,h-depth,-6,h-depth],[0,h-depth+1,4,h-depth-1],
        [8,h-depth-3,9,h-2],[10,h+1,6,h+depth],[2,h+depth+1,0,h+depth-1],[-5,h+depth-2,-7,h+depth],[-rump,h+depth,-rump,h+1]);
      if(r==='bear')F(c,[1,h-depth],[4,h-10,7,h-6],[8,h-2],[5,h-1]);
      if (r==='quills') for(let i=0;i<9;i++)F('#d7bd97',[-10+i*1.6,h-2],[-13+i*1.6,h-9-(i%3)],[-7+i*1.6,h-3]);
      if (r==='camel') O(-3,h-4,4.6,5.2,body);
      if (r==='bovid'&&has(/Bison/)) O(4,h-4,6,7,body);
      if (r==='wingedCat'||r==='chimera'||has(/Pegasus/)) wing(r==='chimera'?'#a05644':ivory,-1,h-2,r==='chimera');
      if (r==='centaur'||r==='rider') {
        const bx=r==='rider'?0:6; O(bx,h-8,3.8,6,shade(r==='rider'?'#797781':'#bc9979'));
        head(bx+1,h-16,r==='rider'?ivory:'#c6a386');L(leather,2,[bx+1,h-10],[bx+5,h-6],[bx+8,h-9-a*3]);
        if(r==='centaur')return;
      }
      let y=h-(tall?7:bulky?3:1), x=8+a*2;
      if(r==='giraffe') {y=-30;L(c,4.5,[4,h],[8,y]);}
      else if(tall) L(c,5,[4,h],[x,y]);
      if(r==='elephant') {
        const wool=has(/Mammoth|Mastodon/),hide=wool?'#8b735f':c;
        if(wool)F(shade(hide),[-11,h],[-12,h-10,-5,h-8],[3,h-5,6,h-9],[8,h-6],[7,h+4],[4,h+1],[2,h+6],[0,h+3],[-4,h+6],[-5,h+3],[-10,h+4]);
        O(8,y,5.5,5.5,shade(hide,y-6,y+4));
        F(shade(hide,y-4,-1),[11,y-3],[15,y-3,15,-6],[15+w,-1,18,-5-a*2],[17,-.3,14,-1.5],[12,-2,12,-7],[10,y+3]);
        F(shade(hide,y-5,y+5),[8,y-4],[1,y-9,1,y-1],[1,y+3,5,y+5],[8,y+3,8,y-4]);
        F(ivory,[10,y+2],[16,-6,19,wool?-15:-11],[17,-6,11,y+4]); eye(11,y-2);return;
      }
      if(r==='wingedCat'&&has(/Griff/)){O(x,y-3,4.7,5,'#c6bba3');F('#dbb65f',[x+2,y-5],[x+8,y-3],[x+6,y],[x+4,y-2]);eye(x+2,y-5);return;}
      if(r==='wingedCat'){O(x,y-2,6,6,body);head(x+2,y-2,'#c5a483');return;}
      if(r==='chimera'){snout(0,-21,'#49454b');horn(-1,-24,-3,-5);snout(12,-24,'#ac6248');O(7,-16,5.6,5.8,'#9a724a');snout(8,-16,c);return;}
      if(r==='cat'&&has(/Lion/))O(x-1,y-1,6,6.6,shade('#946740'));
      if(r==='rhino'||r==='boar'||r==='hippo'){snout(x,y,c,6);if(r==='rhino')horn(x+5,y,2,-7);if(r==='boar')horn(x+5,y+2,3,-4);return;}
      if(r==='deer'||r==='bovid'||r==='giraffe') for(const side of [-1,1]) {
        const hx=x-1+side*1.6;
        if(r==='deer'){L(ivory,1.2,[hx,y-2],[hx-2,y-6],[hx-3+side*2,y-10]);L(ivory,1,[hx-2,y-6],[hx+side*3,y-9]);}
        else horn(hx,y-2,side*(r==='bovid'?6:1),r==='giraffe'?-5:-4);
      }
      if(r==='canine'&&has(/Death Dog/))snout(x-4,y-5,c);
      if(r==='rodent'||r==='bear') O(x-2,y-3.5,r==='bear'?1.9:2.4,2,r==='rodent'?'#bd9c91':c);
      else ear(x-1,y-2,c);
      snout(x,y,c,tall||r==='canine'?5:r==='bear'?2.5:3.5);
      if (has(/Horse|Pegasus|Unicorn|Nightmare/))F(shade('#827264'),[x-2,y-3],[x-4,y-4],[1,h-6],[-1,h-2],[2,h-4],[3,h-3]);
      if (has(/Sabre/))horn(x+3,y+2,.6,4);
      if (has(/Lynx/))horn(x-2,y-5,-1,-2);
      if (has(/Gorgon Bull/))for(let i=0;i<4;i++)F(steel,[-9+i*4,h-5],[-5+i*4,h-4],[-6+i*4,h+1],[-8+i*4,h+2]);
      if(has(/Unicorn/))horn(x+2,y-3,6,-8);
      if(has(/Badger/))L(ivory,1.6,[x-2,y-3],[x+3,y]);
      if(has(/Tiger/))for(let i=0;i<6;i++)F('#4c3f35',[-8+i*2.6,h-4-i%2],[-6.5+i*2.6,h-4],[-7.5+i*2.6,h+.6-i%3]);
      else if(has(/Giraffe|Leopard|Cheetah|Hyena/))for(let i=0;i<10;i++)O(-7+i%5*2.7,h-2+(i>4?2.7:0)+i%2,has(/Giraffe/)?1.4:.85,1.1,'#66513c',.25);
      if(has(/Nightmare/))for(const xx of [-7,6])F('#e58d41',[xx-2,-1],[xx-1,-6-w],[xx+2,-1]);
      if(has(/Fungus Hound/))for(const xx of [-5,0]){L(ivory,.9,[xx,h-4],[xx,h-8]);O(xx,h-8,2,1.2,'#c99473');}
      return;
    }
    if(['fish','whale','ray','eel','squid','plesiosaur'].includes(r)) {
      const c=col(has(/Killer Whale/)?'#49525a':r==='squid'?'#af8179':'#829aa1');
      g.translate(0,w*1.3-2);
      if(r==='eel'){L(c,4.5,[-16,-6+w*2],[-10,-11],[-4,-12+w],[4,-7],[10,-8]);snout(12,-9,c,3);return;}
      if(r==='ray'){L(c,1.5,[-2,-9],[-10,-8],[-19,-5+w*2]);F(shade(c),[12,-10],[2,-17,-8,-21-w*2],[-5,-12],[-11,-4+w*2],[0,-5,12,-10]);eye(8,-11);return;}
      if(r==='squid'){for(let i=0;i<8;i++){const t=i*.65;L(c,1.5,[4,-10+i*.35],[8+i*.5,-5-i*.7],[11+i*.6,-4+wave(t)*3-i*.65],[13+i*.65+a*2,-7+wave(t+1)*3-i*.65]);}
        O(-3,-12,has(/Octopus|Kraken/)?7:10,5.8,shade(c),.18);eye(4,-12);return;}
      if(r==='plesiosaur'){O(-3,-10,9,4.6,shade(c));L(c,3.5,[3,-11],[6,-20],[11,-22]);snout(12,-22,c);}
      else {
        const whale=r==='whale', shark=has(/Shark/), nose=shark?16:13;
        F(shade(c,-18,-6),[-14,-11],[-5,-13,-3,-16],[7,-20,whale?12:10,-15],[nose,-13,nose,-11],
          [13,-11,12,-10],[7,-4,1,-7],[-5,-8,-14,-11]);
        F('#c5c9bb',[-7,-10],[1,-7,6,-9],[12,-12,nose,-11],[9,-6,3,-6.7],[-3,-7,-7,-10]);
        if(shark||has(/Swordfish|Killer Whale/))F(c,[-6,-15],[-3,-17,-3,whale?-27:-22],[1,-17,3,-16]);
        if(has(/Killer Whale/))O(6,-14,2.6,1.25,'#e4e5d9',-.35);
        if(shark)for(let i=0;i<3;i++)L('#687779',.45,[5-i*1.3,-13],[4.5-i*1.3,-11]);
        if(has(/Swordfish|Narwhal/))horn(10,-12,11,-2); eye(9,-13);
      }
      if(r==='whale')F(c,[-11,-11],[-16,-14,-20,-14+w],[-17,-11],[-20,-7+w],[-13,-8,-11,-11]);
      else F(c,[-12,-11],[-19,-18+w],[-16,-10],[-18,-5+w],[-12,-10]);
      F(c,[2,-10],[-3,-3+w],[5,-8]);return;
    }
    if(['snake','naga','worm','centipede','hydra'].includes(r)) {
      const c=col(has(/Purple/)?'#9a729d':r==='worm'?'#a1887a':r==='centipede'?'#aa794a':'#889772');
      if(r==='hydra') {legs(2,2.6,c);tail(c);O(-3,-9,9,5,shade(c));
        for(let i=0;i<5;i++){const x=-10+i*5.6,y=-18-(i%3)*4+wave(i);L(c,2.5,[2,-10],[x-2,-14-i%2*3],[x,y]);snout(x+1,y,c,2);}return;}
      if(r==='naga'||r==='snake'){O(-4,-4,10,3.3,shade(c));O(1,-7,8,3.2,c);L(c,3.9,[3,-8],[7,-11],[5,-16],[8+a*2,-20]);
        if(has(/Lindworm|Salamander/))for(const k of [-1,1])L(c,1.7,[5,-13],[5+k*4,-9],[7+k*4,-7]);
        if(has(/Cobra/))O(7,-17,4,5.5,c);if(r==='naga')head(9,-21,'#baa282');else snout(9,-20,c,2);return;}
      for(let i=0;i<10;i++){const x=-14+i*2.7,y=-5-i*i*.105+wave(i*.5);if(r==='centipede')for(const k of [-1,1])L('#cb995e',1,[x,y],[x+k*1.5,y+2],[x+k*2+s*.3,y+4]);O(x,y,3,3.2,shade(c));}
      if(has(/Borer|Worm|Maw/)){O(12,-14,4,4,dark);for(let i=0;i<4;i++)horn(10+i*1.3,-17,0,2);}
      else if(has(/Slug/)){for(const h of [8,12])L(c,1.1,[h,-13],[h+2,-18+w]);}return;
    }
    if(['spider','tick','beetle','ant','wasp','fly','hopper','scorpion','crab','rust','moth'].includes(r)) {
      const spider=r==='spider'||r==='tick', crab=r==='crab', flying=['wasp','fly','moth'].includes(r);
      const c=col(spider?has(/Glass|Phase/)?'#b9bbbb':'#71635e':crab||r==='scorpion'?'#ac8062':r==='hopper'?'#829967':'#917c59');
      if(flying)g.translate(0,-3+w);
      const count=spider||crab||r==='scorpion'?4:3;
      for(const far of [true,false])for(let i=0;i<count;i++){
        const foot=-15+i*8+(far?3:0),joint=-10+i*6;
        L(far?'#5f5651':c,spider?1.1:1.4,[-2+i*1.7,-9],[joint,-13-i%2],[foot+s*(i%2?.5:-.5),far?-4:-1]);}
      if(r==='scorpion'){L(c,3.1,[-7,-8],[-14,-12],[-15,-19],[-11,-23],[-7,-22]);F('#d8bc8c',[-9,-23],[-5,-21],[-6,-17]);}
      if(r==='rust'){tail(c,-10,-21);O(-18,-20,2.5,3,c);}
      if(has(/Crayfish/)){for(let i=0;i<5;i++)O(-13+i*1.8,-9,2.4,2+i*.4,c);F(c,[-13,-9],[-18,-13],[-19,-8],[-17,-5]);}
      O(-4,-10,spider?7:crab?9:6.5,crab?4.5:5.6,shade(c,-16,-5)); O(4,-10,crab?4:3.6,3.6,shade(c,-14,-6));
      if(spider){for(const k of [-1,1]){F('#af9983',[6,-10+k],[10,-8+k],[8,-6+k],[8,-8+k]);eye(6,-11+k*.8,'#bba993');}}
      if(r==='beetle')L('#b1a17a',.7,[-10,-12],[-6,-14],[0,-12]);
      if(r==='moth'){for(const side of [-1,1])F('#9c897b',[0,-12],[side*14,-23-w*3],[side*10,-7],[0,-12]);}
      else if(flying){for(const dx of [-5,4])O(dx,-17-w*2,5.5,2.3,'rgba(205,225,220,.8)',-.75);if(r==='wasp')for(let i=0;i<3;i++)L('#d6ad50',1.6,[-9+i*3,-13],[-8+i*3,-7]);}
      if(crab||r==='scorpion'){for(const k of [-1,1]){L(c,2.5,[4,-9],[9+k*2,-8+k*4],[13+k,-10+k*5]);F(c,[10+k,-10+k*5],[16,-13+k*5],[14,-10+k*5],[17,-10+k*5],[12,-7+k*5]);}}
      else if(r==='rust'||r==='ant'||r==='beetle'){for(const k of [-1,1])L(c,1,[5,-12],[8,-16+k*2],[r==='rust'?19:13,-14+k*3+w]);}
      if(has(/Stag Beetle|Rhinoceros Beetle/))horn(6,-12,6,-6);
      if(has(/Fire Beetle/))for(const [x,y] of [[4,-13],[6,-12],[-9,-11]])O(x,y,1.4,1.2,'#ff7954');
      if(has(/Mosquito/))L(c,.8,[6,-10],[15,-7]); if(has(/Trapdoor|Widow/))O(-5,-11,1.8,1.2,'#b85a47');
      if(r==='hopper'){L(c,2.5,[-5,-9],[-11,-15],[-13,-3]);if(has(/Mantis/))L(c,1.8,[4,-10],[9,-18],[10,-12]);}return;
    }
    if(['bird','bat','pterosaur','frog','croc','turtle','lizard','dragon','saurian'].includes(r)) {
      const c=col(r==='bat'?'#85757a':r==='bird'?has(/Raven/)?'#414852':'#a7967d':'#8d9b77');
      if(r==='bat'||r==='bird'||r==='pterosaur') {
        g.translate(0,-5+w*1.5); O(0,-9,5.6,4.5,shade(c));if(r==='bird')feathers(c);
        for(const side of [-1,1]){g.save();g.scale(side,1);wing(c,0,-10,r!=='bird');g.restore();}
        O(3,-13,3.5,3.7,c);if(r==='bat'){ear(1,-15,c);ear(5,-15,c);}else F('#c5a15f',[5,-14],[r==='pterosaur'?15:10,-13],[7,-11]);
        eye(4,-14);
        if(has(/Owl/)){O(3,-14,4.6,4.3,'#bca889');for(const k of [-1,1]){O(3+k*1.7,-14.5,1.4,1.5,'#dbb563');eye(3+k*1.7,-14.5,dark);}F(ivory,[2,-13],[4,-13],[3,-11]);}
        if(has(/Vulture|Condor/)){L('#bd9990',2.7,[2,-12],[5,-17]);O(6,-17,2.7,2.2,'#bb938c');F(ivory,[7,-18],[11,-17],[10,-15]);}
        if(has(/Harpy/))head(4,-16,'#c49e81');return;
      }
      if(r==='frog'){O(-6,-5,6,3.8,shade(c));L(c,2,[-3,-6],[-9,-1],[-2,-1]);O(0,-8,8,5,c);O(6,-10,5,3.3,c);O(7,-13,2,2,'#c4bb85');eye(7,-13);L(c,1.8,[5,-7],[8,-2],[11,-2]);return;}
      const biped=r==='saurian'&&has(/Thunderjaw|Sickleclaw|Fisher/)||has(/Wyvern/);
      legs(biped?1:2,r==='saurian'?3:2.3,c);tail(c,-11,has(/Wyvern/)?-23:-13);
      if(has(/Wyvern/))horn(-18,-22,4,2);
      O(-2,-11,10,5.8,shade(c));
      if(r==='turtle'){F(shade('#8c966d'),[-12,-9],[-10,-25,0,-20],[6,-19,8,-10],[0,-7,-12,-9]);
        for(let i=0;i<3;i++)L('#797e62',.65,[-8+i*4,-12],[-7+i*4,-16],[-4+i*4,-18]);
        snout(10,-11,c,has(/Dragon/)?5:2);if(has(/Dragon/)){horn(8,-13,-4,-5);tail(c,-10,-15);}return;}
      if(has(/^Drake$/)){F(c,[2,-13],[-3,-21,-8,-20],[-6,-14],[-3,-14]);}
      if(r==='dragon'&&!has(/Drake/)){
        const tip=-28-w*2;
        F(shade(c,tip,-12),[2,-14],[-3,-21,-6,tip],[-11,tip-4,-17,tip-4],[-13,tip],[-17,-16],[-12,-19,-10,-14],[-5,-17,-4,-11]);
        L(c,.85,[2,-14],[-6,tip],[-15,tip-3]);L(c,.65,[-6,tip],[-10,-15]);
      }
      if(r==='saurian'&&has(/Plateback|Clubtail/))for(let i=0;i<6;i++)F(c,[-10+i*3,-14],[-10+i*3,-21+i%2*2],[-7+i*3,-14]);
      const y=r==='dragon'||has(/Longneck/)?-24:biped?-18:-12;
      if(y < -13)L(c,4,[4,-12],[7,-17],[9,y]);
      snout(10,y,c,r==='croc'?8:biped||r==='dragon'?5:3);if(r==='dragon'||has(/Threehorn|Horned Lizard/))horn(9,y-2,-3,-5);
      if(r==='dragon'){for(let i=0;i<3;i++)F(c,[-10+i*3,-15],[-12+i*3,-19+i*.5],[-7+i*3,-15]);horn(14,y+1,0,1.8);}
      if(r==='croc')for(let i=0;i<5;i++)F('#aaad80',[-12+i*4,-13],[-11+i*4,-16],[-9+i*4,-13]);
      if(has(/Threehorn/))horn(13,y-1,5,-4);if(has(/Clubtail/))O(-17,-13,3.2,2.3,c);
      if(has(/Gold Dragon/))L('#d1b563',.8,[13,y+1],[16,y+4],[19,y+3]);return;
    }
    return drawOther(profile,tools,{eye,head,horn,snout,legs,wing,ear,shade,col,tail});
  }
  function drawOther({rig:r,name:n},{g,form:F,oval:O,limb:L,phase,stride:s,action:a},{eye,head,horn,snout,legs,wing,ear,shade,col,tail}) {
    const w=Math.sin(phase), has=re=>re.test(n);
    if(r==='eye'||r==='orb') {
      g.translate(0,-5+w*2);const c=r==='eye'?'#b08c76':'#c5ded0';O(0,-13,r==='eye'?8:4,r==='eye'?8:5,shade(c));
      if(r==='eye'){for(let i=0;i<8;i++){const t=i*.49-3.25,ex=12*Math.cos(t),ey=-13+13*Math.sin(t)+Math.sin(phase+i);
        L(c,1.3,[ex*.5,-15],[ex*.8,ey+1],[ex,ey]);O(ex,ey,1.5,1.5,'#c6c58b');}O(2,-14,4,2.6,ivory);O(3,-14,1.3,2,dark);}
      else {O(-.5,-14,2,3,'#e7f9e1');if(has(/Lantern/)){L(steel,1,[-4,-18],[-3,-21],[3,-21],[4,-18]);L(steel,1.2,[-4,-9],[4,-9]);}}return;
    }
    if(r==='fungus'||r==='ooze'||r==='mantle'||r==='piercer'||r==='mimic') {
      if(r==='mimic'){F('#956e51',[-10,-13],[9,-13],[9,-2],[-10,-2]);F(dark,[-10,-13],[-9,-17-a*3],[10,-20-a*3],[9,-13]);
        F('#ad875e',[-11,-16-a*3],[-8,-21-a*3],[8,-22-a*3],[11,-18-a*3]);for(let i=0;i<5;i++)horn(-7+i*3,-16-a*2,0,3);L('#be8578',2.2,[3,-14],[10,-11],[14+a*3,-13]);}
      else if(r==='piercer') F(shade('#a29b8d'),[-6,-25],[-1,-29],[6,-24],[4,-13],[-1,-3],[-4,-17]);
      else if(r==='fungus'&&has(/Cap/)){F('#d3c2a3',[-4,-1],[-2,-15],[2,-16],[4,-1]);F(shade('#b08d85'),[-12,-14],[-6,-30,4,-23],[9,-21,12,-15],[3,-10,-12,-14]);}
      else if(r==='mantle'){F(shade('#8c8476'),[-16,-2],[-12,-8-w,-6,-7],[0,-3,7,-10-w],[13,-12,16,-6],[8,0,-16,-2]);if(has(/Root/))for(let i=0;i<5;i++)L('#aa9271',1,[-9+i*4,-3],[-12+i*5,-8-w]);}
      else {const c=col(has(/Violet/)?'#a17bb4':has(/Grey/)?'#9a9891':'#899569');F(shade(c),[-15,-1],[-16,-5,-9,-6],[-4,-18-w,2,-12-a*3],[7,-15,10,-6],[18,-3,13,-1],[0,2,-15,-1]);O(-3,-10,2,1,c);}
      return;
    }
    if(r==='elemental'||r==='ghost'||r==='genie') {
      const fire=has(/Fire|Efreet/),earth=has(/Earth|Dao/),air=has(/Air|Djinn|Invisible/),water=has(/Water|Marid/);
      const c=fire?'#f09544':earth?'#ae9778':air?'#c6d7d9':water?'#75b5be':has(/Shadow/)?'#605e73':'#acc5bc';
      if(earth&&r==='elemental'){for(const [x,y,rx,ry] of [[-4,-4,4,4],[5,-4,4,4],[0,-13,8,7],[-8,-14,4,5],[9,-15-a*2,4,6],[1,-23,5,4]])
        F(shade(c,y-ry,y+ry),[x-rx,y-ry*.5],[x-1,y-ry],[x+rx,y-ry*.7],[x+rx*.9,y+ry*.6],[x-1,y+ry],[x-rx,y+2]);
        L(dark,.9,[-1,-24],[3,-24.5]);return;}
      g.translate(0,w-2);
      if(fire&&r==='elemental'){F(shade(c),[-9,-2],[-12,-12,-5,-17+w],[-5,-11],[-2,-20,2,-29-w],[2,-18,6,-15],[8,-20],[14,-7,8,-2],[1,1,-9,-2]);F('#f7cd70',[-4,-3],[-4,-12,1,-17],[1,-9,5,-7],[5,-2,-4,-3]);}
      else if((air||water)&&r==='elemental'){for(let i=0;i<5;i++){const width=water?5+i*.6:3+i*1.7;O(Math.sin(phase+i*.7)*2,-4-i*4,width,2.5,c,-.15);}if(water)F(c,[-6,-18],[-1,-29,9,-24],[5,-25,6,-20],[0,-17]);}
      else {F(shade(c),[-7,-18],[-7,-26,1,-26],[8,-25,7,-14],[10,-8,12,-7],[7,-5,4,-11],[4,-3,-6,0],[-1,-7,-8,-4],[-5,-12,-7,-18]);
        if(r==='genie'){head(1,-25,c);O(0,-29,4,2,'#d2ba80');L(c,3.3,[-5,-18],[-8,-12],[4,-16]);}else{O(1,-21,3.5,4,'#485360');eye(2,-22);}}
      return;
    }
    if(r==='plant') {
      if(has(/Vine/)){for(let i=0;i<6;i++){const x=i*4-10;L('#7a9269',2,[0,-2],[x,-6],[x+3,-14+i%3],[x+Math.sin(phase+i)*3,-19+i%2*6]);O(x+2,-14+i%3,2.3,1.3,'#97a875',-.6);}return;}
      if(has(/Mound/)){legs(1,4.3,'#626a4c',-10);for(let i=0;i<12;i++){const x=Math.sin(i*2.3)*6,y=-5-i*1.6;O(x,y,5,3.5,shade(i%2?'#818965':'#766d54'));L('#959373',.7,[x-2,y],[x-3,y+4]);}return;}
      legs(1,4.3,'#887256',-13);F(shade('#947859'),[-5,-3],[-4,-17],[-6,-24],[2,-23],[5,-12],[7,-3],[2,-6]);
      for(const k of [-1,1]){L('#8b795d',2.8,[0,-16],[k*7,-19],[k*12,-24+w]);L('#8b795d',1.3,[k*8,-20],[k*7,-26]);O(k*9,-25,5.7,3.6,shade('#88a173'));}
      O(0,-26,7,4.5,shade('#799268'));eye(2,-20);return;
    }
    // Upright models: build the body from its species' proportions before dressing it.
    const ape=r==='ape',construct=r==='construct',giant=r==='giant',undead=r==='undead',were=r==='werebeast';
    const small=has(/Goblin|Brownie|Leprechaun|Gnome|Halfling|Pixie|Sprite|Imp|Quasit/)&&!has(/Hobgoblin/);
    const tank=giant||construct||ape||r==='hook'||has(/Ogre|Bugbear|Minotaur|Werebear/);
    if(small)g.scale(.78,.8);if(tank)g.scale(1.15,1.06);
    const bones=has(/Skeleton|Lich|Bone Colossus/), mummy=has(/Mummy/), bull=has(/Minotaur|Wereboar/);
    const undeadColor=bones?ivory:mummy?'#b7ad91':has(/Vampire/)?'#c6bfb6':'#929888';
    const skin=col(undead?undeadColor:construct?has(/Clay/)?'#b58165':has(/Flesh/)?'#aa948d':'#a3a39d':ape?'#867361':r==='fiend'?'#9a655c':
      r==='changeling'?'#afaaa6':has(/Gnoll/)?'#929686':has(/Bugbear/)?'#bfaa74':has(/Goblin|Hobgoblin/)?'#b78461':has(/Orc|Troll|Hag/)?'#95a078':has(/Minotaur|Were/)?'#a18565':
      r==='fey'?'#a1b28c':r==='lizardfolk'?'#879678':'#bda187');
    const armored=construct||has(/Knight|King|Captain|Marshal|Mercenary|Hobgoblin/), robed=has(/Mage|Magus|Priest|Bonecaller|Lich|Witch|Queen|Hag|Medusa|Dryad/);
    const coat=armored?steel:robed?'#837087':r==='fey'?'#798f69':r==='fighter'?has(/Pirate|Corsair/)?'#916159':has(/Scout|Hunter|Waylayer/)?'#69795b':'#816a58':skin;
    const hip=-11, shoulder=tank?-21:-19, hx=ape?4:1, hy=ape?-22:-25;
    if(has(/Pixie|Sprite|Imp|Quasit|Fiend|Fury|Tyrant|Balefire Prince/)){wing(r==='fey'?'#b1cebc':'#ae796e',-1,-16,r!=='fey');}
    if(were||r==='lizardfolk'||r==='fiend')tail(skin,-10,-15);
    for(const k of [-1,1]){const toe=k*3.5+s*k;L(skin,bones?1.6:tank?4:2.6,[k*2,hip],[toe-1,-6],[toe,-1-Math.max(0,s*k)*.4],[toe+2,-1]);}
    if(robed||has(/Vampire|Knight/))F(shade(coat),[-4,-21],[-9,-6-w],[-5,-7],[0,-4],[5,-7],[3,-20]);
    if(bones){L(ivory,1.3,[0,-22],[0,-10]);for(let i=0;i<4;i++)L(ivory,1,[-4+i*.4,-19+i*2],[1,-18+i*2],[4-i*.4,-20+i*2]);}
    else if(construct){F(shade(skin),[-7,-22],[6,-22],[5,-13],[1,-10],[-5,-12]);O(-6,-21,3.6,3.6,skin);}
    else O(0,shoulder+4,tank?6.7:4.7,tank?7:6,shade(coat),ape?-.23:-.08);
    if(has(/Mummy/))for(let i=0;i<4;i++)L('#e1cfac',1,[-4,-19+i*2],[4,-17+i*2]);
    if(r==='fighter'&&!robed){
      F(shade(coat),[-4,-20],[4,-20],[5,-11],[6,-8],[-4,-8],[-3,-12]);
      L(leather,1.2,[-3,-20],[4,-12]);L('#605141',1.4,[-4,-12],[4,-12]);
    }
    if(has(/Gnoll|Bugbear/))F(has(/Gnoll/)?'#a0936e':'#9f6e4d',[-2,hy-3],[-6,hy-4],[-5,hy],[-8,hy+3],[-5,hy+3],[-7,-16],[-2,-19]);
    if(mummy||bones){O(hx,hy,4.3,4.8,skin);O(hx+2,hy-.7,1.45,1.4,dark);L(dark,.7,[hx+1,hy+2],[hx+4,hy+2]);}
    else if(were||bull||has(/Gnoll|Bugbear|Orc|Lizardfolk/)){snout(hx,hy,skin,has(/Orc/)?2:4);ear(hx-1,hy-2,skin);if(has(/Orc|Wereboar/))horn(hx+4,hy+2,1,-3);}
    else head(hx,hy,skin);
    if(ape)O(hx+2,hy+1,3,2,'#b09b85');
    if(has(/Troll/)){
      F(skin,[3,hy-1],[8,hy+1],[6,hy+3],[3,hy+1]);eye(2,hy-1,dark);
      for(let i=0;i<5;i++)L('#465447',.85,[-3+i,hy-3],[-4+i,hy-7+i%2],[-2+i+w,hy-8+i%3]);
    }
    if(construct){
      if(has(/Flesh/)){L('#745754',.7,[-4,-20],[3,-13]);for(let i=0;i<4;i++)L('#a28b7c',.65,[-4+i*1.7,-19+i*1.6],[-2+i*1.7,-21+i*1.6]);}
      else {F(shade(skin),[-4,hy-4],[4,hy-4],[5,hy+1],[3,hy+3],[-4,hy+3]);L(dark,1.2,[-2,hy-1],[3,hy-1]);
        if(has(/Bell/))F(shade('#a68b65'),[-4,hy-2],[-4,hy-9,1,hy-9],[5,hy-8,5,hy-2],[7,hy],[-6,hy]);}
    }
    if(has(/Hollow Warden/)){
      F('#353b37',[-4,-20],[4,-20],[3,-12],[-3,-12]);
      F('#ecb45d',[-1,-13],[-2,-15,0,-17+w],[2,-15,1,-13]);
      for(let i=0;i<3;i++)L(steel,.7,[-4,-19+i*2],[-1,-18+i*2],[4,-19+i*2]);
    }
    if(has(/Iron King/)){L('#a89778',.8,[-4,-19],[0,-16],[4,-18]);for(let i=0;i<3;i++)L('#bba577',.8,[-2+i*2,-17],[-2+i*2,-14],[-1+i*2,-14]);}
    if(has(/Wererat/)){O(-2,hy-3,2.4,2.4,'#c29789');F('#a04f41',[-4,-21],[4,-21],[-2,-18],[-7,-13]);}
    if(has(/Weretiger/))for(let i=0;i<3;i++)F('#504037',[-4,-19+i*2],[-1,-18+i*2],[-4,-17+i*2]);
    if(has(/Vampire/)){F('#783d42',[-3,hy+5],[-8,hy],[-5,-16]);horn(4,hy+1,.3,2);}
    if(has(/Zombie|Ghoul|Ghast|Wight|Revenant/)){
      F('#686759',[-4,-19],[1,-17],[4,-19],[3,-12],[5,-8],[0,-10],[-2,-7],[-5,-9]);eye(2,hy-1,has(/Revenant/)?'#fa9356':'#ced3ab');
    }
    if(has(/Ettin/))head(-5,hy+1,skin);
    if(has(/Cyclops/)){O(hx+1,hy-1,2,1.8,ivory);O(hx+1,hy-1,.9,1,dark);}
    if(bull||has(/Satyr|Fiend|Imp|Tyrant/))for(const k of [-1,1])horn(hx+k*2,hy-3,k*3,-5);
    if(has(/Medusa/))for(let i=0;i<6;i++){const dx=i*1.7-4;L('#8c9a6e',1.2,[hx,hy-3],[dx,hy-7],[dx+Math.sin(phase+i)*2,hy-9+i%2*3]);}
    if(has(/Elf|Goblin|Pixie|Sprite/))F(skin,[hx-2,hy],[hx-7,hy-3],[hx-2,hy+2]);
    if(armored&&!construct){F(shade(steel),[-4,hy],[-4,hy-6,2,hy-5],[6,hy-4],[6,hy-1]);if(has(/King/))for(let i=0;i<3;i++)horn(-2+i*2,hy-4,0,-3);}
    if(has(/Dwarf|Gnome|Leprechaun/))F(leather,[-3,hy],[4,hy+1],[2,hy+8],[-2,hy+5]);
    if(robed&&!has(/Medusa/))F(coat,[-4,hy+2],[-6,hy-5,1,hy-6],[5,hy-4],[2,hy-3]);
    for(const k of [-1,1]){const xx=k*(tank?7:5)+(k===1?a*4:0),yy=(ape||has(/Troll/)?-5:shoulder+7)-(k===1?a*5:0);
      L(skin,bones?1.4:tank?3.8:2.3,[k*3,shoulder],[xx,shoulder+3],[xx+2,yy]);
      if(r==='hook')F(ivory,[xx,yy],[xx+3,yy-2],[xx+4,yy+4],[xx+1,yy+2]);}
    if(has(/Witch Queen/))for(let i=0;i<5;i++)F('#ad926b',[-4+i*2,hy-4],[-5+i*2,hy-8-i%2*2],[-2+i*2,hy-4]);
    const hand=7+a*4, y=shoulder+7-a*5;
    if(has(/Standard Bearer/)){L(leather,1.5,[-6,-2],[-8,-33]);F('#92705b',[-8,-32],[-16,-32+w],[-14,-29],[-17,-26],[-8,-27]);}
    if(has(/Chain Fiend/))for(let i=0;i<7;i++)O(hand+1+i, y+i*.65,1.1,.8,steel,i*.5);
    if(robed){L(leather,1.5,[hand-2,y+10],[hand+2,y-12]);O(hand+2,y-12,1.8,2,'#aeb6cf');}
    else if(has(/Bowman|Waylayer|Scout/)){F(leather,[hand,y-8],[hand+9,y,hand,y+8],[hand+5,y,hand,y-8]);L(ivory,.6,[hand,y-8],[hand,y+8]);}
    else if((r==='fighter'||giant||armored)&&!construct){L(leather,1.7,[hand,y+2],[hand+1,y-3]);if(giant)O(hand+3,y-7,2.6,5,leather,.4);else F(steel,[hand,y-2],[hand+2,y-2],[hand+5,y-11]);}
  }
  return { get: name=>profiles.get(name), draw };
})();

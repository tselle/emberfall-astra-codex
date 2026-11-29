# Emberfall · The Emberwild Saga

A self-contained, party-based fantasy RPG with first-person exploration, overland travel and turn-based isometric combat. Open **index.html** to play. The game uses ordinary JavaScript, one stylesheet and Canvas2D. All artwork is drawn locally in code. There are no downloads, runtime dependencies or build steps.

## Getting started

Your six adventurers begin in Thornwick. Choose **Town square → Warden’s hall** to accept the two commissions. Return to the square or walk to the north gate to reach the wilderness. Only the town and its nearby roads are charted at first. Travel reveals the surrounding terrain and marks discovered sites, including the dungeon entrance, on your map.

The opening company is ready for play. **Game menu → Create company** lets you roll characters, choose a race, eligible class and alignment, and specialize a fighter. You can embark with one to six adventurers. **Campaign** lets you bring the same company to another adventure or start a fresh one at its suggested level.

## Controls

| Action | Keyboard |
| --- | --- |
| Forward / backward | W / S or ↑ / ↓ |
| Turn left / right | A / D or ← / → |
| Sidestep | Q / E |
| Interact, visit a site or use stairs | Enter |
| Search / listen | F / L |
| Camp / inventory | R / I |
| Map / journal / bestiary | M / J / B |
| Campaign / field guide | C / ? |
| Character sheets | 1–6 |
| Open game menu | Esc |
| Close panel (except while editing a field) | Tab |

The **⚙ Adventure and view options** button in the upper-right of the exploration scene opens a drawer with the adventure name, clock, gold, and Game menu. It overlays the scene rather than adding a header row. Use its checkboxes to show or hide scene labels, compass, area map, expedition log, company, commands, and reference buttons. Preferences stay in this browser independently of campaign saves. On narrow or short screens, **Interact** sits below the scene so it won’t cover the artwork.

**Move** toggles the translucent movement pad in the lower-left corner of the scene. Its arrow-only layout is **← ↑ →** for sidestep and forward, above **↶ ↓ ↷** for turning and backing up. The pad starts open on touch devices. You can also swipe the scene to move or turn. At the start of combat, the first characters in roster order occupy the forwardmost available squares in the direction the party was facing. Each rank fills from the party’s left to its right. This changes field positions, not initiative. In combat, select an action and a square on the field. Full-body figurines face their opponents, stride between squares, and react to attacks. **Battle animations** toggles both idle motion and action playback; reduced-motion preferences start them off. **Attack close-up** is an optional panel beside the combatants that magnifies the attacker, target, and effects without replacing the battlefield. With animations off it shows a still of the last attack. Enable **Death sequences** for an extra beat after a finishing blow: bodies stagger and fall, constructs scatter fragments, and spirits dissolve into drifting lights. Downed companions collapse rather than vanish. The option starts off and only plays when battle animations are enabled. Preview it in the model gallery under **Defeat sequence**. **Wait until round end** moves the current character behind the remaining combatants once per round. They keep their action and any movement they haven’t spent. **End turn** gives up that opportunity instead. Named target buttons provide another way to choose a creature. **Auto-fight** resolves the encounter for the company. When not casting, an automated Mage uses a missile weapon from either equipped slot, steps clear of adjacent foes before firing if possible, and never rushes into melee with it. Press **8** for **Auto this turn** to automate one combatant’s turn. **Turn undead**, when available, uses **9 then 2**. Cycle Auto spells through Yes (cast automatically), No (save prepared spells), and Ask (approve or skip each proposed cast).

### Missile rate of fire

One attack action fires a volley at the selected target. Shortbows, longbows, and throwing knives roll **2 shots per round**; slings, hatchets, javelins, and light crossbows roll **1**. A heavy crossbow starts loaded and fires **once every 2 rounds**: firing in round 3 makes it ready again in round 5. You can move, switch weapons, or take another action while it reloads. Each shot rolls independently, even after a miss; the volley stops if the target falls. Enchanted versions use the same rates. The level 7 warrior follow-up applies only to melee. Monster abilities such as quills, spit, and breath are not equipment and are unchanged.

Source: AD&D 1e *Players Handbook*, p. 38, hurled weapons and missiles (RAG `phb:p0039:p0039-table02:full`); throwing knives use the dagger rate and hatchets the hand axe rate.

### Melee flanks and rear attacks

Inspect a combatant to see its compass facing. Moving turns it toward its last step; striking, casting, or using a breath attack turns it toward the target. On the eight-direction grid, the front three directions use normal AC. Either side flank ignores the defender’s equipped shield; either rear diagonal also ignores Dexterity protection. Directly behind ignores both and grants **+2 to hit**. There is no flat side-flank bonus against an unshielded foe. Monsters use their listed AC without invented shield or Dexterity modifiers. These positional adjustments apply to melee, not missiles or spells. A qualifying Thief backstab uses **+4 instead of +2**, not both.

Source: AD&D 1e *Dungeon Masters Guide*, p. 70, “Special Types of Attacks” (RAG `dmg:p0071:page-text:01`); *Players Handbook*, p. 27, back stabbing (`phb:p0028:character-classes-thief:02`).

## Company and campaign

- Six races and six classes use six ability scores, descending armour class, THAC0, five saving throws, class experience tables and advancement through level 20. Eligible characters receive a prime-requisite experience bonus. Training costs 100 gp times the new level.
- Inspect a character to view equipment, specialization, thief skills and memorized spells. A mage learns from wizard scrolls in the pack. Choose spells to prepare on the sheet and rest to refill slots. Potions, scrolls, wands and other charged gear are available through **Item** in battle.
- Search adjacent squares for secrets and traps. Face a marked trap and interact to attempt removal with a thief. Thieves can enable creeping from their character sheet. Listening can reveal an ambush. Press **L** to hear nearby vocal creatures: calls get quieter with distance and pan left or right relative to your heading. The expedition log also describes the sounds. Some monsters, such as oozes, are silent. A visible dungeon encounter shows each member of its group before combat.
- Ordinary encounters award the personal treasure of defeated enemies. Fleeing enemies take their purses with them. Wilderness lairs and final guardians can also yield one shared hoard. Small coins accumulate toward the next gold piece (20 sp or 200 cp).
- Open a character sheet to change equipment by body slot, or inspect an item in the company inventory to give it to a wearer. Characters can wear two rings, one on each hand. A shield is slung while a two-handed weapon is active. Matching enchantments use the strongest bonus.
- The outfitter and treasure tables include 61 named magical wearables, from the Mason’s Seamglass for finding secret doors to the Ferryman’s Return Fare for warding off level drain. In battle, choose **Item** to invoke a worn relic. Once-per-rest relics recharge when their wearer rests. Older charged rings and charms retain their remaining uses when equipped or returned to the pack.
- Found treasure grants 1 base XP per gp of value, including coins, appraised valuables and the listed price of recovered items. The pool is split among surviving companions before prime-requisite bonuses. Picking up previously dropped gear does not award XP.
- Resting uses healing prayers, restores spell slots and relieves fatigue. A temple can revive the fallen. Items dropped from the shared pack remain on that square.
- Each adventure has two commissions. Return to its giver for gold and one quarter of the listed experience, split among living companions. Holy sites award experience separately. Side commissions unlock a wilderness postern.

| Adventure | Levels | Home town |
| --- | --- | --- |
| E0 · The Cellars of Thornwick | 1–2 | Thornwick |
| E1 · The Hollow Vaults | 1–3 | Vellbridge |
| E2 · Barrow of the Iron King | 3–5 | Ashmere |
| E3 · The Witch-Queen of Ravenmoor | 5–7 | Wickerhaven |

The atlas also contains **50 seeded expeditions**, with ten per four-level band. Each band contains four small, three medium, two large and one huge expedition. Layout, population, event, ordinary door, secret, trap and wilderness generation use named random streams. The full campaign contains 162 dungeon floors, 353 monster entries, 357 items, 75 wizard and priest spells, and treasure types A through Z.

## Saves and hosting

Game state, explored areas, quest progress, ground items and active encounters go to localStorage. The game autosaves after actions. **Game menu** also provides three manual slots. Storage belongs to the current browser and site origin. When storage is unavailable, the status line reports it.

Open the [Battlefield model gallery](models.html) to search every monster and hero class, play its animation cycle or scrub individual clips. It uses the live figurine and effect renderers without loading a campaign.

To serve the game and gallery from a website, copy both HTML pages, style.css and the root-level JavaScript files into one directory. All runtime paths are relative, including when that directory sits below the site root.

## Verification

Run the development checks from this directory using Node. They use built-in modules.

```sh
node tests/validate.js
node tests/playtest.js
node tests/chrome.js
```

The validator checks script order, data references, level bands, accessible services, dungeon and wilderness connectivity, stair destinations, sealed treasure rooms, hazards, spell slots, shops and 5,200 treasure rolls. It regenerates the campaign in a fresh execution context and compares the worlds.

The Node play-test runs the game entry point with a DOM adapter. It exercises company creation, manual saves, equipment, scrolls, combat, camping, training, hazards and campaign transfers. A second scenario walks the same company through all four authored adventures, claims both commissions in each and trains between adventures. An optional CANVAS_MODULE environment variable can point to an installed Canvas2D implementation for raster checks.

The Chrome runner uses disposable browser profiles and local copies under a subdirectory at desktop, phone and tablet viewport sizes. It defaults to google-chrome on Linux. Set CHROME_BIN to select another Chrome executable. Chrome needs permission to create its local sockets. Browser support and old-tablet performance still need confirmation on the target devices.

## Source

[Battlefield miniature references](docs/monster-art.md) lists the Monster Manual pages used for species-specific figurines and their game variants.

The script order in index.html follows the game’s dependencies. Rules and content precede the renderers. Exploration, combat, campaign, journal, atlas and watch systems feed the game controller loaded last.

Released under the [MIT licence](LICENSE).

The Game menu displays the release version. After cloning, run `git config --local core.hooksPath .githooks` once to enable the pre-commit hook. Each commit includes its own version bump in `game.js`: the counter starts at 1 on each new local calendar date. Stage or stash unstaged edits to `game.js` before committing; the hook will not stage them for you.

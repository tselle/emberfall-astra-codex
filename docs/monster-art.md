# Battlefield miniature references

Appearance notes for the original Canvas2D models in `figures.js` and `monster-miniatures.js`. References are to printed pages of the AD&D 1e *Monster Manual*, retrieved through the LAN RAG `/query` endpoint with `book: mm` and `chunk_type: rule_prose`. These are art references, not changes to the game's combat statistics. Rendering does not contact the service.

| Game figure | Page / retrieval chunk | Distinguishing features |
| --- | --- | --- |
| Basilisk, Greater Basilisk | 8 · `mm:p0009:basilisk:06` | Low brown reptile, four pairs of legs, yellow belly and pale green gaze. Greater uses the same species model. |
| Fire Beetle | 9–10 · `mm:p0010:beetle-giant:02`, `mm:p0011:beetle-giant:01` | Three red lights on the beetle, two over its eyes and one at the rear. |
| Carrion Crawler | 13 · `mm:p0014:carrion-crawler:02` | Segmented green grub, clawed feet, armored head with eight waving feelers. |
| Cockatrice | 15 · `mm:p0016:cockatrice:01` | Golden-brown fowl, gray wings, red comb and wattles, yellow beak and feet, green-yellow snake tail. |
| Displacer Cat | 28 · `mm:p0029:displacer-beast:02` | Based on the displacer beast: blue-black cat, green eyes, paired black lashers with ochre ends. |
| Gelatinous Cube | 43 · `mm:p0044:gelatinous-cube:01` | Three translucent faces around suspended metal objects; not a domed slime. |
| Kobold, Kobold Trapper | 57 · `mm:p0058:kobold:03` | Short, hairless, rusty hide, warm-colored clothing, pale horns and reddish eyes. |
| Manticore | 65 · `mm:p0066:manticore:02` | Tawny lion, human face, brown bat wings and an iron-spiked tail. |
| Owlbear | 77 · `mm:p0078:owlbear:04` | Heavy brown body, grasping claws, red-rimmed eyes and a hooked ivory beak. |
| Marsh Troglodyte | 97 · `mm:p0098:troglodyte:01` | Unarmored reptilian humanoid; gray-green palette drawn from its camouflage range. |

| Chimera | 14 · `mm:p0015:chimera:05` | Lion, goat and dragon heads on a winged quadruped; horns on the goat head. |
| Hydra (including Cinder and Rime) | 54 · `mm:p0055:hydra:01` | Five individually moving heads on a low reptilian body; the smaller end of the manual’s head-count range keeps the silhouette readable. |
| Rust Eater | 83 · `mm:p0084:rust-monster:04` | The rust monster analogue has two long antennae aimed forward. |
| Wyvern | 102 · `mm:p0103:wyvern:05` | Two walking legs, membranous wings and an upswept stinging tail. |
| Medusa | 66 · `mm:p0067:medusa:01` | Serpents move around the head independently of the body. |
| Treant | 96 · `mm:p0097:treant:02` | Upright trunk, root legs and forked branches with a canopy. |
| Nightmare | 74 · `mm:p0075:nightmare:01` | Dark horse with ember-colored flames at its hooves. |
| Gnoll, Gnoll Bonecaller | 46 · `mm:p0047:gnoll:02` | Hyena muzzle and ears, gray-green hide, ragged yellow-gray mane. |
| Bugbear | 12 · `mm:p0013:bugbear:02` | Broad goblinoid with yellow-brown skin and a russet ruff. |
| Trolls | 97 · `mm:p0098:troll:02` | Green-gray hide, dark eyes and wiry, moving hair. |

Every catalog entry now has an anatomy profile. Related species share drawing code, with species-specific structures, proportions and markings where implemented. Profiles for ordinary animals use animal anatomy; Emberfall originals use their catalog names and field notes. The references above document specific retrieved evidence, not a claim that all 353 entries have individual Monster Manual illustrations. Use `models.html` to inspect the same renderer used during combat.

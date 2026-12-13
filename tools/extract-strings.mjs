import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { QUESTS, DIALOGS, LETTERS, SECRETS, QUEST_TYPES } from '../src/data/quests.js';
import { NPCS, HEART_EVENTS } from '../src/data/npcs.js';
import { FISH, RARITY } from '../src/data/fish.js';
import { RODS, UPGRADES, FURNITURE, AQUA_DECOR, HOME_LEVELS, SPECIAL_ITEMS, ROUTES, FOODS, BOOKS, FUND } from '../src/data/items.js';
const out = new Set();
const add = (s) => { if (typeof s === 'string' && s.trim().length > 1 && /[a-zA-Z]/.test(s)) out.add(s); };
const walkDlg = (nodes) => { for (const n of nodes || []) { add(n.t); if (n.choices) for (const c of n.choices) { add(c.t); walkDlg(c.then); } } };
for (const q of QUESTS) { add(q.title); add(q.desc); for (const o of q.objectives) add(o.text); walkDlg(q.offer); }
for (const d of Object.values(DIALOGS)) walkDlg(d);
for (const l of Object.values(LETTERS)) { add(l.title); add(l.body); }
for (const s of Object.values(SECRETS)) { add(s.title); add(s.text); add(s.dayText); }
Object.values(QUEST_TYPES).forEach(add);
for (const n of Object.values(NPCS)) { add(n.role); add(n.personality); add(n.background); [...n.chatter, ...n.rainLines, ...n.nightLines, ...n.highLines].forEach(add); }
for (const evs of Object.values(HEART_EVENTS)) for (const e of evs) walkDlg(e.dialog);
for (const f of FISH) add(f.desc);
Object.values(RARITY).forEach((r) => add(r.label));
for (const r of RODS) { add(r.desc); }
for (const u of UPGRADES) { add(u.name); add(u.desc); }
for (const f of FURNITURE) { add(f.name); add(f.desc); }
for (const d of AQUA_DECOR) add(d.name);
for (const h of HOME_LEVELS) add(h.name);
for (const i of Object.values(SPECIAL_ITEMS)) { add(i.name); add(i.desc); }
for (const r of Object.values(ROUTES)) add(r.desc);
for (const f of [...FOODS.bakery, ...FOODS.inn]) { add(f.name); add(f.desc); }
for (const b of BOOKS) { add(b.title); add(b.text); }
for (const m of FUND.milestones) { add(m.name); add(m.desc); }
// interactable texts in maps
const maps = readFileSync('src/data/maps.js', 'utf8');
for (const m of maps.matchAll(/text: '((?:[^'\\]|\\.)*)'/g)) add(m[1].replace(/\\'/g, "'"));
// UI / scene literal strings
const files = ['src/ui/ui.js', 'src/ui/panels.js', 'src/ui/hotbar.js', 'src/ui/appearance.js', 'src/scenes/WorldScene.js', 'src/scenes/TitleScene.js', 'src/scenes/FishingScene.js', 'src/scenes/TravelScene.js', 'src/systems/fishingController.js', 'index.html'];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/>([^<>{}$`]{2,}?)</g)) { const t = m[1].trim(); if (t && !t.includes('&') && !/^[\d\W]+$/.test(t)) add(t); }
  for (const m of src.matchAll(/(?:toast|t:|tr|text:|title:|label:|dialog\(\[\{ s: 'narrator', t:)\s*\(?\s*'((?:[^'\\]|\\.)*)'/g)) add(m[1].replace(/\\'/g, "'"));
  for (const m of src.matchAll(/\['[a-z]+', '([A-Z][^']+)'(?:, '[a-z]+')?\]/g)) add(m[1]);
}
const list = [...out];
writeFileSync('/tmp/strings.json', JSON.stringify(list, null, 0));
console.log(list.length, list.join(' ').split(/\s+/).length);

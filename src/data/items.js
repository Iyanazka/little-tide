// Rods, upgrades, furniture, aquarium decorations, special items, boat routes.
export const RODS = [
  { id: 0, name: 'Willow Rod', price: 0, zone: 0, resist: 0, luck: 0, dist: 3, speed: 0, len: 14,
    look: { shaft: ['#9a6a42', '#7a5032'], grip: '#5a3a24', reel: null, line: '#e8e0d0', tip: '#9a6a42' },
    desc: 'Grandma Wren\'s old willow branch rod. Patched with twine, but trusty.' },
  { id: 1, name: 'Bamboo Rod', price: 300, zone: 0.03, resist: 0.06, luck: 0.02, dist: 4, speed: 0.04, len: 15,
    look: { shaft: ['#c8c060', '#9aa040'], segments: 3, node: '#6a7a2a', grip: '#8a6a3a', reel: null, line: '#f0ecd8', tip: '#c8c060' },
    desc: 'Light, springy and knotted every few inches. Great for river fish.', req: { species: 3 } },
  { id: 2, name: 'Fiberglass Rod', price: 700, zone: 0.05, resist: 0.1, luck: 0.03, dist: 4, speed: 0.07, len: 16,
    look: { shaft: ['#e8453a', '#f4f0e8'], stripes: true, grip: '#3a3446', reel: { r: 2, c: '#c8ccd4' }, line: '#ffffff', tip: '#ffffff' },
    desc: 'Red-and-white classic with a small spinning reel.', req: { species: 6 } },
  { id: 3, name: "Fisherman's Rod", price: 1400, zone: 0.08, resist: 0.15, luck: 0.05, dist: 5, speed: 0.1, len: 17,
    look: { shaft: ['#5a3a2a', '#3a2418'], grip: '#c8a070', gripLen: 4, reel: { r: 2, c: '#d8a840' }, guides: '#d8a840', line: '#f4f0e8', tip: '#d8a840' },
    desc: 'Walnut shaft, cork grip and a brass reel. A professional\'s tool.', req: { species: 10 } },
  { id: 4, name: 'Carbon Pro Rod', price: 2400, zone: 0.1, resist: 0.2, luck: 0.07, dist: 6, speed: 0.13, len: 18,
    look: { shaft: ['#2a2a34', '#14141c'], accent: '#3ad0e0', grip: '#3a3a44', gripLen: 4, reel: { r: 3, c: '#3ad0e0' }, guides: '#c8ccd4', line: '#c8f4ff', tip: '#3ad0e0' },
    desc: 'Featherweight carbon with a cyan high-speed reel.', req: { species: 14 } },
  { id: 5, name: 'Ocean Rod', price: 3600, zone: 0.12, resist: 0.26, luck: 0.1, dist: 6, speed: 0.15, len: 19,
    look: { shaft: ['#2a4a8a', '#1a3060'], grip: '#e8e0d0', gripLen: 5, reel: { r: 3, c: '#e0e4ec' }, guides: '#f0c040', line: '#ffffff', tip: '#f0c040' },
    desc: 'Salt-proof navy shaft, chrome reel and gold guides. Strong enough for marlin.', req: { species: 18, map: 'coast' } },
  { id: 6, name: 'Coral Rod', price: 5000, zone: 0.14, resist: 0.3, luck: 0.13, dist: 7, speed: 0.18, len: 19,
    look: { shaft: ['#f08aa8', '#c85a80'], nodes: '#fff0f4', grip: '#8a3a5a', gripLen: 4, reel: { r: 3, c: '#ffd0e0' }, guides: '#ffffff', line: '#ffe8f0', tip: '#fff0f4' },
    desc: 'Grown from living reef coral by Nana Coral. Fish feel strangely calm around it.', req: { species: 24, map: 'coast' } },
  { id: 7, name: 'Moonlight Rod', price: 6500, zone: 0.16, resist: 0.34, luck: 0.16, dist: 7, speed: 0.21, len: 20,
    look: { shaft: ['#d8d8f0', '#9a9ac8'], accent: '#b8a8ff', grip: '#4a3a7a', gripLen: 4, reel: { r: 3, c: '#e8e8ff' }, guides: '#b8a8ff', line: '#e8e0ff', tip: '#ffffff', glow: 0xb8c8ff },
    desc: 'Silver shaft that softly glows at night. Selene swears it hums along with the stars.', req: { species: 30, map: 'lake' } },
  { id: 8, name: 'Lumen Rod', price: 9000, zone: 0.19, resist: 0.4, luck: 0.2, dist: 8, speed: 0.25, len: 21,
    look: { shaft: ['#f0c040', '#c08a20'], accent: '#fff4b0', grip: '#6a3a1a', gripLen: 5, reel: { r: 4, c: '#fff0a0' }, guides: '#fff4b0', line: '#fff8d0', tip: '#ffffff', glow: 0xffe08a, gem: '#a8ffe0' },
    desc: 'Forged from the old lighthouse lamp and set with a Lumen gem. Legends rise to meet it.', req: { species: 36, flag: 'keeper_met' } },
];

export const UPGRADES = [
  { id: 'speed', name: 'Quick Lure', icon: 'speed', desc: 'Fish bite faster.', per: 0.1, unit: 'faster bites' },
  { id: 'distance', name: 'Long Line', icon: 'distance', desc: 'Cast one tile further per level.', per: 1, unit: 'tiles' },
  { id: 'resist', name: 'Strong Knot', icon: 'resist', desc: 'Progress drains slower and the line resists snapping.', per: 0.08, unit: 'resistance' },
  { id: 'luck', name: 'Lucky Bait', icon: 'luck', desc: 'Higher chance of rare fish.', per: 0.03, unit: 'rare chance' },
  { id: 'assist', name: 'Steady Hands', icon: 'assist', desc: 'Larger catch zone in the minigame.', per: 0.025, unit: 'zone size' },
];
export const UPGRADE_COST = [220, 650, 1600];
export const UPGRADE_MIN_ROD = [0, 2, 4];

export const FURNITURE = [
  { id: 'rug_red', name: 'Woven Rug', price: 120, kind: 'floor', color: '#b85a62', desc: 'A warm red rug.' },
  { id: 'plant_fern', name: 'Potted Fern', price: 80, kind: 'plant', color: '#4f9a3f', desc: 'Brings a little forest inside.' },
  { id: 'lamp_brass', name: 'Brass Lamp', price: 150, kind: 'lamp', color: '#e0b040', desc: 'Casts a cozy glow at night.' },
  { id: 'painting_sea', name: 'Harbor Painting', price: 220, kind: 'wall', color: '#3d92c6', desc: 'Tidehaven at sunset, by an unknown painter.' },
  { id: 'bookshelf', name: 'Bookshelf', price: 260, kind: 'tall', color: '#8a5a36', desc: 'Full of old fishing almanacs.' },
  { id: 'armchair', name: 'Armchair', price: 300, kind: 'seat', color: '#5a7ab0', desc: 'The comfiest seat in the village.' },
  { id: 'musicbox', name: 'Music Box', price: 400, kind: 'small', color: '#d9a0c0', desc: 'Plays a lullaby Grandma used to hum.' },
  { id: 'modelship', name: 'Model Ship', price: 520, kind: 'small', color: '#e8e2d0', desc: 'A tiny copy of the ship that first found Tidehaven.' },
  { id: 'plant_flower', name: 'Flower Pot', price: 90, kind: 'plant', color: '#f293b0', desc: 'Seasonal blooms on the windowsill.' },
  { id: 'trophy', name: 'Angler Trophy', price: 0, kind: 'small', color: '#f0c040', desc: 'Awarded for discovering 20 species.', special: true },
];

export const AQUA_DECOR = [
  { id: 'aq_plant', name: 'Swaying Kelp', price: 60, color: '#4aa04a' },
  { id: 'aq_rock', name: 'River Stones', price: 90, color: '#9a9aa8' },
  { id: 'aq_coral', name: 'Pink Coral', price: 180, color: '#f08aa8' },
  { id: 'aq_castle', name: 'Tiny Castle', price: 250, color: '#c8b898' },
  { id: 'aq_chest', name: 'Treasure Chest', price: 300, color: '#c8903a' },
  { id: 'aq_shell', name: 'Giant Shell', price: 0, color: '#f8d8d0', special: true },
];

export const HOME_LEVELS = [
  { level: 0, name: 'Cozy Cottage', slots: 7, width: 18, price: 0 },
  { level: 1, name: 'Bright Cottage', slots: 10, width: 21, price: 1500 },
  { level: 2, name: 'Harbor House', slots: 14, width: 25, price: 4000 },
];
export const AQUA_LEVELS = [
  { level: 0, cap: 4, decor: 2, price: 0 },
  { level: 1, cap: 8, decor: 3, price: 600 },
  { level: 2, cap: 12, decor: 4, price: 1600 },
  { level: 3, cap: 16, decor: 6, price: 3500 },
];

export const SPECIAL_ITEMS = {
  letter_1: { name: "Wren's Letter I", icon: 'letter', desc: 'Found in Grandma Wren\'s desk.' },
  letter_2: { name: "Wren's Letter II", icon: 'letter', desc: 'Found inside a hollow log in Whispering Woods.' },
  letter_3: { name: "Wren's Letter III", icon: 'letter', desc: 'Left at the moon altar of Moonlight Lake.' },
  letter_4: { name: "Wren's Letter IV", icon: 'letter', desc: 'Buried in a chest on the Sunlit Coast.' },
  letter_5: { name: "Wren's Letter V", icon: 'letter', desc: 'Kept by the Keeper of the Mist.' },
  bottle_msg: { name: 'Message in a Bottle', icon: 'scroll', desc: 'A faded note fished up from the harbor.' },
  shell: { name: 'Pearl Shell', icon: 'shell', desc: 'A pretty shell from the Sunlit Coast.' },
  moss_charm: { name: 'Moss Charm', icon: 'luck', desc: 'A gift from the fairy ring. Fish seem to like you more. (+3% rare chance)' },
  lumen_scale: { name: 'Lumen Scale', icon: 'star', desc: 'A scale of living light. It could light a lighthouse.' },
  echo_stone: { name: 'Echo Stone', icon: 'star', desc: 'Whispers back whatever you tell it.' },
  lena_ring: { name: 'Silver Ring', icon: 'star', desc: 'A worn silver ring engraved "O + L".' },
  lighthouse_key: { name: 'Lighthouse Key', icon: 'lock', desc: 'Heavy, rusty, and twelve years unused.' },
};

export const ROUTES = {
  tidehaven: { name: 'Tidehaven Village', cost: 20, desc: 'Home harbor. Village, shops and your cottage.' },
  woods: { name: 'Whispering Woods', cost: 40, desc: 'Rivers and ancient trees. Freshwater fish.' },
  lake: { name: 'Moonlight Lake', cost: 80, desc: 'A quiet lake with old ruins. Best at night.' },
  coast: { name: 'Sunlit Coast', cost: 120, desc: 'Warm beaches and open ocean.' },
  highlands: { name: 'Misty Highlands', cost: 200, desc: 'Waterfalls, fog, and legends.' },
};

export const FOODS = {
  bakery: [
    { id: 'bread', name: 'Harbor Loaf', price: 40, energy: 30, desc: 'Crusty, warm, smells like mornings.' },
    { id: 'bun', name: 'Cinnamon Fish Bun', price: 60, energy: 45, desc: 'Bram\'s famous fish-shaped bun.' },
    { id: 'pie', name: 'Fisher\'s Pie', price: 120, energy: 75, desc: 'A whole day of fishing in one slice.' },
  ],
  inn: [
    { id: 'tea', name: 'Ginger Tea', price: 25, energy: 15, desc: 'Lena\'s cure for everything.' },
    { id: 'stew', name: 'Salty Lantern Stew', price: 90, energy: 60, desc: 'Hearty fish stew with sea herbs.' },
    { id: 'cocoa', name: 'Sea-Salt Cocoa', price: 50, energy: 30, desc: 'Sweet, salty and cozy.' },
  ],
};

export const BOOKS = [
  { title: 'The Angler\'s Almanac', text: 'Rare fish grow bolder in bad weather. Rain, fog and storms stir the deep. Many legends only rise at night.' },
  { title: 'Tidehaven: A History', text: 'Tidehaven was founded by a shipwrecked crew who followed a glowing fish to shore. They built the lighthouse to thank it.' },
  { title: 'Wren\'s Recipe Notes', text: 'Cook any fish on the stove for energy. Rarer fish make heartier meals. Pond Sunfish fritters are Pip\'s favourite.' },
  { title: 'Songs of the Harbor Choir', text: '"Little lantern, blue and bright, guide my boat home through the night..." A note in the margin, in Wren\'s hand: Tomas wrote this for Mira.' },
  { title: 'A Field Guide to Fishing Rods', text: 'Better rods widen the catch zone, resist snapping, cast farther and attract rarer fish. The finest rods even glow.' },
  { title: 'Moon & Tide', text: 'The tides answer the moon. Some fish answer it too: Moonlight Lake is never so alive as at night.' },
];

export const FUND = {
  goal: 20000,
  milestones: [
    { at: 2000, id: 'fund_pier', name: 'West Pier repaired', desc: 'New planks and lanterns on the West Pier.' },
    { at: 6000, id: 'fund_boats', name: 'Ferry boats refitted', desc: 'All boat fares are half price.' },
    { at: 12000, id: 'fund_choir', name: 'Harbor festival funded', desc: 'Your max energy rises by 20.' },
    { at: 20000, id: 'fund_done', name: 'Harbor saved', desc: 'The town no longer needs to sell the harbor.' },
  ],
};

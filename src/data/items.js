// Rods, upgrades, furniture, aquarium decorations, special items, boat routes.
export const RODS = [
  { id: 0, name: 'Basic Rod', price: 0, zone: 0, resist: 0, luck: 0, dist: 3, speed: 0, color: '#9a6a42', desc: 'Grandma Wren\'s old rod. Patched, but trusty.' },
  { id: 1, name: 'Bamboo Rod', price: 350, zone: 0.04, resist: 0.08, luck: 0.03, dist: 4, speed: 0.05, color: '#c8b060', desc: 'Light and springy. Great for river fish.', req: { species: 3 } },
  { id: 2, name: "Fisherman's Rod", price: 1200, zone: 0.08, resist: 0.16, luck: 0.06, dist: 5, speed: 0.1, color: '#7a5a8a', desc: 'A professional rod with a smooth reel.', req: { species: 10 } },
  { id: 3, name: 'Ocean Rod', price: 3000, zone: 0.11, resist: 0.25, luck: 0.1, dist: 6, speed: 0.15, color: '#3a8ac8', desc: 'Salt-proof and strong enough for marlin.', req: { species: 16, map: 'coast' } },
  { id: 4, name: 'Legendary Rod', price: 8000, zone: 0.15, resist: 0.35, luck: 0.16, dist: 7, speed: 0.2, color: '#f0c040', desc: 'Forged from driftwood of the old lighthouse. Hums near legends.', req: { species: 26, flag: 'keeper_met' } },
];

export const UPGRADES = [
  { id: 'speed', name: 'Quick Lure', icon: 'speed', desc: 'Fish bite faster.', per: 0.1, unit: 'faster bites' },
  { id: 'distance', name: 'Long Line', icon: 'distance', desc: 'Cast one tile further per level.', per: 1, unit: 'tiles' },
  { id: 'resist', name: 'Strong Knot', icon: 'resist', desc: 'Progress drains slower and the line resists snapping.', per: 0.08, unit: 'resistance' },
  { id: 'luck', name: 'Lucky Bait', icon: 'luck', desc: 'Higher chance of rare fish.', per: 0.03, unit: 'rare chance' },
  { id: 'assist', name: 'Steady Hands', icon: 'assist', desc: 'Larger catch zone in the minigame.', per: 0.025, unit: 'zone size' },
];
export const UPGRADE_COST = [220, 650, 1600];
export const UPGRADE_MIN_ROD = [0, 1, 2];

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
  { level: 0, name: 'Cozy Cottage', slots: 5, width: 12, price: 0 },
  { level: 1, name: 'Bright Cottage', slots: 8, width: 16, price: 1500 },
  { level: 2, name: 'Harbor House', slots: 11, width: 20, price: 4000 },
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
};

export const ROUTES = {
  tidehaven: { name: 'Tidehaven Village', cost: 20, desc: 'Home harbor. Village, shops and your cottage.' },
  woods: { name: 'Whispering Woods', cost: 40, desc: 'Rivers and ancient trees. Freshwater fish.' },
  lake: { name: 'Moonlight Lake', cost: 80, desc: 'A quiet lake with old ruins. Best at night.' },
  coast: { name: 'Sunlit Coast', cost: 120, desc: 'Warm beaches and open ocean.' },
  highlands: { name: 'Misty Highlands', cost: 200, desc: 'Waterfalls, fog, and legends.' },
};

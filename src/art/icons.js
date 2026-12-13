// Hand-authored 12x12 pixel-art UI icons (no emoji anywhere in the UI).
import { makeCanvas, pixmap } from './painter.js';

const PAL = {
  k: '#22192c', y: '#f6d55c', Y: '#fff2a8', o: '#d9902a', O: '#a8641c', w: '#ffffff', g: '#c9c3d8', G: '#8a8398',
  r: '#d9453a', R: '#8a2a2a', p: '#f293b0', b: '#3d92c6', B: '#2a5a96', c: '#9fd8ff', n: '#8a5a36', N: '#5a3a24',
  l: '#6aae4f', L: '#3e7a3a', v: '#8a5ab0', V: '#5a3a80', s: '#f2e4c8', S: '#c9a87a', t: '#4ac0b0', m: '#e8e0f0'
};

const ICONS = {
  coin: ['....kkkk....', '..kkyyyykk..', '.kyyYYyyyyk.', '.kyYyyyyoyk.', 'kyyYykkyoyyk', 'kyyyykyyoyyk', 'kyyyykyyoyyk', 'kyyyykkyoyyk', '.kyyyyyyoyk.', '.kyoooooook.', '..kkooookk..', '....kkkk....'],
  fish: ['............', '.......kkk..', '.kk..kkbbbk.', 'kbbkkbcbbbbk', 'kbbbbccbbwkk', '.kbbbbbbbbbk', 'kbbBBBBBbbbk', 'kbbkkBBBBBk.', '.kk..kkkkk..', '............', '............', '............'],
  bag: ['....kkkk....', '...kNkkNk...', '...kk..kk...', '..kkkkkkkk..', '.knnnnnnnnk.', 'knnSSSSSnnnk', 'knnnnyynnnnk', 'knnnnnnnnnnk', 'knnnnnnnnnNk', 'kNnnnnnnnNNk', '.kNNNNNNNNk.', '..kkkkkkkk..'],
  book: ['............', '.kkkkkkkkkk.', 'krrrrrkwwwwk', 'krRrrrkwggwk', 'krrrrrkwwwwk', 'krryrrkwggwk', 'krrrrrkwwwwk', 'krrrrrkwggwk', 'krrrrrkwwwwk', 'kRRRRRkSSSSk', '.kkkkkkkkkk.', '............'],
  journal: ['..kkkkkkkk..', '.knnnnnnnnk.', '.knsssssskk.', '.knskkkksk..', '.knsssssskk.', '.knskkksskk.', '.knsssssskk.', '.knskkkkskk.', '.knsssssskk.', '.knnnnnnnnk.', '.kNNNNNNNNk.', '..kkkkkkkk..'],
  map: ['............', 'kkk..kkk..kk', 'kssk.kllk.kk', 'ksbsklllksbk', 'ksbbslllsbbk', 'kssbslrlsbsk', 'ksssslllssbk', 'kslsslllsssk', 'kslssklsskkk', 'kkk..kkk.k..', '............', '............'],
  gear: ['.....kk.....', '..kk.kgk.kk.', '..kgkkggkgk.', '...kgggggk..', '.kkgGkkGgkk.', 'kgggk..kgggk', 'kgggk..kgggk', '.kkgGkkGgkk.', '...kgggggk..', '..kgkggkkgk.', '..kk.kgk.kk.', '.....kk.....'],
  sun: ['.....yy.....', '..y..yy..y..', '...y....y...', '....kkkk....', 'yy.kYyyyk.yy', '..kyYyyyok..', '..kyyyyyok..', 'yy.kyyook.yy', '....kkkk....', '...y....y...', '..y..yy..y..', '.....yy.....'],
  cloud: ['............', '............', '....kkk.....', '...kwwwk....', '..kwwwwwkkk.', '.kwwwwwwwwwk', 'kwwwwwwwwwwk', 'kwgwwwwwwgwk', '.kgggggggggk', '..kkkkkkkkk.', '............', '............'],
  rain: ['....kkk.....', '...kgggk....', '..kgggggkkk.', '.kgggggggggk', 'kgGGGGGGGGGk', '.kkkkkkkkkk.', '..b...b...b.', '.b...b...b..', '...b...b....', '..b...b...b.', '.b...b...b..', '............'],
  storm: ['....kkk.....', '...kGGGk....', '..kGGGGGkkk.', '.kGGGGGGGGGk', 'kGVVVVVVVVVk', '.kkkkyykkkk.', '..b..yy..b..', '.b..yy...b..', '....yyyy....', '..b...yy..b.', '.b...yy..b..', '.....y......'],
  fog: ['............', '............', '.gggggg.....', '...ggggggggg', '............', 'ggggggggg...', '.....gggggg.', '............', '..ggggggggg.', 'gggg........', '......gggggg', '............'],
  snow: ['.....w......', '..w..w..w...', '...w.w.w....', '.wwwwwwwww..', '...w.w.w....', '..w..w..w...', '.....w......', '..........w.', '...w......w.', '.........www', '...w......w.', '............'],
  moon: ['....kkkk....', '..kkmmmk....', '.kmmmmk.....', '.kmmmk......', 'kmmmmk......', 'kmmmmk......', 'kmmmmmk.....', 'kmmmmmmkk..k', '.kmmmmmmmmk.', '.kGmmmmmmmk.', '..kkGGGGkk..', '....kkkk....'],
  heart: ['............', '.kkk...kkk..', 'krrrk.krrrk.', 'krwrrkrrrrRk', 'krrrrrrrrrRk', 'krrrrrrrrrRk', '.krrrrrrrRk.', '..krrrrrRk..', '...krrrRk...', '....krRk....', '.....kk.....', '............'],
  heartempty: ['............', '.kkk...kkk..', 'kGGGk.kGGGk.', 'kGggGkGggGGk', 'kGgggggggGGk', 'kGgggggggGGk', '.kGgggggGGk.', '..kGgggGGk..', '...kGgGGk...', '....kGGk....', '.....kk.....', '............'],
  energy: ['......kkk...', '.....kyyk...', '....kyyk....', '...kyyk.....', '..kyyykkkk..', '.kYyyyyyyk..', '..kkkkyyk...', '....kyyk....', '...kyyk.....', '..kyyk......', '..kyk.......', '..kk........'],
  rod: ['..........kk', '.........kNk', '........kNk.', '.......kNk..', '......kNk.g.', '.....kNk..g.', '....kNk...g.', '...krk....g.', '..krRk....g.', '.kNNk....kgk', 'kNNk.....krk', '.kk.......k.'],
  star: ['.....kk.....', '.....kyk....', '....kyyk....', 'kkkkkyyykkkk', 'kYyyyyyyyyok', '.kyyyyyyyok.', '..kyyyyyok..', '..kyyyyyok..', '.kyyyokyyok.', '.kyok..kyok.', 'kkk......kkk', '............'],
  letter: ['............', 'kkkkkkkkkkkk', 'kswssssssswk', 'kSswssssswSk', 'kSSswssswSSk', 'kSSSswswSSSk', 'kSSSSrrSSSSk', 'kSSSSrrSSSSk', 'kSSSSSSSSSSk', 'kkkkkkkkkkkk', '............', '............'],
  shell: ['............', '.....kk.....', '....kppk....', '...kpwppk...', '..kpwppppk..', '.kpwpwppppk.', '.kwppwpwppk.', 'kpppwppwpppk', 'kppppwpwpppk', '.kkpppppppkk', '...kkkkkkk..', '............'],
  home: ['.....kk.....', '....krrk....', '...krrrrk.k.', '..krrrrrrkkk', '.krrrrrrrrk.', 'kkkkkkkkkkkk', '.kssssssssk.', '.kscskknssk.', '.kscskyNssk.', '.ksssknnssk.', '.kSSSknnSSk.', '.kkkkkkkkkk.'],
  boat: ['.....k......', '.....kwk....', '.....kwwk...', '.....kwwwk..', '.....kwwwwk.', '.....kkkkkk.', '.....k......', 'kkkkkkkkkkkk', 'knnnnnnnnnnk', '.knnnnnnnnk.', '..kkkkkkkk..', '.bb.bb..bb.b'],
  clock: ['...kkkkkk...', '..kwwwwwwk..', '.kwwwkwwwwk.', 'kwwwwkwwwwwk', 'kwwwwkwwwwwk', 'kwwwwkkkkwwk', 'kwwwwwwwwwwk', 'kwwwwwwwwwwk', '.kwwwwwwwwk.', '..kwwwwwwk..', '...kkkkkk...', '............'],
  check: ['............', '..........kk', '.........klk', '........kllk', '.kk....kllk.', 'kllk..kllk..', '.kllkkllk...', '..kllllk....', '...kllk.....', '....kk......', '............', '............'],
  lock: ['....kkkk....', '...kGggGk...', '..kGk..kGk..', '..kgk..kgk..', '.kkkkkkkkkk.', '.kyyyyyyyok.', '.kyyykkyyok.', '.kyyykkyyok.', '.kyyyykyyok.', '.kyyyyyyyok.', '.kooooooook.', '.kkkkkkkkkk.'],
  chest: ['............', '.kkkkkkkkkk.', 'knnnnnnnnnnk', 'kNNNNNNNNNNk', 'kkkkkyykkkkk', 'knnnnyynnnnk', 'knnnnkknnnnk', 'knnnnnnnnnnk', 'kNNNNNNNNNNk', 'kkkkkkkkkkkk', '............', '............'],
  aquarium: ['kkkkkkkkkkkk', 'kccccccccccK'.replace('K', 'k'), 'kcwccccccbck', 'kccccbbccccK'.replace('K', 'k'), 'kcccbbbbcwck', 'kccccbbccccK'.replace('K', 'k'), 'kcwcccccccck', 'kccccccclcck', 'kclccccclllk', 'kllSSSSSSllk', 'kkkkkkkkkkkk', '.kNk....kNk.'],
  speed: ['............', '.......kkkk.', '.....kkwwwk.', '....kwwwwk..', '...kwwwgk...', '..kwwwgk....', '..kwwgk.....', '.kwwgk......', '.kwgk.......', 'kwgk........', 'kgk.........', 'kk..........'],
  distance: ['............', '.......k....', '.......kk...', 'kkkkkkkkyk..', 'kyyyyyyyyyk.', 'kyyyyyyyyyyk', 'kooooooooyk.', 'kkkkkkkkok..', '.......kk...', '.......k....', '............', '............'],
  resist: ['..kkkkkkkk..', '.kbbbbbbbbk.', '.kbcccccBbk.', '.kbcbbbbBbk.', '.kbcbbbbBbk.', '.kbcbbbbBbk.', '.kbbbbbbBbk.', '..kbbbbBbk..', '..kbbbbBbk..', '...kbbBbk...', '....kbbk....', '.....kk.....'],
  luck: ['............', '..kk...kk...', '.kllk.kllk..', '.klllklllk..', '..klllllk...', '.kkklllkkk..', 'klllllllllk.', 'kllllklllllk', '.kllk.klllk.', '..kk..kLk...', '......kLk...', '.......kk...'],
  assist: ['....kk......', '...kssk.....', '...kssk.....', '...ksskkk...', '...ksskssk..', 'kk.ksssssskk', 'kskksssssssk', 'kssssssssssk', '.ksssssssssk', '..kssssssSk.', '...kSSSSSk..', '....kkkkk...'],
  close: ['............', '.kk......kk.', 'krrk....krrk', '.krrk..krrk.', '..krrkkrrk..', '...krrrrk...', '...krrrrk...', '..krrkkrrk..', '.krrk..krrk.', 'krrk....krrk', '.kk......kk.', '............'],
  music: ['......kkkkk.', '....kkvvvvk.', '....kvvkkvk.', '....kvk..vk.', '....kvk..vk.', '....kvk..vk.', '..kkkvk.kkvk', '.kvvvvkkvvvk', '.kvvvvkkvvvk', '..kkkk..kkk.', '............', '............'],
  pin: ['....kkkk....', '...krrrrk...', '..krwrrrrk..', '..krrrrrrk..', '..krrrrrrk..', '...krrrrk...', '....krrk....', '....krrk....', '.....kk.....', '.....kk.....', '............', '............'],
  quest: ['....kkkk....', '...kyyyyk...', '..kyykkyyk..', '..kyk..kyk..', '......kyyk..', '.....kyyk...', '....kyyk....', '....kyk.....', '....kkk.....', '....kyk.....', '....kkk.....', '............'],
  sell: ['............', '..kkkkkk....', '.kyyyyyyk...', 'kyyykkyyyk..', 'kyykyyyyyk..', 'kyyykkyyyk..', 'kyyyyykyyk..', 'kyykkkyyyk..', '.kyyyyyyk.kk', '..kkkkkk.klk', '........kllk', '.........kk.'],
  decor: ['.....k......', '....klk.....', '...klllk....', '..klllllk...', '...klllk....', '..klllllk...', '.klllllllk..', '..kkknkkk...', '....knk.....', '..kkkkkkk...', '..krrrrrk...', '...kkkkk....'],
  bed: ['............', '............', 'kk..........', 'kskkkkkkkkkk', 'kswwkrrrrrrk', 'ksswkrrrrrrk', 'kkkkkkkkkkkk', 'knnnnnnnnnnk', 'kN........Nk', 'kk........kk', '............', '............'],
  save: ['kkkkkkkkkk..', 'kbbwwwwwbbk.', 'kbbwwwwwbbbk', 'kbbwwwwwbbbk', 'kbbbbbbbbbbk', 'kbbbbbbbbbbk', 'kbbkkkkkkbbk', 'kbkwwwwwwkbk', 'kbkwggggwkbk', 'kbkwwwwwwkbk', 'kkkkkkkkkkkk', '............'],
  scroll: ['.kkkkkkkkkk.', 'kSsssssssSSk', '.kssssssssk.', '.ksGGGGGGsk.', '.kssssssssk.', '.ksGGGGGssk.', '.kssssssssk.', '.ksGGGGGGsk.', '.kssssssssk.', 'kSsssssssSSk', '.kkkkkkkkkk.', '............'],
  snack_bread: ['............', '..kkkkkkk...', '.kooYooYok..', 'koYoooYoook.', 'kooooooooOk.', 'kOooooooOOk.', '.kOOOOOOOk..', '..kkkkkkk...', '............', '............', '............', '............'],
  snack_bun: ['............', '...kkkkk....', '..koooook...', '.kooYoYook..', 'kooooooooOk.', 'koOooooOoOk.', '.kOooooOOk..', '..kkkkkkk...', '.....kkk....', '....kook....', '.....kk.....', '............'],
  snack_pie: ['............', '............', '..kkkkkkkk..', '.kYoYoYoYok.', 'kooooooooook', 'kSSSSSSSSSSk', 'kSrrSrrSrrSk', '.kSSSSSSSSk.', '..kkkkkkkk..', '............', '............', '............'],
  snack_tea: ['............', '...w..w.....', '....w..w....', '.kkkkkkkk...', '.kssssssk.k.', '.knnnnnnkkok', '.knnnnnnk.k.', '.knnnnnnkk..', '..knnnnk....', '...kkkk.....', '..kkkkkkk...', '............'],
  snack_stew: ['............', '...w.w.w....', '............', 'kkkkkkkkkkkk', 'kollrolloork', '.kooooooook.', '.kGggggggGk.', '..kGggggGk..', '...kkkkkk...', '............', '............', '............'],
  snack_cocoa: ['............', '...w..w.....', '............', '.kkkkkkkk...', '.kwwwwwwk.k.', '.kNNNNNNkkNk', '.kNNNNNNk.k.', '.kNNNNNNkk..', '..kNNNNk....', '...kkkk.....', '............', '............'],
  exclaim: ['....kkkk....', '...kyyyyk...', '...kyyyyk...', '...kyyyyk...', '....kyyk....', '....kyyk....', '....kyyk....', '.....kk.....', '....kkkk....', '....kyyk....', '....kkkk....', '............'],
};

const urls = {};
export function iconCanvas(name, scale = 1) {
  const rows = ICONS[name] || ICONS.star;
  const [c, g] = makeCanvas(12 * scale, 12 * scale);
  if (scale === 1) pixmap(g, 0, 0, rows, PAL);
  else {
    const [s, sg] = makeCanvas(12, 12); pixmap(sg, 0, 0, rows, PAL);
    g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 12 * scale, 12 * scale);
  }
  return c;
}
export function iconURL(name) {
  if (!urls[name]) urls[name] = iconCanvas(name).toDataURL();
  return urls[name];
}
export function iconHTML(name, cls = '') {
  return `<img class="ico ${cls}" src="${iconURL(name)}" alt="" draggable="false">`;
}
export function registerIconTextures(scene) {
  for (const n of Object.keys(ICONS)) {
    if (!scene.textures.exists('icon_' + n)) scene.textures.addCanvas('icon_' + n, iconCanvas(n));
  }
}

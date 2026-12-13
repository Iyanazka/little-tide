// NPC roster: personality, background, looks, schedules, gift preferences and daily chatter.
// Schedules map a time period to [mapId, spotName]. null = at home / not visible.
export const NPCS = {
  mira: {
    work: { spot: 'mira_shop', type: 'chop', dir: 'down' },
    name: 'Mira Reed', role: 'Fishmonger', map: 'tidehaven',
    personality: 'Quick-witted and sharp-tongued, fiercely loyal, secretly sentimental.',
    background: 'Runs the fish market her father Tomas built. He vanished in the Long Storm twelve years ago, and she has never forgiven the harbor master.',
    look: { skin: '#e8b890', hair: '#b8452a', hairStyle: 'long', shirt: '#3a8aa8', pants: '#4a3a5a', extra: 'apron' },
    schedule: { morning: ['tidehaven', 'mira_shop'], afternoon: ['tidehaven', 'mira_shop'], evening: ['tidehaven', 'plaza_well'], night: null },
    rain: { evening: ['tidehaven', 'mira_shop'] },
    loves: ['ruby_snapper', 'sunset_parrotfish', 'lumen_koi'], likesTier: 1,
    chatter: [
      'Fresh fish, fair prices. Well, fair-ish.',
      'The trick to a good fillet? Respect the fish. And a very sharp knife.',
      'Pip tried to sell me a boot yesterday. A boot! I paid him two coins. Do not tell anyone.',
      'My father built this stall with his own hands. Every nail is still where he put it.',
      'If you catch something weird, bring it here first. I like weird.'
    ],
    rainLines: ['Rain is good for business. People want soup.'],
    nightLines: ['Shop\'s closed, but I could not sleep anyway.'],
    highLines: ['You know, {name}, Tidehaven feels a little less empty since you came.', 'I saved you the good ice today. Do not make it weird.']
  },
  brask: {
    work: { spot: 'brask_dock', type: 'rope', dir: 'down' },
    name: 'Captain Odile Brask', role: 'Harbor Master', map: 'tidehaven',
    personality: 'Stern, dutiful and dry-humoured, carrying a guilt she never talks about.',
    background: 'Commanded the harbor during the Long Storm. She ferries travellers between the islands and watches the dark lighthouse every night.',
    look: { skin: '#c89070', hair: '#e8e0d0', hairStyle: 'bun', shirt: '#2a4a7a', pants: '#2a2a3a', extra: 'coat', hat: '#22304a', hatStyle: 'cap' },
    schedule: { morning: ['tidehaven', 'brask_dock'], afternoon: ['tidehaven', 'brask_dock'], evening: ['tidehaven', 'brask_office'], night: ['tidehaven', 'lighthouse'] },
    loves: ['fog_cod', 'beacon_ray'], likesTier: 2,
    chatter: [
      'Tide\'s coming in. Mind your footing on the docks.',
      'Boats leave whenever you are ready. Fees are posted. Complaints are not accepted.',
      'Wren used to bring me tea at dawn. I still make two cups out of habit.',
      'The sea gives and the sea takes. Mostly it just splashes.',
      'Keep your line tight and your boots dry, sailor.'
    ],
    rainLines: ['Rain never stopped a harbor master. Or a fish.'],
    nightLines: ['I come here every night. Old habit. That lamp used to be the brightest thing on the coast.'],
    highLines: ['You have your grandmother\'s patience, {name}. That is a rare thing.']
  },
  hollis: {
    work: { spot: 'hollis_pier', type: 'fish', dir: 'left' },
    name: 'Hollis Grime', role: 'Tackle Shop Owner', map: 'tidehaven',
    personality: 'Grumpy, theatrical, terrible jokes, enormous heart.',
    background: 'Wren\'s oldest fishing rival and best friend. Has sold rods in Tidehaven for forty years.',
    look: { skin: '#f6d0b0', hair: '#a8a8a8', hairStyle: 'bald', shirt: '#8a6a3a', pants: '#4a4a3a', extra: 'beard' },
    schedule: { morning: ['tidehaven', 'hollis_pier'], afternoon: ['tidehaven', 'hollis_shop'], evening: ['tidehaven', 'hollis_shop'], night: null },
    loves: ['fog_cod', 'harbor_perch', 'grandfather_carp'], likesTier: 1,
    chatter: [
      'A rod is only as good as the hands holding it. And the price tag. Mostly the price tag.',
      'Your grandmother once out-fished me with a stick and a shoelace. I am still angry.',
      'Want a tip? The rare ones bite when the weather turns sour.',
      'Why do fish never do well in school? They are always below C level. Ha!',
      'Upgrades, kid. A quick lure and a strong knot will change your life.'
    ],
    rainLines: ['Rain! Finally. The fog cod will be out tonight. Do not tell anyone I told you.'],
    nightLines: ['Go home, kid. Even fish sleep.'],
    highLines: ['Wren would be proud of you. Do not let it go to your head.']
  },
  juniper: {
    work: { spot: 'juniper_shop', type: 'hammer', dir: 'down' },
    name: 'Juniper Vale', role: 'Carpenter', map: 'tidehaven',
    personality: 'Bubbly, creative, easily distracted by pretty driftwood.',
    background: 'Moved to Tidehaven five years ago and fixed half the village roofs. Builds furniture and aquarium decor.',
    look: { skin: '#9a6a4a', hair: '#2a2230', hairStyle: 'braid', shirt: '#6a9a5a', pants: '#5a4a3a', extra: 'scarf', extraColor: '#e0a040' },
    schedule: { morning: ['tidehaven', 'juniper_shop'], afternoon: ['tidehaven', 'juniper_shop'], evening: ['tidehaven', 'juniper_plaza'], night: null },
    loves: ['lilac_gar', 'coral_wrasse', 'jewel_darter'], likesTier: 1,
    chatter: [
      'Every home needs at least one chair that is too comfy to leave.',
      'I made a table from a shipwreck plank once. It still smells like adventure.',
      'Your aquarium could use a tiny castle. Everyone\'s could, really.',
      'Wood remembers the tree it came from. I like to think furniture dreams.',
      'Need more room? I can expand your cottage. For coin. Lots of coin.'
    ],
    rainLines: ['Rainy days are for sanding and soup.'],
    nightLines: ['I was just admiring the stars. And that old lighthouse.'],
    highLines: ['I carved a tiny fish for you. It is on my workbench. It is... still in progress.']
  },
  pip: {
    name: 'Pip Fenwick', role: 'Aspiring Angler', map: 'tidehaven',
    personality: 'Ten years old, endlessly curious, dramatic, brave.',
    background: 'Wants to be the greatest angler alive. Collects anything shiny and keeps a notebook of every fish rumour.',
    look: { skin: '#f6d0b0', hair: '#d9a050', hairStyle: 'spiky', shirt: '#e8b040', pants: '#3a5a8a', hat: '#c0453a', hatStyle: 'cap' },
    schedule: { morning: ['tidehaven', 'pip_pond'], afternoon: ['tidehaven', 'pip_beach'], evening: ['tidehaven', 'plaza_bench'], night: null },
    rain: { morning: null, afternoon: null, evening: null },
    questSpots: { m6b: ['tidehaven', 'pip_lost'] },
    loves: ['old_pond_koi', 'pond_sunfish', 'lagoon_puffer'], likesTier: 0,
    chatter: [
      'Did you know some fish can change colour? I wish I could change colour.',
      'One day I will catch a legendary fish and they will name a holiday after me. Pip Day.',
      'I found a shiny rock. It is not a fish, but it is very shiny.',
      'Grandma Wren taught me to tie a knot. I tied my shoes together. It counts.',
      'The pond koi winks at me. I am sure of it.'
    ],
    rainLines: [], nightLines: [],
    highLines: ['You are basically my hero. Second hero. First is a fish.']
  },
  fern: {
    work: { spot: 'fern_river', type: 'fish', dir: 'left' },
    name: 'Fern Ashdown', role: 'Forest Warden', map: 'woods',
    personality: 'Quiet, poetic, observant. Speaks to trees and means it.',
    background: 'Guards Whispering Woods and its rivers. Wren used to visit every autumn to fish the river with her.',
    look: { skin: '#e8b890', hair: '#4a6a3a', hairStyle: 'long', shirt: '#4a6a3a', pants: '#5a4a3a', extra: 'coat' },
    schedule: { morning: ['woods', 'fern_river'], afternoon: ['woods', 'fern_cabin'], evening: ['woods', 'fern_ring'], night: ['woods', 'fern_cabin'] },
    loves: ['amber_grayling', 'firefly_loach', 'jewel_darter'], likesTier: 1,
    chatter: [
      'Listen. The river is telling the trees about you.',
      'The oldest oak here has seen three hundred winters. It is still curious.',
      'There are paths in these woods that only appear when you stop looking for them.',
      'Mushrooms that glow at night are shy. Do not stare.',
      'Wren said fish carry messages between waters. I have started to believe her.'
    ],
    rainLines: ['Rain is the forest\'s favourite song.'],
    nightLines: ['The fireflies are out. So are the loaches, if you are patient.'],
    highLines: ['The woods have accepted you, {name}. I can tell. The birds stopped gossiping.']
  },
  selene: {
    work: { spot: 'selene_shore', type: 'fish', dir: 'up' },
    name: 'Selene Hart', role: 'Astronomer', map: 'lake',
    personality: 'Dreamy, gentle, a little absent-minded, wise about loss.',
    background: 'Came to Moonlight Lake to map the stars and stayed to study the ruins. Lost her own sister years ago.',
    look: { skin: '#c89070', hair: '#e0d8f0', hairStyle: 'long', shirt: '#4a3a7a', pants: '#3a2a5a', extra: 'dress' },
    schedule: { morning: ['lake', 'selene_tent'], afternoon: ['lake', 'selene_shore'], evening: ['lake', 'selene_island'], night: ['lake', 'selene_island'] },
    loves: ['moonscale_bass', 'starlight_smelt', 'ghost_catfish'], likesTier: 2,
    chatter: [
      'Every star you see is a light that left home a long time ago.',
      'The ruins here were an observatory once. People came to wish on the moon.',
      'At night the lake becomes a mirror. Sometimes I forget which sky is real.',
      'I named a comet after my sister. It comes back every nine years.',
      'Fish at night, {name}. The lake shows its real face then.'
    ],
    rainLines: ['Clouds are just the sky keeping secrets.'],
    nightLines: ['Look up. Isn\'t it unbearable how beautiful it is?'],
    highLines: ['You remind me that people come back, even when the sky is dark for a long time.']
  },
  kai: {
    work: { spot: 'kai_dock', type: 'fish', dir: 'down' },
    name: 'Kai Nalu', role: 'Boatbuilder & Surfer', map: 'coast',
    personality: 'Loud, sunny, competitive, impossible to dislike.',
    background: 'Builds boats with his grandmother on the Sunlit Coast. Has been chasing the Coralcrown Marlin since he was eight.',
    look: { skin: '#9a6a4a', hair: '#2a2230', hairStyle: 'spiky', shirt: '#3ac0b0', pants: '#e0a040' },
    schedule: { morning: ['coast', 'kai_dock'], afternoon: ['coast', 'kai_boathouse'], evening: ['coast', 'kai_dock'], night: null },
    rain: { morning: ['coast', 'kai_dock'], afternoon: ['coast', 'kai_dock'] },
    loves: ['sky_tuna', 'tide_swordfish', 'coralcrown_marlin'], likesTier: 2,
    chatter: [
      'Big waves today! Big waves every day, actually. That is the coast for you.',
      'The marlin is out there. Laughing at me. I can feel it.',
      'Storm fishing is the best fishing. Do not tell Nana I said that.',
      'Wanna race to the dock? Kidding. Unless...?',
      'I built that sailboat with Nana. She did the hard parts. I did the loud parts.'
    ],
    rainLines: ['RAIN! The good fish come out in this. Come on!'],
    nightLines: [],
    highLines: ['You are officially my fishing rival. That is the highest honour I have.']
  },
  coral: {
    work: { spot: 'coral_pools', type: 'sweep', dir: 'down' },
    name: 'Nana Coral', role: 'Storyteller', map: 'coast',
    personality: 'Warm, funny, sharp as a fishhook, knows every story on the coast.',
    background: 'Kai\'s grandmother. Pulled more sailors out of the sea than anyone alive. Wren\'s confidante.',
    look: { skin: '#6e4a34', hair: '#eeeeee', hairStyle: 'bun', shirt: '#e0605a', pants: '#5a3a3a', extra: 'dress', extraColor: '#e0605a' },
    schedule: { morning: ['coast', 'coral_pools'], afternoon: ['coast', 'coral_hut'], evening: ['coast', 'coral_hut'], night: null },
    loves: ['lagoon_puffer', 'sand_flounder', 'sunset_parrotfish'], likesTier: 0,
    chatter: [
      'Sit, sit. Old bones like company.',
      'The sea has a long memory, child. Longer than mine, and mine is very long.',
      'Kai thinks I cannot hear him sneaking out to fish in storms. I hear everything.',
      'Shells are the ocean\'s little letters. Collect enough, and you can read its mood.',
      'Ginger tea fixes most things. The rest, time fixes.'
    ],
    rainLines: ['Rain on the coast smells like the start of a story.'],
    nightLines: [],
    highLines: ['Wren would sit right where you are standing. You have her laugh.']
  },
  bram: {
    work: { spot: 'bram_shop', type: 'knead', dir: 'down' },
    name: 'Bram Oakley', role: 'Baker', map: 'tidehaven',
    personality: 'Big laugh, flour everywhere, cries at sad songs and is proud of it.',
    background: 'Runs the Tidehaven bakery. His late wife Elsie sang in the harbor choir that Tomas Reed used to lead.',
    look: { skin: '#e8b890', hair: '#8a5a3a', hairStyle: 'short', shirt: '#f2ead8', pants: '#6a5a4a', extra: 'apron', hat: '#ffffff', hatStyle: 'beanie' },
    schedule: { morning: ['tidehaven', 'bram_shop'], afternoon: ['tidehaven', 'bram_shop'], evening: ['tidehaven', 'bram_plaza'], night: null },
    loves: ['sea_bream', 'golden_carp', 'striped_bass'], likesTier: 0,
    chatter: [
      'Fresh bread! Warm buns! Slightly burnt cookies, half price!',
      'The secret to good dough is patience. And butter. Mostly butter.',
      'Elsie used to say my bread could fix a broken heart. I still bake as if she was right.',
      'If you are going fishing all day, take a pie. Trust me.',
      'The Mayor ordered three cakes for his "big announcement". Something smells off, and it is not my oven.'
    ],
    rainLines: ['Rain means soup weather. I made extra rolls.'], nightLines: [],
    highLines: ['I named a pastry after you, {name}. It is a fish-shaped bun. Very popular.']
  },
  lena: {
    work: { spot: 'lena_inn', type: 'sweep', dir: 'down' },
    name: 'Lena Marsh', role: 'Innkeeper', map: 'tidehaven',
    personality: 'Sharp ears, warm tea, knows every rumour before it happens.',
    background: 'Runs The Salty Lantern inn. Hears everything, repeats only half of it.',
    look: { skin: '#c89070', hair: '#2a2230', hairStyle: 'bob', shirt: '#8a3a4a', pants: '#3a2a3a', extra: 'scarf', extraColor: '#e8c860' },
    schedule: { morning: ['tidehaven', 'lena_inn'], afternoon: ['tidehaven', 'lena_plaza'], evening: ['tidehaven', 'lena_inn'], night: ['tidehaven', 'inn_porch'] },
    loves: ['harbor_seahorse', 'tide_angelfish', 'moon_bluegill'], likesTier: 1,
    chatter: [
      'Rumour has it a giant golden carp lives in the village pond. On rainy spring mornings, they say.',
      'A traveller told me the Lantern Angler only rises on stormy nights off the Sunlit Coast.',
      'Word is the Fog Cod bites when mist rolls in during autumn and winter.',
      'I heard the Echo Tarn up in the Highlands hums when something big swims underneath.',
      'Someone keeps leaving flowers at the lighthouse door. I wonder who.'
    ],
    rainLines: ['Rainy days fill the inn. And rainy days fill the river with rare fish, I hear.'],
    nightLines: ['Late again? The kettle is always on.'],
    highLines: ['For you, {name}, the gossip is free. And so is the tea.']
  },
  mayor: {
    work: { spot: 'mayor_plaza', type: 'speech', dir: 'down' },
    name: 'Mayor Thaddeus Pike', role: 'Mayor of Tidehaven', map: 'tidehaven',
    personality: 'Pompous, theatrical, secretly terrified of the town dying on his watch.',
    background: 'Grew up poor in Tidehaven. Believes selling the harbor to the Brinewell Company is the only way to keep the village alive.',
    look: { skin: '#f6d0b0', hair: '#c8c8c8', hairStyle: 'short', shirt: '#4a3a6a', pants: '#2a2a3a', extra: 'coat', hat: '#2a2a3a' },
    schedule: { morning: ['tidehaven', 'mayor_hall'], afternoon: ['tidehaven', 'mayor_plaza'], evening: ['tidehaven', 'mayor_docks'], night: null },
    loves: ['grandfather_carp', 'coralcrown_marlin', 'manta_ray'], likesTier: 3,
    chatter: [
      'Progress, my young friend! Progress waits for no fish.',
      'A new marina, shops, tourists! Tidehaven could be famous!',
      'That lighthouse is a hazard. A dark, sad, expensive hazard.',
      'I have the town\'s best interests at heart. Truly. Mostly. Usually.',
      'My father was a fisherman, you know. Caught nothing for a whole winter. We nearly starved.'
    ],
    rainLines: ['Even the rain is against me. Good day.'], nightLines: [],
    highLines: ['Perhaps... perhaps I was too hasty about the harbor, {name}.']
  },
  rosa: {
    work: { spot: 'rosa_clinic', type: 'sweep', dir: 'down' },
    name: 'Rosa Fenwick', role: 'Village Nurse', map: 'tidehaven',
    personality: 'Calm in a crisis, fiercely protective, laughs with her whole body.',
    background: 'Pip\'s mother and Tidehaven\'s only nurse. Twelve years ago she nearly lost Pip in the Long Storm.',
    look: { skin: '#f6d0b0', hair: '#d9a050', hairStyle: 'bun', shirt: '#f2f2f2', pants: '#5a8ab0', extra: 'apron' },
    questSpots: { m6b: ['tidehaven', 'rosa_clinic', 0] },
    schedule: { morning: ['tidehaven', 'rosa_clinic'], afternoon: ['tidehaven', 'rosa_clinic'], evening: ['tidehaven', 'rosa_plaza'], night: null },
    loves: ['pond_sunfish', 'rainbow_trout', 'lake_perch'], likesTier: 0,
    chatter: [
      'Drink water, wear a hat, and do not fish in a thunderstorm. Doctor\'s orders. Well, nurse\'s orders.',
      'Pip talks about you constantly. Constantly.',
      'If you ever feel tired, eat something warm. Bram\'s pies count as medicine in my book.',
      'Every storm, I still check Pip\'s bed twice.',
      'The clinic is small, but it has never turned anyone away.'
    ],
    rainLines: ['Storms make me nervous. Silly, I know.'], nightLines: [],
    highLines: ['Thank you for looking out for my boy, {name}.']
  },
  ezra: {
    work: { spot: 'ezra_beach', type: 'paint', dir: 'up' },
    name: 'Ezra Vane', role: 'Travelling Painter', map: 'tidehaven',
    personality: 'Soft-spoken, observant, carries a guilty secret in his sketchbook.',
    background: 'Arrived last spring to "paint the coast". Paints the dark lighthouse every single day.',
    look: { skin: '#9a6a4a', hair: '#1a1a24', hairStyle: 'curly', shirt: '#5a7a5a', pants: '#3a3a4a', extra: 'scarf', extraColor: '#c86a3a', hat: '#c8a060' },
    schedule: { morning: ['tidehaven', 'ezra_beach'], afternoon: ['tidehaven', 'ezra_beach'], evening: ['tidehaven', 'ezra_pier'], night: null },
    loves: ['mirror_discus', 'sunset_parrotfish', 'coral_wrasse'], likesTier: 1,
    chatter: [
      'Light changes everything. The same lighthouse looks different every hour.',
      'I have painted that lighthouse eighty-one times. It is still not right.',
      'Colours are just feelings that learned to sit still.',
      'Do you think a place can forgive you for something you have not done yet?',
      'The sea here is a different blue from the city. Softer.'
    ],
    rainLines: ['Rain blurs the edges of things. I like that.'], nightLines: [],
    highLines: ['I am glad I met you, {name}. You make me want to be honest.']
  },
  keeper: {
    work: { spot: 'keeper_falls', type: 'fish', dir: 'right' },
    name: 'The Keeper', role: 'Hermit of the Highlands', map: 'highlands',
    personality: 'Soft-spoken, kind, haunted by a past he cannot remember.',
    background: 'Found half-frozen after the Long Storm with no memory. Has guarded the Echo Tarn and its glowing koi ever since.',
    look: { skin: '#c89070', hair: '#9a9a9a', hairStyle: 'long', shirt: '#5a6070', pants: '#3a3a40', extra: 'beard', hat: '#3a3a40' },
    schedule: { morning: ['highlands', 'keeper_falls'], afternoon: ['highlands', 'keeper_tarn'], evening: ['highlands', 'keeper_hut'], night: ['highlands', 'keeper_tarn'] },
    afterEnding: { morning: ['tidehaven', 'lighthouse'], afternoon: ['tidehaven', 'mira_shop'], evening: ['tidehaven', 'plaza_bench'], night: ['tidehaven', 'lighthouse'] },
    loves: ['frost_salmon', 'alpine_char', 'lumen_koi'], likesTier: 1,
    chatter: [
      'The mist rolls in at the same time every day. Like it is keeping an appointment.',
      'I carve fish into the doorframe. One for every day I remember something new.',
      'The koi in the tarn glows brighter when someone kind is near.',
      'Sometimes I dream of a harbor and a little girl with red hair. Then I wake up.',
      'Be careful on the cliffs. The mountain is patient, but it is not gentle.'
    ],
    rainLines: ['Rain up here is half snow and half secret.'],
    nightLines: ['The Lumen rises at night. Watch the water.'],
    highLines: ['I do not remember much, {name}, but I will remember you.']
  }
};

export const NPC_IDS = Object.keys(NPCS);

// Heart events: personal story scenes that trigger when talking at a heart threshold.
export const HEART_EVENTS = {
  mira: [
    { hearts: 3, dialog: [
      { s: 'mira', t: 'Can I tell you something? Every evening I polish my dad\'s old blue lantern.' },
      { s: 'mira', t: 'He used to hang it on the boat so I could see him coming home. I keep thinking if I keep it shiny...' },
      { s: 'mira', t: '...Never mind. That\'s silly.' },
      { choices: [
        { t: 'It is not silly at all.', hearts: { mira: 6 }, then: [{ s: 'mira', t: 'Thanks, {name}. Really.' }] },
        { t: 'Maybe it is time to let go.', hearts: { mira: -2 }, then: [{ s: 'mira', t: 'Maybe. But not today.' }] }
      ] }
    ] },
    { hearts: 6, dialog: [
      { s: 'mira', t: 'I yelled at Brask today. Again. She just stood there and took it.' },
      { s: 'mira', t: 'Part of me wants her to yell back. Then at least it would feel like a fight and not... a funeral.' },
      { s: 'mira', t: 'You are easy to talk to. Has anyone told you that?' }
    ] }
  ],
  brask: [
    { hearts: 3, dialog: [
      { s: 'brask', t: 'Twelve years ago a fishing skiff went missing in the storm. A child was aboard.' },
      { s: 'brask', t: 'Tomas Reed heard and took his boat out. I ordered him to stay. I grabbed his arm.' },
      { s: 'brask', t: 'He pulled free and smiled at me. Said, "Light the lamp, Odile. I\'ll follow it home."' },
      { s: 'brask', t: 'The child was found the next morning, safe on the rocks. Tomas never came back. And the lamp... failed that night.' },
      { s: 'brask', t: 'Mira thinks I sent him. I have never corrected her. Easier to be hated than to make her hate him for leaving.' }
    ] },
    { hearts: 6, dialog: [
      { s: 'brask', t: 'Wren knew the whole story. She told me guilt is just love with nowhere to go.' },
      { s: 'brask', t: 'Maybe one day I will find somewhere to put it.' }
    ] }
  ],
  hollis: [
    { hearts: 3, dialog: [
      { s: 'hollis', t: 'Your grandmother and I made a bet forty years ago: whoever caught the Grandfather Carp first would buy dinner for a year.' },
      { s: 'hollis', t: 'Neither of us ever caught it. So we just... had dinner together every Sunday. For forty years.' },
      { s: 'hollis', t: 'Do not look at me like that. I have something in my eye. It is a fish scale. Probably.' }
    ] }
  ],
  juniper: [
    { hearts: 3, dialog: [
      { s: 'juniper', t: 'I left the city because everything there was new and nothing was loved.' },
      { s: 'juniper', t: 'Here, every old chair has a name and a story. I wanted to make things like that.' },
      { s: 'juniper', t: 'Your grandma\'s rocking chair? I fixed its leg three times. She refused to replace it.' }
    ] }
  ],
  pip: [
    { hearts: 3, dialog: [
      { s: 'pip', t: 'Can I tell you a secret? I was the kid on the skiff. In the storm. I was really little.' },
      { s: 'pip', t: 'Everyone says a man went out looking for me and never came back. I think about him every day.' },
      { s: 'pip', t: 'That\'s why I want to be the best angler ever. So it was worth it. So I was worth it.' },
      { choices: [
        { t: 'You were always worth it, Pip.', hearts: { pip: 6 }, set: { pip_comforted: true }, then: [{ s: 'pip', t: '...Okay. Okay. Thanks.' }] },
        { t: 'Then let\'s become legends together.', hearts: { pip: 4 }, then: [{ s: 'pip', t: 'Deal! Pinky promise! Fish promise!' }] }
      ] }
    ] }
  ],
  fern: [
    { hearts: 3, dialog: [
      { s: 'fern', t: 'Wren would bring two cups of tea to the river and leave one on a stone. For Tomas, she said.' },
      { s: 'fern', t: 'Not as a goodbye. As a placeholder.' }
    ] }
  ],
  selene: [
    { hearts: 3, dialog: [
      { s: 'selene', t: 'My sister used to say the moon is just the sun\'s light, borrowed and given back softer.' },
      { s: 'selene', t: 'I think grief is like that. The love does not go away. It just comes back softer.' }
    ] }
  ],
  kai: [
    { hearts: 3, dialog: [
      { s: 'kai', t: 'Truth time? I do not even want to keep the marlin. I just want to see it up close once.' },
      { s: 'kai', t: 'My dad said it was the most beautiful thing in the sea. He moved away when I was eight. I kept chasing it anyway.' }
    ] }
  ],
  coral: [
    { hearts: 3, dialog: [
      { s: 'coral', t: 'Wren and I used to swim out to the reef at sunrise, two old women racing like girls.' },
      { s: 'coral', t: 'She always won. I let her think I let her win.' }
    ] }
  ],
  bram: [
    { hearts: 3, dialog: [
      { s: 'bram', t: 'Elsie, my wife, sang in Tomas Reed\'s harbor choir. Every Sunday, the whole dock would sing.' },
      { s: 'bram', t: 'After the storm, the choir stopped. After Elsie got sick, I stopped singing too.' },
      { s: 'bram', t: 'Now I just hum while I knead. The dough does not mind a cracked voice.' }
    ] }
  ],
  lena: [
    { hearts: 3, dialog: [
      { s: 'lena', t: 'Want the biggest rumour of all? The Mayor has already signed a draft contract with the Brinewell Company.' },
      { s: 'lena', t: 'Demolition crews arrive at the end of winter. Unless the town gives him a reason to stop.' },
      { s: 'lena', t: 'You did not hear it from me. You heard it from the tea.' }
    ] }
  ],
  mayor: [
    { hearts: 3, dialog: [
      { s: 'mayor', t: 'You think I am a villain. I see it in your face.' },
      { s: 'mayor', t: 'When I was nine, my father lost his boat. No light, no fish, no money. We ate seaweed soup for a winter.' },
      { s: 'mayor', t: 'I swore I would never let Tidehaven be that poor again. Even if I have to sell the very thing that made it Tidehaven.' },
      { choices: [
        { t: 'There might be another way to save the town.', hearts: { mayor: 6 }, set: { mayor_softened: true }, then: [{ s: 'mayor', t: 'Show me, then. I would love nothing more than to be wrong.' }] },
        { t: 'Selling its heart will not save it.', hearts: { mayor: 2 }, then: [{ s: 'mayor', t: 'Hearts do not pay for roofs, {name}.' }] }
      ] }
    ] }
  ],
  rosa: [
    { hearts: 3, dialog: [
      { s: 'rosa', t: 'The night of the Long Storm, Pip slipped out in a tiny skiff to "rescue a seal". He was three.' },
      { s: 'rosa', t: 'A man named Tomas went out after him. Pip came back. Tomas did not.' },
      { s: 'rosa', t: 'I have spent twelve years being grateful and guilty in equal measure.' }
    ] }
  ],
  ezra: [
    { hearts: 3, dialog: [
      { s: 'ezra', t: 'I need to tell someone. I am not just a painter.' },
      { s: 'ezra', t: 'The Brinewell Company sent me to sketch the harbor for their demolition plans. These paintings are survey drawings.' },
      { s: 'ezra', t: 'But the longer I stay, the more I love this place. I cannot hand them those sketches.' },
      { choices: [
        { t: 'Then help us save the lighthouse.', set: { ezra_ally: true }, hearts: { ezra: 8 }, then: [{ s: 'ezra', t: 'If that lighthouse ever shines again, I will tear up their contract in front of the whole town. I promise.' }] },
        { t: 'You should tell the village yourself.', hearts: { ezra: 4 }, then: [{ s: 'ezra', t: 'You are right. I just need the courage. And maybe a reason.' }] }
      ] }
    ] }
  ],
  keeper: [
    { hearts: 3, dialog: [
      { s: 'keeper', t: 'There is a song I hum without knowing it. "Little lantern, blue and bright..."' },
      { s: 'keeper', t: 'Every time I hum it, I feel like someone is waiting for me.' }
    ] }
  ]
};

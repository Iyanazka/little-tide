// NPC roster: personality, background, looks, schedules, gift preferences and daily chatter.
// Schedules map a time period to [mapId, spotName]. null = at home / not visible.
export const NPCS = {
  mira: {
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
  keeper: {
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
  keeper: [
    { hearts: 3, dialog: [
      { s: 'keeper', t: 'There is a song I hum without knowing it. "Little lantern, blue and bright..."' },
      { s: 'keeper', t: 'Every time I hum it, I feel like someone is waiting for me.' }
    ] }
  ]
};

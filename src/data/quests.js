// Quest definitions + story dialogue. Objectives are completed in order.
// Objective kinds: talk, catch, sell, item, visit, secret, deliver, aquarium, furniture, species, visitedCount, secrets, interact, rod
export const QUEST_TYPES = { main: 'Main Story', side: 'Side Quest', request: 'NPC Request', challenge: 'Fishing Challenge', collection: 'Collection', exploration: 'Exploration', hidden: 'Hidden' };

export const QUESTS = [
  // ---------------- MAIN STORY ----------------
  { id: 'm1', type: 'main', title: 'A New Tide', giver: 'brask', auto: true,
    desc: 'You have arrived in Tidehaven to take over Grandma Wren\'s seaside cottage. The harbor master is waiting on the docks.',
    objectives: [
      { kind: 'talk', npc: 'brask', dialog: 'm1_brask', text: 'Talk to Captain Brask on the docks' },
      { kind: 'catch', count: 1, text: 'Catch your first fish (hold Space at the water)' }
    ], rewards: { coins: 60 } },
  { id: 'm2', type: 'main', title: 'Market Day', giver: 'mira', requires: ['m1'], auto: true,
    desc: 'Fish are worth more on a plate than in a bucket. Visit Mira\'s Fish Market in the village.',
    objectives: [
      { kind: 'talk', npc: 'mira', dialog: 'm2_mira', text: 'Meet Mira at the Fish Market' },
      { kind: 'sell', count: 3, text: 'Sell 3 fish' }
    ], rewards: { coins: 100 } },
  { id: 'm2b', type: 'main', title: 'The Mayor\'s Notice', giver: 'mayor', requires: ['m2'], auto: true,
    desc: 'A crowd has gathered in Market Square. Mayor Pike is about to make an announcement.',
    objectives: [
      { kind: 'talk', npc: 'mayor', dialog: 'm2b_mayor', text: 'Hear the Mayor\'s announcement in Market Square' },
      { kind: 'talk', npc: 'mira', dialog: 'm2b_mira', text: 'Check on Mira' },
      { kind: 'talk', npc: 'brask', dialog: 'm2b_brask', text: 'Ask Captain Brask what she thinks' }
    ], rewards: { coins: 80 } },
  { id: 'm3', type: 'main', title: 'Grandma\'s Letters', giver: 'brask', requires: ['m2b'], auto: true,
    desc: 'Mira mentioned Grandma Wren kept a desk full of letters. Maybe one was meant for you.',
    objectives: [
      { kind: 'item', item: 'letter_1', count: 1, text: 'Read the letter in Grandma\'s desk (at home)' },
      { kind: 'talk', npc: 'brask', dialog: 'm3_brask', text: 'Ask Captain Brask about Whispering Woods' }
    ], rewards: { coins: 80, unlock: 'woods' } },
  { id: 'm4', type: 'main', title: 'Whispers in the Woods', giver: 'fern', requires: ['m3'], auto: true,
    desc: 'Grandma wrote: "Start where the trees whisper." Take the boat to Whispering Woods.',
    objectives: [
      { kind: 'visit', map: 'woods', text: 'Travel to Whispering Woods by boat' },
      { kind: 'talk', npc: 'fern', dialog: 'm4_fern', text: 'Find the forest warden' },
      { kind: 'item', item: 'letter_2', count: 1, text: 'Search for Wren\'s letter in a hollow log' },
      { kind: 'catch', count: 2, map: 'woods', text: 'Catch 2 fish in the woods' }
    ], rewards: { coins: 150, unlock: 'lake' } },
  { id: 'm5', type: 'main', title: 'Moonlit Memories', giver: 'selene', requires: ['m4'], auto: true,
    desc: 'The second letter mentioned a lake "where the moon keeps secrets".',
    objectives: [
      { kind: 'visit', map: 'lake', text: 'Travel to Moonlight Lake' },
      { kind: 'talk', npc: 'selene', dialog: 'm5_selene', text: 'Speak with the astronomer' },
      { kind: 'item', item: 'letter_3', count: 1, text: 'Visit the moon altar at night' },
      { kind: 'catch', count: 1, map: 'lake', night: true, text: 'Catch a fish at the lake at night' }
    ], rewards: { coins: 200, unlock: 'coast' } },
  { id: 'm6', type: 'main', title: 'Driftwood Truths', giver: 'coral', requires: ['m5'], auto: true,
    desc: 'An empty boat washed up on the Sunlit Coast after the storm. Nana Coral may know more.',
    objectives: [
      { kind: 'visit', map: 'coast', text: 'Travel to the Sunlit Coast' },
      { kind: 'talk', npc: 'coral', dialog: 'm6_coral', text: 'Ask Nana Coral about the storm' },
      { kind: 'item', item: 'letter_4', count: 1, text: 'Find the buried chest on the beach' },
      { kind: 'talk', npc: 'mira', dialog: 'm6_mira', text: 'Return to Tidehaven and talk to Mira' }
    ], rewards: { coins: 250, unlock: 'highlands' } },
  { id: 'm6b', type: 'main', title: 'Night of the Storm', giver: 'rosa', requires: ['m6'], auto: true,
    desc: 'A violent storm has hit Tidehaven, just like twelve years ago. Something is wrong at the clinic.',
    objectives: [
      { kind: 'talk', npc: 'rosa', dialog: 'm6b_rosa', text: 'Rush to Rosa at the clinic' },
      { kind: 'talk', npc: 'pip', dialog: 'm6b_pip', text: 'Find Pip at the end of the West Pier' },
      { kind: 'talk', npc: 'brask', dialog: 'm6b_brask', text: 'Bring the news to Captain Brask' }
    ], rewards: { coins: 200, hearts: { pip: 10, rosa: 10, brask: 10 } } },
  { id: 'm7', type: 'main', title: 'Keeper of the Mist', giver: 'keeper', requires: ['m6b'], auto: true,
    desc: 'Wren\'s letter says a man with no memory guards a glowing koi high in the Misty Highlands.',
    objectives: [
      { kind: 'visit', map: 'highlands', text: 'Travel to the Misty Highlands' },
      { kind: 'talk', npc: 'keeper', dialog: 'm7_keeper', text: 'Find the Keeper' },
      { kind: 'rod', tier: 3, text: 'Own a Fisherman\'s Rod or better' },
      { kind: 'catch', count: 1, fish: 'lumen_koi', text: 'Catch the Lumen Koi in the Echo Tarn at night' }
    ], rewards: { coins: 400, items: { lumen_scale: 1, letter_5: 1 } } },
  { id: 'm7b', type: 'main', title: 'The Logbook', giver: 'brask', requires: ['m7'], auto: true,
    desc: 'Brask insists the lamp had oil the night of the storm. So why did it go dark? Someone knows more than they say.',
    objectives: [
      { kind: 'talk', npc: 'brask', dialog: 'm7b_brask', text: 'Ask Brask about the night the lamp went out' },
      { kind: 'interact', target: 'lighthouse_search', text: 'Search the lighthouse for the old logbook' },
      { kind: 'interact', target: 'archive', text: 'Search the Town Hall archives (only unlocked at night)' },
      { kind: 'talk', npc: 'hollis', dialog: 'm7b_hollis', text: 'Ask Hollis what he saw that night' },
      { kind: 'talk', npc: 'mayor', dialog: 'm7b_mayor', text: 'Confront Mayor Pike' }
    ], rewards: { coins: 300 } },
  { id: 'm8', type: 'main', title: 'Light the Tide', giver: 'brask', requires: ['m7b'], auto: true,
    desc: 'With the Lumen Scale, the old lighthouse could shine again. But a light is only half of bringing someone home.',
    objectives: [
      { kind: 'talk', npc: 'keeper', dialog: 'm8_keeper', text: 'Show the Lumen Scale to the Keeper' },
      { kind: 'talk', npc: 'brask', dialog: 'm8_brask', text: 'Tell Captain Brask everything' },
      { kind: 'interact', target: 'lighthouse', evening: true, text: 'Light the lighthouse (evening or night)' }
    ], rewards: { coins: 1000, set: { ending: true } } },

  // ---------------- SIDE QUESTS ----------------
  { id: 's_test_line', type: 'side', title: 'Testing the Line', giver: 'hollis', requires: ['m1'],
    offer: [{ s: 'hollis', t: 'So you are Wren\'s grandkid. Let\'s see if it runs in the family. Catch me five fish, any kind.' }],
    desc: 'Hollis wants proof you can handle a rod. Catch 5 fish.',
    objectives: [{ kind: 'catch', count: 5, text: 'Catch 5 fish' }, { kind: 'talk', npc: 'hollis', dialog: 's_hollis_done', text: 'Report to Hollis' }],
    rewards: { coins: 120, hearts: { hollis: 10 } } },
  { id: 's_pip_dream', type: 'side', title: 'Pip\'s Big Dream', giver: 'pip', requires: ['m2'],
    offer: [{ s: 'pip', t: 'Can you catch a RARE fish? A real one? I need to see one for my notebook. Please please please.' }],
    desc: 'Pip wants to see a rare (or better) fish.',
    objectives: [{ kind: 'catch', count: 1, minTier: 2, text: 'Catch a Rare, Epic or Legendary fish' }, { kind: 'talk', npc: 'pip', dialog: 's_pip_done', text: 'Show Pip' }],
    rewards: { coins: 200, hearts: { pip: 10 } } },
  { id: 's_cozy', type: 'side', title: 'Cozy Corners', giver: 'juniper', requires: ['m1'],
    offer: [{ s: 'juniper', t: 'Your grandma\'s cottage looks so empty! Place a couple of furniture pieces and make it yours. Here, take this fern on me.' }],
    offerGive: { furniture: ['plant_fern'] },
    desc: 'Make the cottage feel like home. Place 2 pieces of furniture (interact with a slot at home).',
    objectives: [{ kind: 'furniture', count: 2, text: 'Place 2 pieces of furniture at home' }],
    rewards: { coins: 80, furniture: ['plant_flower'], hearts: { juniper: 8 } } },
  { id: 's_aquarium', type: 'side', title: 'A Window to the Sea', giver: 'pip', requires: ['s_pip_dream'],
    offer: [{ s: 'pip', t: 'Grandma Wren\'s aquarium is still in your cottage, right? Fill it up! Three fish at least! I want to visit!' }],
    desc: 'Display 3 fish in your home aquarium.',
    objectives: [{ kind: 'aquarium', count: 3, text: 'Display 3 fish in your aquarium' }],
    rewards: { coins: 150, decor: ['aq_plant'], hearts: { pip: 6 } } },
  { id: 's_census', type: 'side', title: 'River Census', giver: 'fern', requires: ['m4'],
    offer: [{ s: 'fern', t: 'I count the river\'s fish each season. Will you help? Discover three different species in these woods.' }],
    desc: 'Help Fern count fish. Catch 3 different species in Whispering Woods.',
    objectives: [{ kind: 'catch', count: 3, map: 'woods', distinct: true, text: 'Catch 3 different Woods species' }],
    rewards: { coins: 220, hearts: { fern: 10 } } },
  { id: 's_stars', type: 'side', title: 'Star Swimmers', giver: 'selene', requires: ['m5'],
    offer: [{ s: 'selene', t: 'I have a theory that fish follow the constellations. Could you catch three fish here at night for me?' }],
    desc: 'Catch 3 fish at Moonlight Lake at night.',
    objectives: [{ kind: 'catch', count: 3, map: 'lake', night: true, text: 'Catch 3 fish at the lake at night' }],
    rewards: { coins: 260, hearts: { selene: 10 } } },
  { id: 's_wave', type: 'side', title: 'Wave Rider', giver: 'kai', requires: ['m6'],
    offer: [{ s: 'kai', t: 'Real anglers fish in the rain! Catch something on the coast while it\'s raining or storming. I dare you!' }],
    desc: 'Catch a fish on the Sunlit Coast during rain or a storm.',
    objectives: [{ kind: 'catch', count: 1, map: 'coast', weather: ['rain', 'storm'], text: 'Catch a coastal fish in rain or storm' }],
    rewards: { coins: 300, hearts: { kai: 10 } } },
  { id: 's_shells', type: 'side', title: 'Shell Seeker', giver: 'coral', requires: ['m6'],
    offer: [{ s: 'coral', t: 'Five pearl shells hide on this beach. Find them all, and I\'ll give you something special for that aquarium of yours.' }],
    desc: 'Find 5 pearl shells on the Sunlit Coast.',
    objectives: [{ kind: 'item', item: 'shell', count: 5, text: 'Collect 5 pearl shells' }, { kind: 'talk', npc: 'coral', dialog: 's_coral_done', text: 'Bring them to Nana Coral' }],
    rewards: { coins: 200, decor: ['aq_shell'], hearts: { coral: 10 } } },

  // ---------------- NPC REQUESTS ----------------
  { id: 'r_mira_order', type: 'request', title: 'Mira\'s Special Order', giver: 'mira', requires: ['m2'],
    offer: [{ s: 'mira', t: 'I have a customer who wants a Ruby Snapper. They bite in summer and autumn. Bring me one?' }],
    desc: 'Deliver a Ruby Snapper to Mira.',
    objectives: [{ kind: 'deliver', npc: 'mira', fish: 'ruby_snapper', text: 'Give Mira a Ruby Snapper' }],
    rewards: { coins: 180, hearts: { mira: 10 } } },
  { id: 'r_brask_cod', type: 'request', title: 'Fog on the Water', giver: 'brask', requires: ['m3'],
    offer: [{ s: 'brask', t: 'Wren used to bring me a Fog Cod every winter. Tradition. I would... like that tradition to continue.' }],
    desc: 'Deliver a Fog Cod to Captain Brask. They appear in fog or rain, in autumn and winter.',
    objectives: [{ kind: 'deliver', npc: 'brask', fish: 'fog_cod', text: 'Give Brask a Fog Cod' }],
    rewards: { coins: 250, hearts: { brask: 12 } } },
  { id: 'r_bram_bream', type: 'request', title: 'Bread and Bream', giver: 'bram', requires: ['m2'],
    offer: [{ s: 'bram', t: 'I want to bake a fish pie like Elsie used to make. Bring me a Golden Bream from the Sunlit Coast?' }],
    desc: 'Deliver a Golden Bream to Bram.', objectives: [{ kind: 'deliver', npc: 'bram', fish: 'sea_bream', text: 'Give Bram a Golden Bream' }],
    rewards: { coins: 200, hearts: { bram: 12 } } },
  { id: 'r_rosa_trout', type: 'request', title: 'A Get-Well Gift', giver: 'rosa', requires: ['m2'],
    offer: [{ s: 'rosa', t: 'Old Mrs. Hale is sick and craves Rainbow Trout soup. Could you catch one in Whispering Woods?' }],
    desc: 'Deliver a Rainbow Trout to Rosa.', objectives: [{ kind: 'deliver', npc: 'rosa', fish: 'rainbow_trout', text: 'Give Rosa a Rainbow Trout' }],
    rewards: { coins: 160, hearts: { rosa: 12 } } },
  { id: 's_lena_rumors', type: 'side', title: 'Chasing Rumours', giver: 'lena', requires: ['m2'],
    offer: [{ s: 'lena', t: 'Prove my rumours right! Catch a Harbor Seahorse at night by the docks. Then my gossip becomes history.' }],
    desc: 'Catch a Harbor Seahorse (evening or night, Tidehaven).',
    objectives: [{ kind: 'catch', count: 1, fish: 'harbor_seahorse', text: 'Catch a Harbor Seahorse' }, { kind: 'talk', npc: 'lena', dialog: 's_lena_done', text: 'Tell Lena' }],
    rewards: { coins: 250, hearts: { lena: 10 } } },
  { id: 's_ezra_paint', type: 'side', title: 'Colours of the Sea', giver: 'ezra', requires: ['m3'],
    offer: [{ s: 'ezra', t: 'I want to paint living colour, not just stone. Could you catch me a Sunset Parrotfish and a Coral Wrasse? I only need to look at them.' }],
    desc: 'Catch a Sunset Parrotfish and a Coral Wrasse for Ezra to paint.',
    objectives: [{ kind: 'catch', count: 1, fish: 'sunset_parrotfish', text: 'Catch a Sunset Parrotfish' }, { kind: 'catch', count: 1, fish: 'coral_wrasse', text: 'Catch a Coral Wrasse' }, { kind: 'talk', npc: 'ezra', dialog: 's_ezra_done', text: 'Show them to Ezra' }],
    rewards: { coins: 300, furniture: ['painting_sea'], hearts: { ezra: 12 } } },
  { id: 'q_chickens', type: 'side', title: 'Chicken Chaos', giver: 'bram', requires: ['m2'],
    offer: [{ s: 'bram', t: 'My chickens got out AGAIN. Three of them are loose by the west houses. Could you calm them down and shoo them home? Just give each one a pat.' }],
    desc: 'Catch Bram\'s three runaway chickens near the west houses (interact with each).',
    objectives: [{ kind: 'interact', target: 'chicken', count: 3, text: 'Catch 3 runaway chickens' }, { kind: 'talk', npc: 'bram', dialog: 'q_chickens_done', text: 'Tell Bram' }],
    rewards: { coins: 120, hearts: { bram: 8 } } },
  { id: 'q_ring', type: 'side', title: 'The Lost Ring', giver: 'lena', requires: ['m2b'],
    offer: [{ s: 'lena', t: 'I lost my wedding ring on the beach, somewhere east of the docks. The tide may have covered it. Keep your eyes open for a glint?' }],
    desc: 'Find Lena\'s ring on the beach east of the docks.',
    objectives: [{ kind: 'item', item: 'lena_ring', count: 1, text: 'Search the eastern beach for a glint' }, { kind: 'talk', npc: 'lena', dialog: 'q_ring_done', text: 'Return the ring to Lena' }],
    rewards: { coins: 200, hearts: { lena: 15 } } },
  { id: 'q_delivery', type: 'side', title: 'Morning Delivery', giver: 'bram', requires: ['q_chickens'],
    offer: [{ s: 'bram', t: 'My back aches today. Could you deliver bread to Mira, Hollis and Rosa? They pay me later. Or never. Mostly never.' }],
    desc: 'Deliver Bram\'s bread to three villagers.',
    objectives: [
      { kind: 'talk', npc: 'mira', dialog: 'del_mira', text: 'Deliver bread to Mira' },
      { kind: 'talk', npc: 'hollis', dialog: 'del_hollis', text: 'Deliver bread to Hollis' },
      { kind: 'talk', npc: 'rosa', dialog: 'del_rosa', text: 'Deliver bread to Rosa' }
    ], rewards: { coins: 150, hearts: { bram: 6, mira: 3, hollis: 3, rosa: 3 } } },
  { id: 'q_choir', type: 'side', title: 'The Harbor Choir', giver: 'bram', requires: ['m7b'],
    offer: [{ s: 'bram', t: 'If Tomas comes home, I want the harbor choir to greet him. Will you help me recruit singers? Mira, Lena and Pip would be perfect.' }],
    desc: 'Recruit singers for the harbor choir.',
    objectives: [
      { kind: 'talk', npc: 'mira', dialog: 'choir_mira', text: 'Ask Mira to sing' },
      { kind: 'talk', npc: 'lena', dialog: 'choir_lena', text: 'Ask Lena to sing' },
      { kind: 'talk', npc: 'pip', dialog: 'choir_pip', text: 'Ask Pip to sing' }
    ], rewards: { coins: 250, set: { choir: true }, hearts: { bram: 10 } } },
  { id: 'c_fund', type: 'challenge', title: 'Save the Harbor', giver: 'mayor', requires: ['m2b'], auto: true,
    desc: 'Mayor Pike wants to sell the harbor because the town is broke. Donate to the Harbor Fund at the Town Hall door before the end of Winter. 20,000 coins would make the sale unnecessary.',
    objectives: [{ kind: 'fund', count: 20000, text: 'Raise 20,000 coins for the Harbor Fund' }],
    rewards: { coins: 0, set: { fund_done: true } } },
  { id: 'h_duck', type: 'hidden', title: 'Quack?', hidden: true,
    desc: 'Something yellow and squeaky lives in the village pond.',
    objectives: [{ kind: 'catch', count: 1, fish: 'rubber_duck', text: 'Catch... a duck?' }], rewards: { coins: 77 } },
  { id: 'r_keeper_salmon', type: 'request', title: 'A Taste of Home', giver: 'keeper', requires: ['m7'],
    offer: [{ s: 'keeper', t: 'I remember a taste... silver fish, cooked over a harbor fire. Could you bring me a Silver Sardine?' }],
    desc: 'Bring the Keeper a Silver Sardine from Tidehaven.',
    objectives: [{ kind: 'deliver', npc: 'keeper', fish: 'silver_sardine', text: 'Give the Keeper a Silver Sardine' }],
    rewards: { coins: 150, hearts: { keeper: 15 } } },

  // ---------------- CHALLENGES / COLLECTION / EXPLORATION ----------------
  { id: 'c_ledger', type: 'collection', title: 'Angler\'s Ledger', requires: ['m2'], auto: true,
    desc: 'Discover 15 different species of fish.', objectives: [{ kind: 'species', count: 15, text: 'Discover 15 species' }],
    rewards: { coins: 500, furniture: ['trophy'] } },
  { id: 'c_master', type: 'collection', title: 'Master of Tides', requires: ['c_ledger'], auto: true,
    desc: 'Discover 30 different species of fish.', objectives: [{ kind: 'species', count: 30, text: 'Discover 30 species' }],
    rewards: { coins: 1500 } },
  { id: 'ch_storm', type: 'challenge', title: 'Storm Chaser', requires: ['m3'], auto: true,
    desc: 'Brave the weather. Catch 3 fish during a storm.', objectives: [{ kind: 'catch', count: 3, weather: ['storm'], text: 'Catch 3 fish in a storm' }],
    rewards: { coins: 250 } },
  { id: 'ch_epic', type: 'challenge', title: 'Lucky Strike', requires: ['m2'], auto: true,
    desc: 'Catch an Epic fish.', objectives: [{ kind: 'catch', count: 1, minTier: 3, text: 'Catch an Epic or Legendary fish' }],
    rewards: { coins: 400 } },
  { id: 'ch_twenty', type: 'challenge', title: 'Busy Bobber', requires: ['m1'], auto: true,
    desc: 'Catch 25 fish in total.', objectives: [{ kind: 'catch', count: 25, text: 'Catch 25 fish' }],
    rewards: { coins: 300 } },
  { id: 'e_wanderer', type: 'exploration', title: 'Wanderer', requires: ['m3'], auto: true,
    desc: 'Set foot on all five islands.', objectives: [{ kind: 'visitedCount', count: 5, text: 'Visit all 5 areas' }],
    rewards: { coins: 300 } },
  { id: 'e_secrets', type: 'exploration', title: 'Secret Keeper', requires: ['m1'], auto: true,
    desc: 'Discover hidden places and objects. Look for glints and odd things.', objectives: [{ kind: 'secrets', count: 8, text: 'Discover 8 secrets' }],
    rewards: { coins: 400 } },

  // ---------------- HIDDEN ----------------
  { id: 'h_bottle', type: 'hidden', title: 'Message in a Bottle', hidden: true,
    desc: 'The note reads: "To whoever finds this: the stone that echoes knows my name. - T."',
    objectives: [{ kind: 'secret', id: 'echo_stone', text: 'Find the stone that echoes' }],
    rewards: { coins: 300, hearts: { keeper: 10 } } },
  { id: 'h_fairy', type: 'hidden', title: 'The Fairy Bargain', hidden: true,
    desc: 'The mushroom ring in Whispering Woods hums faintly. Perhaps it wakes at night.',
    objectives: [{ kind: 'secret', id: 'fairy_ring_night', text: 'Return to the fairy ring at night' }],
    rewards: { coins: 100, items: { moss_charm: 1 } } },
];
export const QUEST_BY_ID = Object.fromEntries(QUESTS.map((q) => [q.id, q]));

export const DIALOGS = {
  m1_brask: [
    { s: 'brask', t: 'So you are Wren\'s grandchild. {name}, was it? You have her eyes. Probably her stubbornness too.' },
    { s: 'brask', t: 'I am Captain Odile Brask, harbor master. Welcome to Tidehaven.' },
    { s: 'brask', t: 'It used to be livelier. That lighthouse has been dark for twelve years.' },
    { choices: [
      { t: 'Why is the lighthouse dark?', set: { asked_lighthouse: true }, then: [
        { s: 'brask', t: 'The Long Storm. We lost a good man that night. Nobody has had the heart to light it since.' },
        { s: 'brask', t: '...Some stories are better heard from the people who lived them. Not today.' }] },
      { t: 'I came here to fish!', hearts: { brask: 3 }, then: [{ s: 'brask', t: 'Ha! Then you really are Wren\'s kin.' }] }
    ] },
    { s: 'brask', t: 'Your grandmother\'s rod is yours now. Face the water, hold SPACE (or the Fish button) to charge, release to cast.' },
    { s: 'brask', t: 'When the bobber dips, press again to hook it. Then keep the fish inside the green bar until it gives up.' },
    { s: 'brask', t: 'Go on. The sea is waiting.' }
  ],
  m2_mira: [
    { s: 'mira', t: 'A new face! You must be Wren\'s grandkid. I\'m Mira. I buy fish, I sell fish, I judge fish.' },
    { s: 'mira', t: 'Did Brask tell you about the lighthouse? Of course she did.' },
    { s: 'mira', t: 'She loves telling that story. She just leaves out the part where she sent my father out into that storm.' },
    { choices: [
      { t: 'I am so sorry, Mira.', hearts: { mira: 6 }, set: { empathy_mira: true }, then: [{ s: 'mira', t: '...Thanks. Most people just change the subject.' }] },
      { t: 'Maybe there is more to the story.', hearts: { mira: -2 }, set: { defended_brask: true }, then: [{ s: 'mira', t: 'More to the story? My dad is gone. That is the whole story.' }] }
    ] },
    { s: 'mira', t: 'Anyway. Bring me fish and I\'ll pay you fair. Sell a few to get started.' },
    { s: 'mira', t: 'Oh, and Wren kept a desk full of letters. Half the village got one at some point. Maybe she left one for you.' }
  ],
  m3_brask: [
    { s: 'brask', t: 'A letter from Wren. Of course she left a trail of breadcrumbs. That woman loved a mystery.' },
    { s: 'brask', t: '"Start where the trees whisper"... That is Whispering Woods, up the river channel.' },
    { s: 'brask', t: 'I can take you. Boat fees are usually 40 coins, but the first trip to a new island is on me.' },
    { s: 'brask', t: 'Use any boat at a dock to travel. And {name}... whatever you find, come back and tell me. Please.' }
  ],
  m4_fern: [
    { s: 'fern', t: 'The trees told me someone new had arrived. You walk like Wren. Light on your heels.' },
    { s: 'fern', t: 'I am Fern. I keep these woods. Your grandmother fished my river every autumn.' },
    { s: 'fern', t: 'She would sit by the water and talk to the fish. She said they carried messages.' },
    { s: 'fern', t: 'Once she hid something in the old hollow log, east of the bridge. She said someone she loved would come looking.' },
    { s: 'fern', t: 'I suppose that someone is you.' }
  ],
  m5_selene: [
    { s: 'selene', t: 'Oh! A visitor. Forgive me, I was counting stars. In daylight. Badly.' },
    { s: 'selene', t: 'I\'m Selene. These ruins were an old moon observatory. People came here to make wishes for the lost.' },
    { s: 'selene', t: 'Wren came here every year. She would kneel at the altar on the island, right as night fell.' },
    { s: 'selene', t: 'The altar only wakes in moonlight. Visit it at night, and maybe it will answer you too.' }
  ],
  m6_coral: [
    { s: 'coral', t: 'Come here, let me look at you. Yes. Wren\'s chin. Wren\'s trouble.' },
    { s: 'coral', t: 'You want to know about the storm. Sit down, child.' },
    { s: 'coral', t: 'The morning after, an empty boat washed up here. Tomas Reed\'s boat. Everyone said he was gone.' },
    { s: 'coral', t: 'But that same week, highland traders passed through. They had pulled a man from the water, half-frozen. He did not know his own name.' },
    { s: 'coral', t: 'They took him up the mountain to heal. I told Wren. She went looking every spring after.' },
    { s: 'coral', t: 'She buried her notes in a chest by the western driftwood. Look for something glinting in the sand.' }
  ],
  m6_mira: [
    { s: 'mira', t: '{name}? You look like you swallowed a jellyfish. What is it?' },
    { choices: [
      { t: 'Tell her everything: Tomas may be alive.', set: { told_mira: true }, hearts: { mira: 6 }, then: [
        { s: 'mira', t: '...What?' },
        { s: 'mira', t: 'No. No, don\'t do that. Don\'t give me that kind of hope. I buried that hope twelve years ago.' },
        { s: 'mira', t: 'And Wren KNEW? She knew and she never told me?!' },
        { s: 'mira', t: '...I need to be alone. Just... go find him. If he\'s real, bring him home.' }] },
      { t: 'Wait until you are sure.', set: { waited_mira: true }, then: [
        { s: 'player', t: 'Nothing. Just tired from the boat ride.' },
        { s: 'mira', t: 'Liar. But fine. Whatever it is, I\'m here when you\'re ready.' }] }
    ] }
  ],
  m2b_mayor: [
    { s: 'narrator', t: 'A small crowd fills Market Square. Mayor Pike climbs onto a crate and clears his throat.' },
    { s: 'mayor', t: 'Citizens of Tidehaven! I bring GLORIOUS news!' },
    { s: 'mayor', t: 'The Brinewell Company will buy our harbor and build a modern marina! Jobs! Tourists! Shiny things!' },
    { s: 'mayor', t: 'Of course, certain... outdated structures must go. Like that dreadful dark lighthouse. Demolition begins at the end of winter.' },
    { s: 'narrator', t: 'The square goes silent. Somewhere, a gull drops a fish.' },
    { choices: [
      { t: 'You cannot just tear down the lighthouse!', set: { opposed_mayor: true }, hearts: { mayor: -2, mira: 3 }, then: [{ s: 'mayor', t: 'I can, young newcomer, and I will. Unless this town proves the harbor still has a heart. Which it does not.' }] },
      { t: 'Why does the town need to sell?', hearts: { mayor: 3 }, then: [{ s: 'mayor', t: 'Because the boats are old, the young people are leaving, and the coffers are empty! Somebody has to make hard choices.' }] }
    ] },
    { s: 'mayor', t: 'Good day! Cake is available at the bakery. I paid for it. With town money.' }
  ],
  m2b_mira: [
    { s: 'mira', t: 'Did you HEAR him? Tear down the lighthouse? My father\'s lighthouse?' },
    { s: 'mira', t: 'And Brask just stood there. Of course she did. She probably wants it gone. One less reminder of what she did.' },
    { s: 'mira', t: 'I am not letting this happen, {name}. Not without a fight.' }
  ],
  m2b_brask: [
    { s: 'brask', t: '...You want to know if I will fight the Mayor.' },
    { s: 'brask', t: 'I have no right to defend that lighthouse. It went dark on my watch.' },
    { s: 'brask', t: 'But Wren believed in it. Maybe her letters can do what I cannot. Have you looked in her desk yet?' }
  ],
  m6b_rosa: [
    { s: 'narrator', t: 'Thunder shakes the windows. Rosa is pacing the clinic, soaked to the bone.' },
    { s: 'rosa', t: '{name}! Pip is gone! He left a note: "Going to catch a seahorse for {name}. Back before the rain."' },
    { s: 'rosa', t: 'He went to the West Pier. In THIS. Twelve years ago it was exactly like this. Exactly like this!' },
    { choices: [
      { t: 'I will find him. Stay here.', hearts: { rosa: 5 }, then: [{ s: 'rosa', t: 'Please. Please bring him home.' }] },
      { t: 'Get Brask. I am going now!', set: { called_brask: true }, then: [{ s: 'rosa', t: 'Go! I will run to the harbor office!' }] }
    ] }
  ],
  m6b_pip: [
    { s: 'narrator', t: 'At the end of the pier, a small shape clings to a post as waves crash over the planks.' },
    { s: 'pip', t: '{name}?! I... I caught a seahorse but then the waves came and I got scared and I could not move...' },
    { s: 'player', t: 'I have you. Hold on to me. We are going home.' },
    { s: 'narrator', t: 'Step by step, you carry Pip back along the shaking pier. Behind you, the dark lighthouse stands useless against the storm.' },
    { s: 'pip', t: 'If the lighthouse was lit, I would have seen the way back...' }
  ],
  m6b_brask: [
    { s: 'narrator', t: 'Half the village has gathered at the harbor office. Mira, Rosa, Bram, even the Mayor.' },
    { s: 'brask', t: 'Thank the tides. Pip is safe.' },
    { s: 'brask', t: '...No. I am done hiding. Everyone should hear this.' },
    { s: 'brask', t: 'Twelve years ago I did NOT send Tomas Reed into the storm. I begged him to stay. He went to find a lost child. Little Pip.' },
    { s: 'brask', t: 'He asked me to keep the lamp burning so he could follow it home. And I failed. The lamp went out on my watch.' },
    { s: 'mira', t: '...You let me hate you for twelve years. Why?!' },
    { s: 'brask', t: 'Because hating me was easier than hating him for leaving you. You were nine, Mira.' },
    { cond: 'told_mira', s: 'mira', t: 'And {name} says he might still be alive. Up in the Highlands. Is that true?' },
    { cond: '!told_mira', s: 'player', t: 'There is something else. Grandma Wren believed Tomas survived. He might be in the Misty Highlands.' },
    { s: 'mira', t: '...Then go. Find him. Please.' },
    { s: 'mayor', t: '*ahem* Perhaps... the demolition can wait until this is settled.' }
  ],
  s_lena_done: [{ s: 'lena', t: 'A real seahorse! I am writing this down. "Rumour confirmed by {name}." Here, a little reward.' }],
  s_ezra_done: [{ s: 'ezra', t: 'Look at those colours. I could never invent these. Take this painting. It is the first one I made just for love.' }],
  m7b_brask: [
    { s: 'brask', t: 'Here. The old lighthouse key. I have carried it for twelve years and never used it.' },
    { s: 'brask', t: 'There is something I never told anyone. That night, I checked the oil tank myself at sunset. It was nearly EMPTY.' },
    { s: 'brask', t: 'The delivery boat should have come that morning. It never did. I always thought it was the storm.' },
    { s: 'brask', t: 'The keeper\'s logbook is still in the lamp room. If anything was written down, it is there.' }
  ],
  m7b_log: [
    { s: 'narrator', t: 'Dust and salt cover everything. In the lamp room, a swollen leather logbook lies under a broken chair.' },
    { s: 'narrator', t: '"Oil delivery CANCELLED by order of the Harbor Office. Signed: T. Pike, harbor clerk."' },
    { s: 'narrator', t: 'T. Pike. Thaddeus Pike. Twelve years ago, the Mayor was the harbor clerk.' },
    { s: 'narrator', t: 'The town records would be in the Town Hall archive. Its back door is only left open at night.' }
  ],
  m7b_archive: [
    { s: 'narrator', t: 'The archive is cold and silent. A ledger is bookmarked with a dried sea-lavender sprig.' },
    { s: 'narrator', t: '"Budget order: cancel lighthouse oil for the season. Too costly. - Mayor Augustus Pike."' },
    { s: 'narrator', t: 'Below it, in shaky young handwriting: "I tried to change his mind. I am so sorry. - Thaddeus."' },
    { s: 'narrator', t: 'The old Mayor ordered it. His son signed it. And the son grew up to become Mayor himself.' }
  ],
  m7b_hollis: [
    { s: 'hollis', t: '...So you found it. I wondered if anyone ever would.' },
    { s: 'hollis', t: 'That night I saw young Thaddeus running down the dock in the storm, dragging an oil can twice his size.' },
    { s: 'hollis', t: 'He was too late. The lamp was already out. He sat on the dock crying until dawn.' },
    { s: 'hollis', t: 'He has been trying to tear that lighthouse down ever since. Some people bury their guilt. Thaddeus wants to demolish his.' }
  ],
  m7b_mayor: [
    { s: 'mayor', t: '{name}. You look like a person holding a very old ledger.' },
    { s: 'mayor', t: '...Yes. I signed it. My father said the town could not afford the oil. I was nineteen. I did what I was told.' },
    { s: 'mayor', t: 'When I realized, I tried to bring the oil myself. The waves... I could not reach the door in time.' },
    { s: 'mayor', t: 'Every day I see that dark tower and I see Tomas Reed\'s boat not coming home. I wanted it GONE.' },
    { choices: [
      { t: 'The whole town deserves to know.', set: { exposed_mayor: true }, hearts: { mayor: -4, mira: 4 }, then: [{ s: 'mayor', t: '...You are right. They do. But please, let me be the one to tell them.' }] },
      { t: 'You were a kid. Help us light it, and make it right.', set: { mayor_redeemed: true }, hearts: { mayor: 12 }, then: [{ s: 'mayor', t: 'You would give me that chance? ...Then I will stand on that dock when the light returns. And I will tell them everything myself.' }] }
    ] },
    { s: 'mayor', t: 'Whatever happens, the demolition is on hold. I owe Tidehaven at least that much.' }
  ],
  q_chickens_done: [{ s: 'bram', t: 'All three home and grumpy! You are a natural chicken whisperer. Take this, and a bun for the road.' }],
  q_ring_done: [{ s: 'lena', t: 'My ring! My Ollie gave me this before he sailed off to sea forty years ago. He came back, you know. They do come back sometimes.' }],
  del_mira: [{ s: 'mira', t: 'Bread from Bram? Tell him I\'ll pay him in fish heads. He loves that. He does not love that.' }],
  del_hollis: [{ s: 'hollis', t: 'Is this the cinnamon one? It is not. Fine. I will eat it anyway. Angrily.' }],
  del_rosa: [{ s: 'rosa', t: 'Oh, how sweet. Pip will eat all of this before lunch. Thank you, {name}.' }],
  choir_mira: [{ s: 'mira', t: 'Sing? Me? ...Dad used to sing me "Little Lantern" every night. Fine. For him, I will sing.' }],
  choir_lena: [{ s: 'lena', t: 'I sang soprano for thirty years before my voice "matured". I am IN.' }],
  choir_pip: [{ s: 'pip', t: 'I can sing SO loud. Is loud good? Loud is good, right? I am going to practise right now.' }],
  m7_keeper: [
    { s: 'keeper', t: 'A traveller. It has been a long time since anyone climbed this high.' },
    { s: 'keeper', t: 'That scarf... A woman used to visit me wearing one just like it. Every spring.' },
    { s: 'keeper', t: 'She told me stories about a harbor, and a girl with red hair who sold fish. Then one spring she did not come.' },
    { choices: [
      { t: 'Your name is Tomas Reed.', set: { told_name: true }, hearts: { keeper: 5 }, then: [
        { s: 'keeper', t: 'Tomas...' },
        { s: 'keeper', t: 'It feels like an old song I forgot I knew.' }] },
      { t: 'Do you remember Tidehaven?', then: [{ s: 'keeper', t: 'Tidehaven. A lighthouse. A blue lantern. I... I am not sure.' }] }
    ] },
    { s: 'keeper', t: 'She left a letter with me, for "the one who comes after". I think it is for you.' },
    { s: 'keeper', t: 'But first, the Lumen Koi rises in the Echo Tarn at night. It sheds a scale only for those with steady hands.' },
    { s: 'keeper', t: 'You will need a strong rod. A Fisherman\'s Rod at least. Show me you can catch it, and the letter is yours.' }
  ],
  m8_keeper: [
    { s: 'keeper', t: 'The Lumen Scale. It is warm, like holding a sunrise.' },
    { s: 'keeper', t: 'Wren\'s letter said a lighthouse in Tidehaven has been dark since the night I lost my name.' },
    { s: 'keeper', t: 'I am frightened, {name}. What if I go back and I am not who they remember?' },
    { choices: [
      { t: 'You do not have to be. You just have to come home.', hearts: { keeper: 8 }, then: [{ s: 'keeper', t: '...Then I will come. Light the lamp. I will follow it home.' }] },
      { t: 'Mira has been waiting twelve years.', hearts: { keeper: 4 }, then: [{ s: 'keeper', t: 'Mira. Little lantern. ...Yes. I will come.' }] }
    ] },
    { s: 'narrator', t: 'The Keeper packs his carvings and follows you down the mountain.' }
  ],
  m8_brask: [
    { s: 'brask', t: '{name}. Who is that with... no. No, it cannot be.' },
    { s: 'keeper', t: 'Odile. I remember your hand on my arm. You told me to stay.' },
    { s: 'brask', t: 'Tomas... I should have held on tighter. I should have kept the lamp burning.' },
    { s: 'keeper', t: 'You held on as tight as anyone could. Let us light it now. Together.' },
    { s: 'brask', t: 'Take the scale to the lighthouse when the sun goes down, {name}. The whole village will see.' }
  ],
  ending: [
    { s: 'narrator', t: 'You place the Lumen Scale in the old lamp. For a moment, nothing.' },
    { s: 'narrator', t: 'Then light pours out across the harbor, soft and gold, reaching the farthest waves.' },
    { s: 'mira', t: 'The lighthouse...? Who...' },
    { s: 'keeper', t: 'Little lantern.' },
    { s: 'mira', t: '...Dad?' },
    { cond: 'told_mira', s: 'mira', t: 'You came back. {name} told me, and I didn\'t dare believe it. You actually came back.' },
    { cond: '!told_mira', s: 'mira', t: 'This... this isn\'t real. {name}, is this real?!' },
    { s: 'keeper', t: 'I don\'t remember everything. But I remember this light. And I remember you.' },
    { s: 'mira', t: 'I was so angry. At the sea, at Brask, at Wren, at you for leaving.' },
    { s: 'brask', t: 'It was my fault, Mira. All of it. I let you believe I sent him because the truth was harder.' },
    { s: 'keeper', t: 'It was no one\'s fault. A child was lost, and I went. I would go again.' },
    { cond: 'empathy_mira', s: 'mira', t: '...Odile. I\'m sorry. For twelve years of glaring at you over fish.' },
    { cond: '!empathy_mira', s: 'mira', t: '...I can\'t forgive everything tonight. But I can stop hating. That\'s a start.' },
    { s: 'brask', t: 'That is more than I ever hoped for.' },
    { cond: 'mayor_redeemed', s: 'mayor', t: 'Everyone, there is something I must confess. Twelve years ago, I signed the order that let this lamp go dark. I am sorry. I will spend the rest of my life making it right.' },
    { cond: 'exposed_mayor', s: 'mira', t: 'We all read the ledger, Mayor. Twelve years of lies.' },
    { cond: 'exposed_mayor', s: 'mayor', t: 'I know. I do not ask forgiveness. Only that you let me help rebuild what I broke.' },
    { s: 'keeper', t: 'Thaddeus. I saw a boy on the dock that night, carrying oil through the storm. That was you, wasn\'t it? Thank you for trying.' },
    { s: 'mayor', t: '...I... I have seen enough. A harbor that brings its people home is worth more than any marina.' },
    { cond: 'choir', s: 'narrator', t: 'Bram raises his hand, and the new harbor choir begins to sing "Little Lantern". Tomas joins in on the second verse.' },
    { cond: 'ezra_ally', s: 'ezra', t: 'Then this belongs in the sea. *rips the Brinewell contract in half*' },
    { cond: '!ezra_ally', s: 'ezra', t: 'Mayor, there is something you should know about my paintings. Tomorrow. Tonight, we celebrate.' },
    { s: 'mayor', t: 'The demolition is cancelled! The lighthouse stays! And I will personally fund a new choir.' },
    { s: 'bram', t: 'A choir! Tomas, you will lead it again? Elsie would have loved this.' },
    { cond: 'pip_comforted', s: 'pip', t: 'Mister! You were the one who looked for me! THANK YOU! I became an angler because of you!' },
    { s: 'narrator', t: 'That night, the whole village gathers at the harbor. Lanterns float out over the water.' },
    { s: 'narrator', t: 'Somewhere, you are sure, Grandma Wren is smiling.' },
    { s: 'narrator', t: 'Thank you for playing the story of Little Tide. The sea is still full of fish to discover.' }
  ],
  s_hollis_done: [
    { s: 'hollis', t: 'Five fish! Not bad. Not Wren-good, but not bad.' },
    { s: 'hollis', t: 'Here. Some coin. Spend it in my shop. That is how this works.' }
  ],
  s_pip_done: [
    { s: 'pip', t: 'WHOA. It\'s SO shiny! I\'m drawing it right now. Hold still. No, the fish. Hold the fish still.' },
    { s: 'pip', t: 'Here! My savings! A true angler pays for knowledge!' }
  ],
  s_coral_done: [
    { s: 'coral', t: 'Five shells! The ocean must like you.' },
    { s: 'coral', t: 'Take this giant shell. Put it in your aquarium. Fish love a fancy house as much as anyone.' }
  ],
};

export const LETTERS = {
  letter_1: {
    title: 'To my dearest grandchild',
    body: 'If you are reading this, the cottage is yours now. Please water the ferns, and feed Biscuit (the old koi in the pond - he will pretend he does not know you).\n\nThere is something I never finished. Twelve years ago, on the night of the Long Storm, Tidehaven lost a man named Tomas Reed. I have spent every year since trying to understand what really happened.\n\nI hid my letters in the places I loved most. Find them, and you will find the truth.\n\nStart where the trees whisper.\n\nAll my love, forever and always,\nGrandma Wren'
  },
  letter_2: {
    title: 'Under the oldest trees',
    body: 'Tomas was like a son to me. Everyone believes Odile Brask sent him out into the storm. That is not true.\n\nA child\'s skiff was lost that night. Tomas heard, and he went. Odile tried to stop him - she grabbed his arm on the dock. He asked her to light the lamp so he could follow it home.\n\nThe lamp failed. The child was found safe. Tomas never returned.\n\nOdile has let Mira hate her for twelve years rather than let her blame her father. That is the kind of person Odile is.\n\nThe rest, I wrote down at the lake, where the moon keeps secrets.\n\n- W.'
  },
  letter_3: {
    title: 'By moonlight',
    body: 'I come here every year to wish, but wishing is not enough.\n\nAfter the storm, Tomas\'s boat washed up on the Sunlit Coast. Empty. I wept for a week.\n\nBut Nana Coral told me something I could never prove: highland traders pulled a man from the water that same week, a man with no memory.\n\nAsk her. She tells it better than I do.\n\n- W.'
  },
  letter_4: {
    title: 'Buried in the sand',
    body: 'I found him, little one.\n\nTomas lives in the Misty Highlands. He does not remember us. He tends a tarn with a glowing fish he calls the Lumen, and he carves little fish into his doorframe every time he remembers something new.\n\nI visited every spring and told him stories, hoping one would bring him back. I never told Mira. I was too afraid of breaking her heart twice.\n\nMaybe you will be braver than me.\n\n- W.'
  },
  letter_5: {
    title: 'For the one who comes after',
    body: 'If you have reached this letter, you have climbed the mountain and met him. Thank you.\n\nI am old, and I could not finish this. But you are young, and the sea is generous to the patient.\n\nThe Lumen Koi sheds a scale of living light. Placed in the old lamp, it could light Tidehaven again - bright enough for anyone, anywhere, to find their way home.\n\nBring him home. Bring all of them home: Mira from her anger, Odile from her guilt, Tomas from the mist.\n\nAnd then, my darling, go fishing. Simply for the joy of it.\n\nGrandma Wren'
  },
  bottle_msg: {
    title: 'A faded note in a bottle',
    body: 'To whoever finds this:\n\nI do not know my name. I know a lighthouse, a blue lantern, and the sound of a harbor bell.\n\nThe stone that echoes knows my name. I tell it every night, hoping one day it will tell me back.\n\n- T.'
  }
};

export const SECRETS = {
  tidepool_coin: { title: 'Tide Pool Treasure', text: 'Something glints between the anemones. You found 60 coins!', coins: 60 },
  tide_bottle: { title: 'Message in a Bottle', text: 'A bottle bobs against the pier. There is a note inside!', item: 'bottle_msg', quest: 'h_bottle' },
  fairy_ring: { title: 'Fairy Ring', text: 'The mushrooms hum faintly, like they are waiting for something. Maybe they wake at night...', quest: 'h_fairy', repeat: true },
  fairy_ring_night: { title: 'The Fairy Bargain', text: 'The ring glows! Tiny lights dance around you and leave a mossy charm in your hand.' },
  hollow_log: { title: 'The Hollow Log', text: 'Inside the hollow log, wrapped in oilcloth: a letter in Grandma Wren\'s handwriting.', item: 'letter_2' },
  spring_coin: { title: 'Wishing Coins', text: 'Old coins rest in the shallows of the Hidden Spring. Someone made a lot of wishes. You found 120 coins.', coins: 120 },
  hidden_spring: { title: 'The Hidden Spring', text: 'A secret spring, hidden by the trees. Jewel-bright fish dart in the water.' },
  moon_altar: { title: 'Moon Altar', text: 'The altar glows silver under the night sky. A letter rests on the stone, untouched by rain.', item: 'letter_3', night: true, dayText: 'The altar is cold stone in daylight. Selene said it wakes at night.' },
  star_rock: { title: 'Fallen Star', text: 'A crystal that hums like a tuning fork. Selene would love this. You found 150 coins wedged beneath it.', coins: 150 },
  lake_coin: { title: 'Forgotten Purse', text: 'A tiny purse snagged in the reeds. 80 coins!', coins: 80 },
  buried_chest: { title: 'Buried Chest', text: 'You dig where the sand glints and find an old chest! Inside: 200 coins and a letter.', item: 'letter_4', coins: 200 },
  echo_stone: { title: 'The Echo Stone', text: 'You whisper "hello" and the stone answers in an old man\'s voice: "...Tomas... Tomas..." A small stone flakes off in your hand.', item: 'echo_stone' },
  highland_coin: { title: 'Climber\'s Cache', text: 'A climber\'s stash, long forgotten. 150 coins!', coins: 150 },
  lena_ring: { title: 'A Silver Ring', text: 'Half-buried in the wet sand: a worn silver ring engraved "O + L".', item: 'lena_ring' },
  golden_gull: { title: 'The Golden Gull', text: 'The seagull glitters like a coin, squawks, and drops something shiny at your feet. 150 coins!', coins: 150 },
  wren_word: { title: 'A Whisper', text: 'For a moment you smell lavender and hear a familiar laugh. "Fish gently, love loudly, little one." 100 coins appear in your pocket.', coins: 100 },
  shell_1: { title: 'Pearl Shell', text: 'You found a pearl shell!', item: 'shell', small: true },
  shell_2: { title: 'Pearl Shell', text: 'You found a pearl shell!', item: 'shell', small: true },
  shell_3: { title: 'Pearl Shell', text: 'You found a pearl shell!', item: 'shell', small: true },
  shell_4: { title: 'Pearl Shell', text: 'You found a pearl shell!', item: 'shell', small: true },
  shell_5: { title: 'Pearl Shell', text: 'You found a pearl shell!', item: 'shell', small: true },
};

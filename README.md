# Little Tide

A cozy top-down pixel-art fishing and life-simulation game built with **Phaser 3**, **Vite**, **Howler.js** and **IndexedDB**, packaged for Android with **Capacitor**.

You arrive in Tidehaven to take over Grandma Wren's cottage, fish across five islands, fill your aquarium, befriend the villagers, and uncover what really happened on the night the lighthouse went dark.

## Play

- **Web:** `npm install` then `npm run dev` and open the printed URL (desktop or phone on the same network).
- **Android:** every push to `main` runs the GitHub Action *Build Android APK*. Download `LittleTide.apk` from the latest **Release** (or the workflow artifact) and install it on your phone.

### Controls
| Action | Keyboard | Touch |
|---|---|---|
| Move / run | WASD or arrows, Shift to run | Joystick (push fully to run) |
| Interact / talk | E | Talk |
| Cast, hook, reel | Space (hold to charge, release to cast) | Fish |
| Bag / Fish Book / Journal / Map / Gear | I / B / J / M / G | HUD buttons |
| Menu & settings | Esc | Gear button |

## Features
- 5 explorable maps (Tidehaven Village, Whispering Woods, Moonlight Lake, Sunlit Coast, Misty Highlands) plus your cottage interior, built as Phaser tilemaps with collision layers, animated water and waterfalls, swaying trees and seasonal palettes.
- 56 fish species with distinct body shapes (puffers, angelfish, rays, sharks, seahorses, anglerfish, eels...) with rarity, habitat, season, weather and time preferences, sizes, records and an encyclopedia with silhouettes.
- Full fishing loop: charge and cast, bobber and line, nibbles and bites, a timing/tension minigame whose difficulty depends on the fish, weather and your gear.
- 9 rods, each with its own look in the shop and in your hands (bamboo, fiberglass, carbon, coral, a glowing Lumen Rod...), 5 upgrade tracks, fish market, tackle shop, carpenter (furniture, aquarium decor, home and tank upgrades), shipping bin, boat travel with fares.
- 15 NPCs (baker, innkeeper, mayor, nurse, painter and more) with personalities, schedules, friendship hearts, gifts and heart events.
- 10-chapter main story (including the Mayor's demolition plan and a storm-night rescue) with dialogue choices that change the ending, plus side quests, NPC requests, challenges, collection, exploration and hidden quests. Five letters from Grandma Wren to collect.
- Day/night cycle with dynamic lighting and lantern glow, 4 seasons, 5 weather types (rain, snow, storms with lightning, fog), fireflies, falling leaves.
- Explorable cottage: sleep, cook fish on the stove for energy, warm up by the fireplace, read books, tune the radio, change clothes at the wardrobe, pet Mochi the cat, aquarium and furniture slots.
- Busy village with a bakery, inn, town hall, clinic, market stalls, gardens, cats, chickens and seagulls.
- Surface-aware footsteps (grass, sand, wood, stone, snow), rustling tall grass, per-location ambience.
- HUD minimap and location name, plus a labelled map with a "You" marker.
- Easter eggs and secrets on every island.
- Synthesized original music (8 tracks), ambience and sound effects played through Howler.js, with volume settings.
- Autosaves to IndexedDB (falls back to localStorage).
- Responsive DOM UI with pixel-art panels and hand-made pixel icons (no emoji), virtual joystick and touch buttons on phones.

## New in v1.0.4
- English and Bahasa Indonesia (Settings > Language)
- Character creator: body type, skin, eyes, hair and hair style, outfit (t-shirt, hoodie, overalls, jacket, sailor, dress), colours and accessories. Change it any time at the wardrobe.
- Hotbar with your rods (the equipped rod is visible in your hands) and snacks. Keys 1-9.
- Harbor Fund with a deadline, a plot-twist investigation (The Logbook), non-fishing missions (Chicken Chaos, The Lost Ring, Morning Delivery, The Harbor Choir) and more easter eggs.
- More exciting fishing: bubbling hotspots, treasure chests in the minigame, PERFECT catches, catch streaks, dramatic zoom for epic fish.
- Living world: fish shadows that jump, birds with shadows, butterflies, shore foam, water sparkles, cloud shadows, sun rays, vignette; villagers work (fishing, hammering, kneading, sweeping, painting).
- Blinking idle animation, smoother diagonal movement, landscape-only on phones, touch controls hidden on PC.

## Art and audio pipeline
All art is generated in code at runtime so the game runs with zero external assets:
- `src/art/tiles.js` – tilesets per map and season (16x16 tiles)
- `src/art/objects.js` – props, buildings, trees (with sway frames), furniture
- `src/art/characters.js` – 16x24 character sheets (4 directions x 9 frames)
- `src/art/fishArt.js` – parametric fish sprites and silhouettes
- `src/art/icons.js` – 12x12 UI icons
- `src/core/audio.js` – synthesized music, ambience and SFX

These are placeholders designed to be swapped: load a sprite sheet or tileset in `BootScene` under the same texture key (for example `tiles`, `obj_oak`, `player`, `npc_mira`, `fish_brook_trout`) and the game will use it. Audio files can replace any synthesized sound through `AUDIO_OVERRIDES` in `src/core/audio.js`.

## Project structure
```
src/
  core/      game state, save system (IndexedDB), clock & weather, input, audio
  art/       procedural pixel-art generators
  data/      fish, items, maps, NPCs, quests and dialogue
  systems/   map renderer, quests, fishing logic, NPC schedules, lighting/weather
  scenes/    Boot, Title, World, Fishing (minigame), Travel
  ui/        HUD, dialogue, menus, shops (HTML/CSS)
```

## Future work
- Optional Supabase cloud saves (`SaveSystem` already isolates storage behind `save/load/remove`).
- `node tools/export-tiled.mjs` exports every map to Tiled `.tmj` files (in `maps/`) for viewing and hand editing in the Tiled Map Editor; loading edited `.tmj` files back into the game is the next step.

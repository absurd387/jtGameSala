# Sala Slasher

A 2D top-down zombie hack-and-slash set in the Sala neighbourhood (Thủ Thiêm, District 2, HCMC). A bald man in linen has to rescue six kids, then deal with Karaoke Uncle under the giant Sala flower.

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Play

Open `index.html` in a browser, or serve the folder:

    python -m http.server 8123

| Action | Keyboard / mouse | Phone (landscape) |
| --- | --- | --- |
| Move | Arrows or WASD | Drag on the left |
| Hit, shop, enter, rest | Space or click | Big button |
| Menu (pause, map, weapon, sound) | Esc or Menu button | Menu button |

Kids follow you once the zombies around them are gone. The third hit in a row turns into a spin when several zombies are close and you have energy.

You start and rest at Sarica B2. Bring kids there or to the rescue bus. Outdoor shops and banks are real places near their real spots, see [docs/shops.md](docs/shops.md). Coins put in a bank stay yours when you fall. Beso, the giant robot, stands on the square in front of Thiso Mall. The mall itself is closed in chapter one. It is only scenery for now. Bim, a lazy bulldog, sleeps in the canal-side park by D9 street and chases off zombies that come too close.

Progress is saved in the browser on that device.

## Files

- `js/content.js`: shops, prices, food, gear, weapons, zombies, kids. Start here to tweak the game.
- `js/game.js`: rules, scenes (the park, and a mall interior that is switched off for chapter one), combat, rendering
- `js/world.js`: collision, ground painting, pathfinding
- `js/art.js`: all characters, buildings and props, drawn in code
- `manifest.webmanifest`, `icon-*.png`: home-screen app on phones. Icons come from `node tools/build-icon.mjs`
- `js/stores.js`: shop and bank buildings, with their signs and emblems
- `js/ui.js`, `js/audio.js`: menus, HUD, touch controls, sound
- `js/map-data.js`: generated, do not edit. Rebuild with `node tools/build-map.mjs`
- `tools/bot.js`: dev helper that plays the rescue missions automatically

## Credits

Streets, canal, paths and most buildings come from [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors, available under the ODbL. `data/sala-osm.json` is the raw extract. The unfinished townhouse rows were placed by eye from aerial imagery. Shops are real places, their menus and prices are invented.

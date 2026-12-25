# Sala Slasher

A 2D top-down zombie hack-and-slash set in the Sala neighbourhood (Thủ Thiêm, District 2, HCMC). A bald man in linen has to rescue six kids, then deal with Karaoke Uncle under the giant Sala flower.

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Play

Open `index.html` in a browser, or serve the folder:

    python -m http.server 8123

| Action | Keyboard / mouse | Phone (landscape) |
| --- | --- | --- |
| Move | WASD or arrows | Drag on the left |
| Attack | J or left click | Hit |
| Spin (uses energy) | K or right click | Spin |
| Dash | Space | Dash |
| Shop, rescue, enter | E | Go |
| Swap weapon | Q | Swap |
| Map, sound, pause | M, N, Esc | Tap the map or pause button |

Progress is saved in the browser on that device.

## Files

- `js/content.js`: shops, prices, food, gear, weapons, zombies, kids. Start here to tweak the game.
- `js/game.js`: rules, scenes (park and mall), combat, rendering
- `js/world.js`: collision, ground painting, pathfinding
- `js/art.js`: all characters, buildings and props, drawn in code
- `js/ui.js`, `js/audio.js`: menus, HUD, touch controls, sound
- `js/map-data.js`: generated, do not edit. Rebuild with `node tools/build-map.mjs`
- `tools/bot.js`: dev helper that plays the rescue missions automatically

## Credits

Streets, canal, paths and most buildings come from [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors, available under the ODbL. `data/sala-osm.json` is the raw extract. The unfinished townhouse rows were placed by eye from aerial imagery. The mall interior and all shops are invented.

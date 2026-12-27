# code-red-crew.github.io

The page at https://code-red-crew.github.io/, which leads to [TLD Interactive Map](https://tldinteractivemap.com/). Its source is in [TLDInteractiveMap](https://github.com/Code-Red-Crew/TLDInteractiveMap).

Search engines take the icon and the site name of everything under this address from `index.html` here. The icons are copies of those in the map's `public/` folder; replace them here too when they change.

TLD Interactive Map is an independent, fan-made project and has not been authorized, sponsored, or otherwise approved by Hinterland Studio Inc. The Long Dark is a trademark of Hinterland Studio Inc.

## The old address of the map

The map was at https://code-red-crew.github.io/TLDInteractiveMap/ until the end of 2026. The folder `TLDInteractiveMap/` leads visitors to the same page at the new address and brings along the runs and settings that their browser saved there. It shows only while the repository of the map has no GitHub Pages site of its own.

- `move.js` does the work. The format of what it sends has to fit `src/data/movedData.ts` of the map.
- `node build-old-address.mjs` writes the pages again after a change to them.
- `sw.js` removes the copy that old versions of the map stored in browsers. Keep it at this address.

The font is Big Shoulders Display, under the SIL Open Font License (`big-shoulders-display.LICENSE.txt`).

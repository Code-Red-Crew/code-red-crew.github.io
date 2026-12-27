// Writes the pages of the old address of the map: one for every page that it had there.
// Run it after a change here: node build-old-address.mjs
import { mkdir, writeFile } from 'node:fs/promises';

const NEW_SITE = 'https://tldinteractivemap.com/';
const FOLDER = 'TLDInteractiveMap/';

const regions = [
  'anna-island-track-section-1',
  'anna-island-track-section-2',
  'anna-island-track-section-3',
  'anna-island-track-section-4',
  'anna-island-track-section-5',
  'anna-island-track-section-6',
  'ash-canyon',
  'blackrock',
  'blackrock-prison',
  'bleak-inlet',
  'broken-railroad',
  'coastal-highway',
  'crumbling-highway',
  'desolation-point',
  'far-range-branch-line',
  'forlorn-muskeg',
  'forsaken-airfield',
  'hushed-river-valley',
  'keepers-pass-north',
  'keepers-pass-south',
  'mountain-town',
  'mystery-lake',
  'pleasant-valley',
  'port-remnant',
  'ravine',
  'sundered-pass',
  'timberwolf-mountain',
  'transfer-pass',
  'winding-river',
  'zone-of-contamination',
];

const page = (path) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>TLD Interactive Map has a new address</title>
    <link rel="canonical" href="${NEW_SITE}${path}" />
    <meta name="theme-color" content="#161d22" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <noscript><meta http-equiv="refresh" content="0; url=${NEW_SITE}${path}" /></noscript>
    <meta property="og:title" content="TLD Interactive Map" />
    <meta property="og:description" content="Fan-made interactive map for The Long Dark." />
    <meta property="og:image" content="${NEW_SITE}social-preview.jpg" />
    <link rel="stylesheet" href="/${FOLDER}move.css" />
    <script type="module" src="/${FOLDER}move.js"></script>
  </head>
  <body>
    <main>
      <h1>The map has a new address</h1>
      <p id="text" role="status">Taking you there…</p>
      <p><a id="open" href="${NEW_SITE}${path}">Open tldinteractivemap.com</a></p>
      <p>
        <button id="send" type="button" hidden>Bring my runs to the new address</button>
        <button id="download" type="button" hidden>Download my runs</button>
      </p>
      <footer>
        Fan-made map. TLD Interactive Map is an independent project and has not been authorized,
        sponsored, or otherwise approved by Hinterland Studio Inc.
      </footer>
    </main>
  </body>
</html>
`;

for (const path of ['', 'privacy/', ...regions.map((id) => `${id}/`)]) {
  await mkdir(FOLDER + path, { recursive: true });
  await writeFile(`${FOLDER}${path}index.html`, page(path));
}

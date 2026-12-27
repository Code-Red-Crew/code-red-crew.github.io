// The map was at this address until the end of 2026. This leads to the same page at the new one, and the first time
// brings along what the player had saved here: a browser gives it only to pages at this address.
// The new site reads it in src/hooks/useMovedData.ts. Nothing here is ever deleted.

const NEW_SITE = 'https://tldinteractivemap.com/';
const OLD_PATH = '/TLDInteractiveMap/';
/** Pages that do not start the map, so they could not take anything over. */
const PLAIN_PAGES = ['privacy/'];
/** Keeps this page open. The new site links here when something went wrong. */
const STAY = '#stay';

const VERSION = 1;
const PROGRESS_VERSION = 1;
/** Longer addresses are refused by some browsers. */
const MAX_LENGTH = 500_000;

const KEY = 'tld-interactive-map.';
const SENT_KEY = `${KEY}moved`;

const path = location.pathname.replace(OLD_PATH, '');
// Set part by part, so that no address can lead to another site.
const target = new URL(NEW_SITE);
target.pathname = path;
target.search = location.search;

const page = {
  text: document.querySelector('#text'),
  open: document.querySelector('#open'),
  send: document.querySelector('#send'),
  download: document.querySelector('#download'),
};

/** A saved value, or undefined when there is none or it cannot be read. */
function read(name) {
  try {
    return JSON.parse(localStorage.getItem(KEY + name)) ?? undefined;
  } catch {
    return undefined;
  }
}

function readProgress() {
  const progress = read('progress');
  if (progress) return progress;
  // From before there were runs. The new site takes a run of this name for one that has none yet.
  const found = read('found-markers');
  return (
    found && {
      version: PROGRESS_VERSION,
      activeRunId: 'first',
      runs: [{ id: 'first', name: 'My run', mode: 'all', found }],
    }
  );
}

/** Whether copies of the game's saves are kept here. They are too large to bring along. */
async function hasSave() {
  const name = `${KEY}files`;
  try {
    // Opening it would create it.
    if (!(await indexedDB.databases()).some((database) => database.name === name)) return false;
    return await new Promise((resolve, reject) => {
      const opening = indexedDB.open(name);
      opening.onerror = reject;
      opening.onsuccess = () => {
        const count = opening.result.transaction('files').objectStore('files').count();
        count.onerror = reject;
        count.onsuccess = () => resolve(count.result > 0);
      };
    });
  } catch {
    return false;
  }
}

async function pack(data) {
  const stream = new Blob([JSON.stringify(data)])
    .stream()
    .pipeThrough(new CompressionStream('deflate-raw'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

/** Whether the new site can be reached. Otherwise what is sent would be lost on the way. */
const isOnline = () =>
  fetch(NEW_SITE, { mode: 'no-cors', cache: 'no-store' }).then(
    () => true,
    () => false,
  );

function show(message) {
  page.text.textContent = message;
}

const progress = readProgress();

/** Opens the new site with what is saved here. */
async function send() {
  const code = await pack({
    version: VERSION,
    progress,
    settings: read('settings'),
    isWelcomeSeen: read('welcome-seen') === true,
    hasSave: await hasSave(),
  });
  if (code.length > MAX_LENGTH) {
    page.send.hidden = true;
    show(
      'Your runs are too large to bring along. Download them here, open the new address, and import the file there under "Backup".',
    );
    return;
  }
  if (!(await isOnline())) {
    show('The new address cannot be reached right now. Your runs are safe here. Try again later.');
    return;
  }
  localStorage.setItem(SENT_KEY, new Date().toISOString());
  location.replace(`${target}#moved=${code}`);
}

function download() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }),
  );
  link.download = `tld-map-runs-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

page.open.href = target;
if (progress) {
  page.send.hidden = false;
  page.download.hidden = false;
  page.send.addEventListener('click', send);
  page.download.addEventListener('click', download);
}

const hasSomething = progress || read('settings') || read('welcome-seen');
const isPlain = PLAIN_PAGES.some((plain) => path.startsWith(plain));
const isShare = location.hash.startsWith('#share=');

if (location.hash === STAY) {
  show(
    progress
      ? 'Your runs from this address are still saved in this browser.'
      : 'Nothing is saved at this address in this browser.',
  );
} else if (!hasSomething || isPlain || isShare || localStorage.getItem(SENT_KEY)) {
  // What a friend shared goes along as it is. The runs follow on the next visit.
  location.replace(target + location.hash);
} else {
  await send();
}

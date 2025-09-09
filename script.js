const $ = s => document.querySelector(s);
const listEl = $('#list');
const searchEl = $('#search');
const sortEl = $('#sort');
const countEl = $('#count');
const clearBtn = $('#clear');

let songs = [];
let view = [];

// 1) artist -> bilde
const artistCover = {
  "Nothing More": "img/artists/nothing-more.jpg",
  "Bring Me the Horizon": "img/artists/bring-me-the-horizon.jpg",
  "Limp Bizkit": "img/artists/limp-bizkit.jpg",
  "Zero 9:36": "img/artists/zero-9-36.jpg",
  "Motionless in White": "img/artists/motionless-in-white.jpg",
  "Spiritbox": "img/artists/spiritbox.jpg",
  "Hellyeah": "img/artists/hellyeah.jpg",
  "I Prevail": "img/artists/i-prevail.jpg",
  "Falling in Reverse": "img/artists/falling-in-reverse.jpg",
  "Wargasm": "img/artists/wargasm.jpg",
  "Asking Alexandria": "img/artists/asking-alexandria.jpg",
  "Three Days Grace": "img/artists/three-days-grace.jpg"
};

// 2) Hent JSON
fetch('songs.json')
  .then(r => r.json())
  .then(data => {
    songs = data;
    view = [...songs];
    render();
  })
  .catch(err => {
    console.error('Klarte ikke hente songs.json', err);
    listEl.innerHTML = `<li class="card">Feil ved lasting av data.</li>`;
  });

// 3) Velg cover. Hvis ikke koden finner en cover, bruk placeholder.
function coverFor(song) {
  if (song.cover && typeof song.cover === 'string' && song.cover.trim() !== '') {
    return song.cover;
  }
  return artistCover[song.artist] || 'img/artists/placeholder.jpg';
}

function render() {
  const html = view.map(s => `
    <li class="card">
      <img src="${coverFor(s)}"
           alt="${escapeHtml(s.artist)} — ${escapeHtml(s.title)}"
           loading="lazy">
      <h3>${escapeHtml(s.title)}</h3>
      <p class="meta">${escapeHtml(s.artist)} · ${s.year ?? 'ukjent'}</p>
    </li>
  `).join('');
  listEl.innerHTML = html || `<li class="card">Ingen treff.</li>`;
  countEl.textContent = `${view.length} av ${songs.length} låter vises`;
}

function applyFilters() {
  const q = searchEl.value.trim().toLowerCase();

  // filter
  view = songs.filter(s =>
    s.title.toLowerCase().includes(q) ||
    s.artist.toLowerCase().includes(q)
  );

  // sort
  const sort = sortEl.value;
  const byYear = (a, b) => (a.year ?? -Infinity) - (b.year ?? -Infinity);
  const byTitle = (a, b) => a.title.localeCompare(b.title, 'nb');
  const byArtist = (a, b) => a.artist.localeCompare(b.artist, 'nb');

  if (sort === 'year-asc') view.sort(byYear);
  if (sort === 'year-desc') view.sort((a, b) => byYear(b, a));
  if (sort === 'title-asc') view.sort(byTitle);
  if (sort === 'artist-asc') view.sort(byArtist);

  render();
}

searchEl.addEventListener('input', applyFilters);
sortEl.addEventListener('change', applyFilters);
clearBtn.addEventListener('click', () => {
  searchEl.value = '';
  applyFilters();
});

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[s]));
}

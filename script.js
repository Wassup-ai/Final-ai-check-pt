// module script
const gallery = document.getElementById('gallery');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const empty = document.getElementById('empty');
const modal = document.getElementById('detailModal');
const closeModal = document.getElementById('closeModal');

let movies = []; // will be populated
let indexMovies = []; // working set

// helper to create card
function renderCard(movie) {
  const card = document.createElement('article');
  card.className = 'movie-card';
  card.innerHTML = `
    <img loading="lazy" src="${movie.poster}" alt="Poster for ${escapeHtml(movie.title)}" />
    <div class="card-body">
      <h3 class="title">${escapeHtml(movie.title)} <span class="meta">(${movie.year})</span></h3>
      <div class="meta">${escapeHtml(movie.genres.join(', '))}</div>
      <p class="description">${escapeHtml(movie.overview).slice(0, 160)}${movie.overview.length>160?'…':''}</p>
      <div class="card-actions">
        <button class="btn details">Details</button>
        <button class="secondary" onclick="alert('Pretend adding to favorites (demo)')">Save</button>
      </div>
    </div>
  `;
  // event delegation for details
  card.querySelector('.details').addEventListener('click', () => openModal(movie));
  return card;
}

function renderList(list) {
  gallery.innerHTML = '';
  if (!list.length) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  const frag = document.createDocumentFragment();
  list.forEach(m => frag.appendChild(renderCard(m)));
  gallery.appendChild(frag);
}

function openModal(movie) {
  document.getElementById('modalPoster').src = movie.poster;
  document.getElementById('modalPoster').alt = `Poster for ${movie.title}`;
  document.getElementById('modalTitle').textContent = `${movie.title} (${movie.year})`;
  document.getElementById('modalOverview').textContent = movie.overview;
  document.getElementById('modalYear').textContent = movie.year;
  document.getElementById('modalGenres').textContent = movie.genres.join(', ');
  document.getElementById('modalRating').textContent = movie.rating ?? 'N/A';
  modal.showModal();
  modal.setAttribute('aria-hidden', 'false');
}

closeModal.addEventListener('click', () => {
  modal.close();
  modal.setAttribute('aria-hidden', 'true');
});

// basic search + filter
function searchAndRender() {
  const q = (searchInput.value || '').trim().toLowerCase();
  let filtered = movies.filter(m => {
    if (!q) return true;
    const hay = `${m.title} ${m.year} ${m.genres.join(' ')} ${m.overview}`.toLowerCase();
    return hay.includes(q);
  });

  const sort = sortSelect.value;
  if (sort === 'title') filtered.sort((a,b)=>a.title.localeCompare(b.title));
  else if (sort === 'year-desc') filtered.sort((a,b)=>b.year - a.year);
  else if (sort === 'year-asc') filtered.sort((a,b)=>a.year - b.year);
  // relevance: keep original order (as loaded)
  renderList(filtered);
  indexMovies = filtered;
}

// small debounce
function debounce(fn, wait=200){let id;return (...args)=>{clearTimeout(id);id=setTimeout(()=>fn(...args), wait)}}

searchInput.addEventListener('input', debounce(searchAndRender, 160));
sortSelect.addEventListener('change', searchAndRender);

// load local movies.json (bundled)
async function loadMovies() {
  try {
    const res = await fetch('movies.json');
    movies = await res.json();
    // ensure fields
    movies = movies.map(m => ({
      title: m.title,
      year: m.year,
      genres: m.genres || [],
      overview: m.overview || '',
      poster: m.poster || placeholderPoster(),
      rating: m.rating || null
    }));
    searchAndRender();
  } catch (e) {
    console.error('Failed to load movies', e);
    gallery.innerHTML = '<p style="padding:1rem;color:var(--muted)">Failed to load movie data.</p>';
  }
}

function placeholderPoster(){
  // tiny SVG data URI placeholder
  const svg = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='600'><rect width='100%' height='100%' fill='#e6eefb'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#6b7280' font-size='20'>No Image</text></svg>`);
  return `data:image/svg+xml;charset=utf-8,${svg}`;
}

function escapeHtml(str='') {
  return String(str).replace(/[&<>"'`]/g, s => ({
    '&': '&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;', '`':'&#96;'
  }[s]));
}

// initial
loadMovies();

const API_KEY = 'edce8ead3223a89c8cdc640c186c4bc1';
const NOW_PLAYING_URL = 'https://api.themoviedb.org/3/movie/now_playing';
const TRENDING_URL = 'https://api.themoviedb.org/3/trending/movie/day';
const TOP_RATED_URL = 'https://api.themoviedb.org/3/movie/top_rated';
const SEARCH_URL = 'https://api.themoviedb.org/3/search/movie';
const MOVIE_DETAIL_URL = 'https://api.themoviedb.org/3/movie';
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

const moviesRow = document.getElementById('movies-row');
const loading = document.getElementById('loading');
const top10Row = document.getElementById('top10-row');
const top10Loading = document.getElementById('top10-loading');
const classicsRow = document.getElementById('classics-row');
const classicsLoading = document.getElementById('classics-loading');
const heroTitle = document.getElementById('hero-title');
const heroOverview = document.getElementById('hero-overview');
const hero = document.getElementById('hero');
const header = document.querySelector('.header');
const search = document.getElementById('search');
const searchToggle = document.getElementById('search-toggle');
const searchInput = document.getElementById('search-input');
const loginBtn = document.getElementById('login-btn');
const userMenu = document.getElementById('user-menu');
const userName = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');
const heroPlayBtn = document.getElementById('hero-play-btn');
const heroInfoBtn = document.getElementById('hero-info-btn');
const loginModal = document.getElementById('login-modal');
const loginBackdrop = document.getElementById('login-backdrop');
const loginClose = document.getElementById('login-close');
const loginForm = document.getElementById('login-form');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const loginError = document.getElementById('login-error');
const loginModalTitle = document.getElementById('login-modal-title');
const loginSwitchText = document.getElementById('login-switch-text');
const loginSwitchBtn = document.getElementById('login-switch-btn');
const trailerModal = document.getElementById('trailer-modal');
const trailerBackdrop = document.getElementById('trailer-backdrop');
const trailerClose = document.getElementById('trailer-close');
const trailerWrap = document.getElementById('trailer-wrap');
const detail = document.getElementById('detail');
const detailClose = document.getElementById('detail-close');
const detailLoading = document.getElementById('detail-loading');
const detailContent = document.getElementById('detail-content');
const detailHero = document.getElementById('detail-hero');
const detailPoster = document.getElementById('detail-poster');
const detailTitle = document.getElementById('detail-title');
const detailMeta = document.getElementById('detail-meta');
const detailTagline = document.getElementById('detail-tagline');
const detailOverview = document.getElementById('detail-overview');
const detailFacts = document.getElementById('detail-facts');
const detailGenres = document.getElementById('detail-genres');

let historyLock = false;
let currentHeroMovie = null;
let isRegisterMode = false;

const USERS_KEY = 'movieflix_users';
const CURRENT_USER_KEY = 'movieflix_current_user';

function getPosterUrl(posterPath) {
  return posterPath ? `${IMAGE_BASE}${posterPath}` : null;
}

function getBackdropUrl(backdropPath) {
  return backdropPath ? `${BACKDROP_BASE}${backdropPath}` : null;
}

function formatRuntime(minutes) {
  if (!minutes) return '-';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}시간 ${mins}분` : `${mins}분`;
}

function createMovieCard(movie) {
  const card = document.createElement('article');
  card.className = 'movie-card';

  const posterUrl = getPosterUrl(movie.poster_path);

  card.innerHTML = `
    <div class="movie-card__poster-wrap">
      ${
        posterUrl
          ? `<img class="movie-card__poster" src="${posterUrl}" alt="${movie.title} 포스터" loading="lazy">`
          : `<div class="movie-card__poster movie-card__poster--placeholder">포스터 없음</div>`
      }
    </div>
    <h3 class="movie-card__title">${movie.title}</h3>
    <p class="movie-card__rating">★ ${(movie.vote_average ?? 0).toFixed(1)}</p>
  `;

  card.addEventListener('click', () => openDetailPage(movie));

  return card;
}

function createTop10Card(movie, rank) {
  const card = document.createElement('article');
  card.className = 'top10-card';

  const posterUrl = getPosterUrl(movie.poster_path);
  const rating = movie.vote_average > 0 ? movie.vote_average.toFixed(1) : '-';

  card.innerHTML = `
    <div class="top10-card__visual">
      <span class="top10-card__rank${rank >= 10 ? ' top10-card__rank--double' : ''}" aria-hidden="true">${rank}</span>
      <div class="top10-card__poster-wrap">
        ${
          posterUrl
            ? `<img class="top10-card__poster" src="${posterUrl}" alt="${movie.title} 포스터" loading="lazy">`
            : `<div class="top10-card__poster top10-card__poster--placeholder">포스터 없음</div>`
        }
      </div>
    </div>
    <h3 class="top10-card__title">${movie.title}</h3>
    <p class="top10-card__rating">★ ${rating}</p>
  `;

  card.addEventListener('click', () => openDetailPage(movie));

  return card;
}

function setHero(movie) {
  currentHeroMovie = movie;
  heroTitle.textContent = movie.title;
  heroOverview.textContent = movie.overview || '줄거리 정보가 없습니다.';

  const backdropUrl = getBackdropUrl(movie.backdrop_path) || getPosterUrl(movie.poster_path);
  if (backdropUrl) {
    hero.style.backgroundImage = `url('${backdropUrl}')`;
  }
}

function openModal(modal) {
  if (!modal) return;
  modal.classList.add('modal--open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('modal--open');
  modal.setAttribute('aria-hidden', 'true');
  updateBodyScroll();
}

function updateBodyScroll() {
  const anyOpen =
    detail?.classList.contains('detail--open') ||
    loginModal?.classList.contains('modal--open') ||
    trailerModal?.classList.contains('modal--open');

  if (!anyOpen) {
    document.body.classList.remove('no-scroll');
  }
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
  updateAuthUI();
}

function updateAuthUI() {
  const user = getCurrentUser();

  if (user) {
    loginBtn.classList.add('login-btn--hidden');
    userMenu.hidden = false;
    userName.textContent = user.email.split('@')[0];
  } else {
    loginBtn.classList.remove('login-btn--hidden');
    userMenu.hidden = true;
  }
}

function setLoginMode(registerMode) {
  isRegisterMode = registerMode;
  loginModalTitle.textContent = registerMode ? '회원가입' : '로그인';
  loginForm.querySelector('.login-form__submit').textContent = registerMode ? '가입하기' : '로그인';
  loginSwitchText.textContent = registerMode
    ? '이미 계정이 있으신가요?'
    : 'MOVIEFLIX가 처음이신가요?';
  loginSwitchBtn.textContent = registerMode ? '로그인하기.' : '지금 가입하세요.';
  loginError.hidden = true;
}

function openLoginModal() {
  setLoginMode(false);
  loginForm.reset();
  openModal(loginModal);
  loginEmail.focus();
}

function closeLoginModal() {
  closeModal(loginModal);
  loginForm.reset();
  loginError.hidden = true;
}

function handleAuthSubmit(e) {
  e.preventDefault();
  loginError.hidden = true;

  const email = loginEmail.value.trim();
  const password = loginPassword.value;

  if (!email || !password) {
    loginError.textContent = '이메일과 비밀번호를 입력해 주세요.';
    loginError.hidden = false;
    return;
  }

  const users = getUsers();

  if (isRegisterMode) {
    if (users.some((u) => u.email === email)) {
      loginError.textContent = '이미 사용 중인 이메일입니다.';
      loginError.hidden = false;
      return;
    }

    users.push({ email, password });
    saveUsers(users);
    setCurrentUser({ email });
    closeLoginModal();
    return;
  }

  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) {
    loginError.textContent = '이메일 또는 비밀번호가 올바르지 않습니다.';
    loginError.hidden = false;
    return;
  }

  setCurrentUser({ email: user.email });
  closeLoginModal();
}

function openTrailerModal(youtubeKey) {
  trailerWrap.innerHTML = `
    <iframe
      src="https://www.youtube.com/embed/${youtubeKey}?autoplay=1&rel=0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
    ></iframe>
  `;
  openModal(trailerModal);
}

function closeTrailerModal() {
  trailerWrap.innerHTML = '';
  closeModal(trailerModal);
}

async function playMovieTrailer(movie) {
  if (!movie?.id) return;

  try {
    const response = await fetch(
      `${MOVIE_DETAIL_URL}/${movie.id}/videos?api_key=${API_KEY}&language=ko-KR`
    );

    if (!response.ok) throw new Error('failed');

    const data = await response.json();
    const trailer = (data.results || []).find(
      (v) => v.site === 'YouTube' && v.type === 'Trailer'
    ) || (data.results || []).find((v) => v.site === 'YouTube');

    if (trailer?.key) {
      openTrailerModal(trailer.key);
    } else {
      alert('재생 가능한 예고편이 없습니다.');
    }
  } catch {
    alert('예고편을 불러오지 못했습니다.');
  }
}

function showError(container, message) {
  container.innerHTML = `<p class="error">${message}</p>`;
}

function renderDetail(movie) {
  if (!movie) return;

  const backdropUrl = getBackdropUrl(movie.backdrop_path);
  const posterUrl = getPosterUrl(movie.poster_path);
  const rating =
    movie.vote_average != null ? movie.vote_average.toFixed(1) : '-';

  if (detailHero) {
    detailHero.style.backgroundImage = backdropUrl ? `url('${backdropUrl}')` : 'none';
  }
  if (detailTitle) detailTitle.textContent = movie.title || '-';
  if (detailTagline) detailTagline.textContent = movie.tagline || '';

  if (detailMeta) {
    detailMeta.innerHTML = `
      <span class="detail__meta-rating">★ ${rating}</span>
      <span>${movie.release_date || '-'}</span>
      <span>${formatRuntime(movie.runtime)}</span>
    `;
  }

  if (detailOverview) {
    detailOverview.textContent = movie.overview || '줄거리 정보가 없습니다.';
  }

  if (detailFacts) {
    detailFacts.innerHTML = `
      <div>
        <p class="detail__fact-label">원제</p>
        <p class="detail__fact-value">${movie.original_title || '-'}</p>
      </div>
      <div>
        <p class="detail__fact-label">상태</p>
        <p class="detail__fact-value">${movie.status || '-'}</p>
      </div>
      <div>
        <p class="detail__fact-label">언어</p>
        <p class="detail__fact-value">${movie.original_language ? movie.original_language.toUpperCase() : '-'}</p>
      </div>
    `;
  }

  if (detailGenres) {
    detailGenres.innerHTML = (movie.genres || [])
      .map((genre) => `<span class="detail__genre-tag">${genre.name}</span>`)
      .join('');
  }

  if (detailPoster) {
    if (posterUrl) {
      detailPoster.src = posterUrl;
      detailPoster.alt = `${movie.title} 포스터`;
      detailPoster.style.display = 'block';
    } else {
      detailPoster.removeAttribute('src');
      detailPoster.style.display = 'none';
    }
  }
}

function showDetailContent() {
  if (detailLoading) detailLoading.style.display = 'none';
  if (detailContent) detailContent.style.display = 'block';
  const scrollEl = document.getElementById('detail-scroll');
  if (scrollEl) scrollEl.scrollTop = 0;
}

function showDetailLoading() {
  if (detailLoading) detailLoading.style.display = 'flex';
  if (detailContent) detailContent.style.display = 'none';
}

async function openDetailPage(movieOrId, updateHistory = true) {
  if (!detail) return;

  const movieId = typeof movieOrId === 'object' ? movieOrId.id : movieOrId;
  const preview = typeof movieOrId === 'object' ? movieOrId : null;

  if (!movieId) return;

  detail.classList.add('detail--open');
  detail.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');

  try {
    if (preview) {
      renderDetail(preview);
      showDetailContent();
    } else {
      showDetailLoading();
    }

    if (updateHistory) {
      historyLock = true;
      try {
        history.pushState({ movieId: String(movieId) }, '', `?movie=${movieId}`);
      } catch (_) {
        /* file:// 등 */
      }
      setTimeout(() => {
        historyLock = false;
      }, 0);
    }

    const response = await fetch(
      `${MOVIE_DETAIL_URL}/${movieId}?api_key=${API_KEY}&language=ko-KR`
    );

    if (!response.ok) {
      throw new Error('영화 정보를 불러오지 못했습니다.');
    }

    const movie = await response.json();
    renderDetail(movie);
    showDetailContent();
  } catch (error) {
    console.error(error);
    if (!preview) {
      closeDetailPage(updateHistory);
      alert('영화 상세 정보를 불러오지 못했습니다.');
    }
  }
}

function closeDetailPage(updateHistory = true) {
  if (!detail) return;

  detail.classList.remove('detail--open');
  detail.setAttribute('aria-hidden', 'true');
  updateBodyScroll();
  showDetailLoading();

  if (updateHistory) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('movie');
      historyLock = true;
      history.replaceState({}, '', url.pathname + url.hash);
      setTimeout(() => {
        historyLock = false;
      }, 0);
    } catch (_) {
      /* history API 미지원 환경 */
    }
  }
}

async function fetchMovies() {
  try {
    const response = await fetch(
      `${NOW_PLAYING_URL}?api_key=${API_KEY}&language=ko-KR&page=1`
    );

    if (!response.ok) {
      throw new Error('영화 데이터를 불러오지 못했습니다.');
    }

    const data = await response.json();
    const movies = data.results;

    if (!movies || movies.length === 0) {
      showError(moviesRow, '현재 상영 중인 영화가 없습니다.');
      return;
    }

    loading.remove();
    movies.forEach((movie) => {
      moviesRow.appendChild(createMovieCard(movie));
    });

    setHero(movies[0]);
  } catch (error) {
    showError(moviesRow, error.message || '오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    heroTitle.textContent = '영화를 불러올 수 없습니다';
  }
}

async function fetchTop10() {
  try {
    const response = await fetch(
      `${TRENDING_URL}?api_key=${API_KEY}&language=ko-KR`
    );

    if (!response.ok) {
      throw new Error('TOP 10 데이터를 불러오지 못했습니다.');
    }

    const data = await response.json();
    const movies = data.results.slice(0, 10);

    if (movies.length === 0) {
      showError(top10Row, 'TOP 10 영화가 없습니다.');
      return;
    }

    top10Loading.remove();
    movies.forEach((movie, index) => {
      top10Row.appendChild(createTop10Card(movie, index + 1));
    });
  } catch (error) {
    showError(top10Row, error.message || 'TOP 10을 불러오지 못했습니다.');
  }
}

async function fetchClassics() {
  try {
    const response = await fetch(
      `${TOP_RATED_URL}?api_key=${API_KEY}&language=ko-KR&page=1`
    );

    if (!response.ok) {
      throw new Error('명작 영화 데이터를 불러오지 못했습니다.');
    }

    const data = await response.json();
    const movies = data.results;

    if (!movies || movies.length === 0) {
      showError(classicsRow, '명작 영화가 없습니다.');
      return;
    }

    classicsLoading.remove();
    movies.forEach((movie) => {
      classicsRow.appendChild(createMovieCard(movie));
    });
  } catch (error) {
    showError(classicsRow, error.message || '명작 영화를 불러오지 못했습니다.');
  }
}

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    header.classList.add('header--scrolled');
  } else {
    header.classList.remove('header--scrolled');
  }
});

searchToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  search.classList.toggle('search--open');
  if (search.classList.contains('search--open')) {
    searchInput.focus();
  } else {
    searchInput.value = '';
  }
});

document.addEventListener('click', (e) => {
  if (!search.contains(e.target) && search.classList.contains('search--open')) {
    search.classList.remove('search--open');
    searchInput.value = '';
  }
});

searchInput.addEventListener('keydown', async (e) => {
  if (e.key !== 'Enter') return;

  const query = searchInput.value.trim();
  if (!query) return;

  try {
    const response = await fetch(
      `${SEARCH_URL}?api_key=${API_KEY}&language=ko-KR&query=${encodeURIComponent(query)}`
    );

    if (!response.ok) throw new Error('검색에 실패했습니다.');

    const data = await response.json();
    const movie = data.results[0];

    if (!movie) {
      alert('검색 결과가 없습니다.');
      return;
    }

    search.classList.remove('search--open');
    searchInput.value = '';
    openDetailPage(movie);
  } catch {
    alert('검색 중 오류가 발생했습니다.');
  }
});

loginBtn.addEventListener('click', openLoginModal);
logoutBtn.addEventListener('click', () => setCurrentUser(null));
loginForm.addEventListener('submit', handleAuthSubmit);
loginClose.addEventListener('click', closeLoginModal);
loginBackdrop.addEventListener('click', closeLoginModal);
loginSwitchBtn.addEventListener('click', () => setLoginMode(!isRegisterMode));

trailerClose.addEventListener('click', closeTrailerModal);
trailerBackdrop.addEventListener('click', closeTrailerModal);

heroPlayBtn.addEventListener('click', () => {
  if (currentHeroMovie) playMovieTrailer(currentHeroMovie);
});

heroInfoBtn.addEventListener('click', () => {
  if (currentHeroMovie) openDetailPage(currentHeroMovie);
});

detailClose.addEventListener('click', closeDetailPage);

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;

  if (trailerModal?.classList.contains('modal--open')) {
    closeTrailerModal();
  } else if (loginModal?.classList.contains('modal--open')) {
    closeLoginModal();
  } else if (detail?.classList.contains('detail--open')) {
    closeDetailPage();
  }
});

window.addEventListener('popstate', () => {
  if (historyLock || !detail) return;

  const movieId = new URLSearchParams(window.location.search).get('movie');

  if (movieId) {
    if (!detail.classList.contains('detail--open')) {
      openDetailPage(movieId, false);
    }
  } else if (detail.classList.contains('detail--open')) {
    closeDetailPage(false);
  }
});

function initApp() {
  updateAuthUI();
  fetchMovies();
  fetchTop10();
  fetchClassics();

  const initialMovieId = new URLSearchParams(window.location.search).get('movie');
  if (initialMovieId) {
    openDetailPage(initialMovieId, false);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

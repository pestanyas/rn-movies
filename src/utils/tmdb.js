const API_KEY = process.env.EXPO_PUBLIC_MOVIE_DB_KEY;
const API_URL =
  process.env.EXPO_PUBLIC_MOVIE_DB_URL || 'https://api.themoviedb.org/3/movie';

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

function getImageUrl(path, size = 'w500') {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

function mapMovie(movie, posterSize = 'w500') {
  return {
    id: movie.id,
    title: movie.title,
    poster: getImageUrl(movie.poster_path, posterSize),
  };
}

function mapMovieDetail(movie) {
  return {
    ...mapMovie(movie, 'w780'),
    originalTitle: movie.original_title,
    rating: movie.vote_average ?? 'N/A',
    genres: (movie.genres ?? []).map((g) => g.name),
    overview: movie.overview || 'Sin descripción disponible.',
    budget: movie.budget,
  };
}

function mapActor(actor) {
  return {
    id: actor.id,
    name: actor.name,
    character: actor.character || 'Reparto',
    photo: getImageUrl(actor.profile_path, 'w185'),
  };
}

async function fetchFromTMDB(endpoint) {
  if (!API_KEY) {
    throw new Error('Falta EXPO_PUBLIC_MOVIE_DB_KEY en el archivo .env');
  }

  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${API_URL}${endpoint}${separator}api_key=${API_KEY}&language=es-ES`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error al consultar TMDB (${response.status})`);
  }

  return response.json();
}

async function getMovieList(category, page = 1) {
  const data = await fetchFromTMDB(`/${category}?page=${page}`);
  return (data.results ?? []).map((movie) => mapMovie(movie));
}

export const getNowPlayingMovies = (page) => getMovieList('now_playing', page);
export const getPopularMovies = (page) => getMovieList('popular', page);
export const getTopRatedMovies = (page) => getMovieList('top_rated', page);
export const getUpcomingMovies = (page) => getMovieList('upcoming', page);

export async function getMovieById(id) {
  const data = await fetchFromTMDB(`/${id}`);
  return mapMovieDetail(data);
}

export async function getMovieCredits(id) {
  const data = await fetchFromTMDB(`/${id}/credits`);
  return (data.cast ?? []).map(mapActor);
}

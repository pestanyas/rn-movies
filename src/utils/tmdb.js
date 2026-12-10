/**
 * Cliente para la API de TMDB (The Movie Database).
 * Centraliza las peticiones HTTP y adapta la respuesta cruda de la API
 * a objetos más simples y limpios para los componentes de la app.
 */

// En Expo, cualquier variable del `.env` que empiece por `EXPO_PUBLIC_`
// queda accesible en el código cliente mediante `process.env`.
const API_KEY = process.env.EXPO_PUBLIC_MOVIE_DB_KEY;
const API_URL =
  process.env.EXPO_PUBLIC_MOVIE_DB_URL || 'https://api.themoviedb.org/3/movie';

// URL base del CDN de imágenes de TMDB; admite distintos tamaños (w185, w500, w780, original...)
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// Construye la URL completa de una imagen o devuelve `null` si la película/actor no tiene ruta
function getImageUrl(path, size = 'w500') {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
}

// Transforma una película de un listado a un objeto mínimo (id, título y póster)
function mapMovie(movie, posterSize = 'w500') {
  return {
    id: movie.id,
    title: movie.title,
    poster: getImageUrl(movie.poster_path, posterSize),
  };
}

// Transforma el detalle completo de una película reutilizando `mapMovie` con mayor resolución (`w780`)
function mapMovieDetail(movie) {
  return {
    ...mapMovie(movie, 'w780'),
    originalTitle: movie.original_title,
    // `??` (nullish coalescing) solo usa 'N/A' si `vote_average` es null o undefined (respeta el 0)
    rating: movie.vote_average ?? 'N/A',
    genres: (movie.genres ?? []).map((g) => g.name),
    overview: movie.overview || 'Sin descripción disponible.',
    budget: movie.budget,
  };
}

// Transforma un miembro del reparto obtenido del endpoint de créditos
function mapActor(actor) {
  return {
    id: actor.id,
    name: actor.name,
    character: actor.character || 'Reparto',
    // Tamaño pequeño (`w185`) suficiente para las tarjetas horizontales de actores
    photo: getImageUrl(actor.profile_path, 'w185'),
  };
}

// Función genérica que realiza la petición HTTP contra TMDB añadiendo API key e idioma
async function fetchFromTMDB(endpoint) {
  if (!API_KEY) {
    throw new Error('Falta EXPO_PUBLIC_MOVIE_DB_KEY en el archivo .env');
  }

  // Si el endpoint ya trae parámetros (como `?page=2`), concatenamos con `&`; si no, abrimos con `?`
  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${API_URL}${endpoint}${separator}api_key=${API_KEY}&language=es-ES`;

  const response = await fetch(url);

  // `fetch` no lanza error en códigos HTTP 4xx/5xx, así que comprobamos `response.ok` manualmente
  if (!response.ok) {
    throw new Error(`Error al consultar TMDB (${response.status})`);
  }

  return response.json();
}

// Obtiene una página de una categoría de películas (`now_playing`, `popular`, etc.)
async function getMovieList(category, page = 1) {
  const data = await fetchFromTMDB(`/${category}?page=${page}`);
  return (data.results ?? []).map((movie) => mapMovie(movie));
}

// Funciones exportadas para cada carrusel o lista de la pantalla de inicio
export const getNowPlayingMovies = (page) => getMovieList('now_playing', page);
export const getPopularMovies = (page) => getMovieList('popular', page);
export const getTopRatedMovies = (page) => getMovieList('top_rated', page);
export const getUpcomingMovies = (page) => getMovieList('upcoming', page);

// Obtiene la información detallada de una película por su ID
export async function getMovieById(id) {
  const data = await fetchFromTMDB(`/${id}`);
  return mapMovieDetail(data);
}

// Obtiene el reparto (cast) asociado a una película por su ID
export async function getMovieCredits(id) {
  const data = await fetchFromTMDB(`/${id}/credits`);
  return (data.cast ?? []).map(mapActor);
}

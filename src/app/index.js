/**
 * Pantalla principal (`/` en Expo Router).
 * Carga en paralelo las categorías de TMDB, muestra el carrusel destacado,
 * listas horizontales con paginación infinita y soporte para "pull-to-refresh".
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MainSlideshow from '../components/MainSlideshow';
import MovieHorizontalList from '../components/MovieHorizontalList';
import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
} from '../utils/tmdb';

// Combina la lista actual con la nueva página filtrando películas repetidas mediante un `Set` de IDs
function mergeUniqueMovies(current, incoming) {
  const seen = new Set(current.map((movie) => movie.id));
  const uniqueIncoming = incoming.filter((movie) => !seen.has(movie.id));
  return [...current, ...uniqueIncoming];
}

export default function HomeScreen() {
  // Estados para cada categoría de películas
  const [nowPlaying, setNowPlaying] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);

  // Estados de interfaz: carga inicial, refresco deslizando hacia abajo y posible error
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  /*
   * `useRef` almacena la página actual de cada lista paginada sin causar re-renders
   * innecesarios cada vez que cambia el número de página.
   */
  const pagesRef = useRef({
    popular: 1,
    topRated: 1,
    upcoming: 1,
  });

  /*
   * `useCallback` memoriza la función para poder usarla de forma segura en `useEffect`
   * sin recrearla en cada render. El parámetro `isRefresh` distingue entre la carga
   * inicial (pantalla completa de carga) y el gesto de refresco (spinner superior).
   */
  const loadInitialMovies = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      // Reiniciamos los contadores de página al cargar desde cero
      pagesRef.current = { popular: 1, topRated: 1, upcoming: 1 };

      // `Promise.all` lanza las 4 peticiones a la vez y espera a que todas terminen
      const [nowPlayingData, popularData, topRatedData, upcomingData] =
        await Promise.all([
          getNowPlayingMovies(1),
          getPopularMovies(1),
          getTopRatedMovies(1),
          getUpcomingMovies(1),
        ]);

      setNowPlaying(nowPlayingData);
      setPopular(popularData);
      setTopRated(topRatedData);
      setUpcoming(upcomingData);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las películas');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Carga los datos automáticamente al montar la pantalla por primera vez
  useEffect(() => {
    loadInitialMovies();
  }, [loadInitialMovies]);

  // Funciones de paginación: incrementan la página, piden más datos y revierten si hay error
  const loadMorePopular = async () => {
    const nextPage = pagesRef.current.popular + 1;
    pagesRef.current.popular = nextPage;
    try {
      const more = await getPopularMovies(nextPage);
      setPopular((prev) => mergeUniqueMovies(prev, more));
    } catch {
      pagesRef.current.popular -= 1;
    }
  };

  const loadMoreTopRated = async () => {
    const nextPage = pagesRef.current.topRated + 1;
    pagesRef.current.topRated = nextPage;
    try {
      const more = await getTopRatedMovies(nextPage);
      setTopRated((prev) => mergeUniqueMovies(prev, more));
    } catch {
      pagesRef.current.topRated -= 1;
    }
  };

  const loadMoreUpcoming = async () => {
    const nextPage = pagesRef.current.upcoming + 1;
    pagesRef.current.upcoming = nextPage;
    try {
      const more = await getUpcomingMovies(nextPage);
      setUpcoming((prev) => mergeUniqueMovies(prev, more));
    } catch {
      pagesRef.current.upcoming -= 1;
    }
  };

  // Vista de carga inicial mientras no haya datos
  if (loading) {
    return (
      /*
       * SafeAreaView (react-native-safe-area-context): añade relleno automático
       * para evitar que el contenido quede tapado por el notch, la isla dinámica o la barra inferior.
       */
      <SafeAreaView style={styles.centered}>
        {/* ActivityIndicator: rueda de carga nativa del sistema (iOS/Android) */}
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.statusText}>Cargando películas...</Text>
        {/* StatusBar (expo-status-bar): configura el estilo oscuro de los iconos de hora/batería */}
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  // Vista de error con botón de reintento si falla la petición inicial
  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => loadInitialMovies()}
        >
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  return (
    /*
     * `edges={['top']}` aplica zona segura solo arriba, dejando que el contenido
     * llegue hasta el borde inferior al hacer scroll vertical.
     */
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ScrollView: contenedor con desplazamiento vertical para toda la pantalla */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        /*
         * RefreshControl: habilita el gesto nativo "pull-to-refresh" (deslizar hacia abajo
         * desde arriba) para volver a cargar todas las listas desde la página 1.
         */
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadInitialMovies(true)}
          />
        }
      >
        <Text style={styles.appTitle}>Movie App</Text>

        {/* Carrusel superior con efecto parallax de películas en cartelera */}
        <MainSlideshow movies={nowPlaying} />

        {/* Listas horizontales con scroll infinito */}
        <MovieHorizontalList
          title="Populares"
          movies={popular}
          onEndReached={loadMorePopular}
        />

        <MovieHorizontalList
          title="Mejor calificadas"
          movies={topRated}
          onEndReached={loadMoreTopRated}
        />

        <MovieHorizontalList
          title="Próximamente en cines"
          movies={upcoming}
          onEndReached={loadMoreUpcoming}
        />
      </ScrollView>

      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
  },
  centered: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  statusText: {
    color: '#4b5563',
    fontSize: 15,
    textAlign: 'center',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 15,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

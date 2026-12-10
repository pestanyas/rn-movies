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

function mergeUniqueMovies(current, incoming) {
  const seen = new Set(current.map((movie) => movie.id));
  const uniqueIncoming = incoming.filter((movie) => !seen.has(movie.id));
  return [...current, ...uniqueIncoming];
}

export default function HomeScreen() {
  const [nowPlaying, setNowPlaying] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [upcoming, setUpcoming] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const pagesRef = useRef({
    popular: 1,
    topRated: 1,
    upcoming: 1,
  });

  const loadInitialMovies = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      pagesRef.current = { popular: 1, topRated: 1, upcoming: 1 };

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

  useEffect(() => {
    loadInitialMovies();
  }, [loadInitialMovies]);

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

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.statusText}>Cargando películas...</Text>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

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
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadInitialMovies(true)}
          />
        }
      >
        <Text style={styles.appTitle}>Movie App</Text>

        <MainSlideshow movies={nowPlaying} />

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

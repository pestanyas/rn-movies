import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ActorCard from '../../components/ActorCard';
import { getMovieById, getMovieCredits } from '../../utils/tmdb';

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);

  useEffect(() => {
    if (!id) return;

    async function loadMovieDetail() {
      try {
        const [movieData, castData] = await Promise.all([
          getMovieById(id),
          getMovieCredits(id),
        ]);
        setMovie(movieData);
        setCast(castData);
      } catch (err) {
        console.error(err);
      }
    }

    loadMovieDetail();
  }, [id]);

  if (!movie) {
    return (
      <View style={styles.centered}>
        <Text style={styles.bodyText}>Cargando...</Text>
      </View>
    );
  }

  const genresText = movie.genres.join(', ');
  const budgetText = movie.budget
    ? `$${movie.budget.toLocaleString('en-US')}`
    : 'No disponible';

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.posterWrapper}>
          {movie.poster ? (
            <Image
              source={{ uri: movie.poster }}
              style={styles.poster}
              resizeMode="cover" />)
            : null}
        </View>

        <View style={styles.body}>
          {movie.originalTitle ? (
            <Text style={styles.originalTitle}>{movie.originalTitle}</Text>
          ) : null}

          <Text style={styles.title}>{movie.title}</Text>

          <Text style={styles.ratingGenres}>
            {movie.rating}
            {genresText ? ` - ${genresText}` : ''}
          </Text>

          <Text style={styles.sectionTitle}>Historia</Text>
          <Text style={styles.bodyText}>{movie.overview}</Text>

          <Text style={styles.sectionTitle}>Presupuesto</Text>
          <Text style={styles.bodyText}>{budgetText}</Text>

          {cast.length > 0 ? (
            <View>
              <Text style={styles.sectionTitle}>Actores</Text>
              <FlatList
                data={cast}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.castList}
                renderItem={({ item }) => <ActorCard actor={item} />}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>

      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backArrow}>←</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centered: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  posterWrapper: {
    aspectRatio: 0.72,
    width: '100%',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 28,
  },
  originalTitle: {
    fontSize: 15,
    color: '#4b5563',
    marginBottom: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  ratingGenres: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginTop: 14,
    marginBottom: 6,
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#1f2937',
  },
  castList: {
    paddingTop: 6,
    paddingBottom: 8,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
});

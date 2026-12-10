/**
 * Pantalla dinámica de detalle de película (`/movie/[id]`).
 * En Expo Router, los corchetes `[id]` en el nombre del archivo capturan
 * un parámetro variable de la URL (por ejemplo `/movie/550`).
 */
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
  // `useLocalSearchParams`: extrae los parámetros dinámicos de la ruta actual (aquí `id`)
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);

  // Cada vez que cambia el `id`, pedimos en paralelo el detalle de la película y su reparto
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

  // Mientras no llegue la respuesta inicial, mostramos un mensaje simple de carga
  if (!movie) {
    return (
      <View style={styles.centered}>
        <Text style={styles.bodyText}>Cargando...</Text>
      </View>
    );
  }

  // Formateo de géneros como texto separado por comas y presupuesto con separadores de miles
  const genresText = movie.genres.join(', ');
  const budgetText = movie.budget
    ? `$${movie.budget.toLocaleString('en-US')}`
    : 'No disponible';

  return (
    <View style={styles.container}>
      {/* ScrollView vertical para poder leer sinopsis y reparto aunque superen el alto de pantalla */}
      <ScrollView>
        {/* Contenedor del póster superior con esquinas inferiores redondeadas y sombra */}
        <View style={styles.posterWrapper}>
          {movie.poster ? (
            <Image
              source={{ uri: movie.poster }}
              style={styles.poster}
              resizeMode="cover"
            />
          ) : null}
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

          {/* Solo renderizamos la sección de actores si la API devolvió reparto */}
          {cast.length > 0 ? (
            <View>
              <Text style={styles.sectionTitle}>Actores</Text>
              {/*
               * FlatList horizontal dentro de ScrollView vertical:
               * al tener distinta orientación (`horizontal`), ambos desplazamientos conviven sin conflicto.
               */}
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

      {/*
       * Botón flotante para volver atrás (`router.back()`).
       * Se coloca fuera del ScrollView con `position: 'absolute'` para que quede
       * siempre fijo encima del póster aunque el usuario haga scroll.
       */}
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
    // `aspectRatio: 0.72` calcula el alto automáticamente en función del ancho (proporción de póster)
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
    // `overflow: 'hidden'` recorta la imagen interior para que respete los bordes redondeados del contenedor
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
    // Posicionamiento absoluto respecto a `styles.container` para flotar sobre la esquina superior izquierda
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

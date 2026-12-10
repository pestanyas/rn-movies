/**
 * Tarjeta interactiva con el póster de una película.
 * Al pulsarla navega a la pantalla de detalle `/movie/[id]`.
 */
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

export default function MoviePoster({
  movie,
  width = 135,
  height = 200,
  style,
}) {
  // Hook de Expo Router para navegar de forma imperativa entre rutas
  const router = useRouter();

  return (
    /*
     * Pressable: componente táctil moderno de React Native (sustituye a TouchableOpacity).
     * Permite pasar una función a `style` que recibe `{ pressed }` para cambiar
     * la apariencia visual justo mientras el usuario mantiene el dedo pulsado.
     */
    <Pressable
      onPress={() => router.push(`/movie/${movie.id}`)}
      style={({ pressed }) => [
        styles.container,
        { width, height },
        pressed && styles.pressed,
        style,
      ]}
    >
      {movie.poster ? (
        <Image
          source={{ uri: movie.poster }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        /* Si no hay imagen de póster, mostramos el título centrado dentro de una tarjeta gris */
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText} numberOfLines={3}>
            {movie.title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    backgroundColor: '#e2e8f0',
    // Las propiedades `shadow*` aplican sombra únicamente en iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    // `elevation` es el equivalente de sombra nativa en Android (Material Design)
    elevation: 5,
  },
  pressed: {
    opacity: 0.8,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  placeholder: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  placeholderText: {
    color: '#475569',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
});

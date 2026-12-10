/**
 * Carrusel principal de la pantalla de inicio ("En cartelera").
 * Utiliza `react-native-reanimated-carousel` para animar las tarjetas en el hilo nativo (UI thread).
 */
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Carousel } from 'react-native-reanimated-carousel';
import MoviePoster from './MoviePoster';

export default function MainSlideshow({ movies }) {
  /*
   * `useWindowDimensions`: hook reactivo que devuelve el ancho y alto actual de la pantalla
   * y se actualiza automáticamente si el usuario rota el dispositivo o cambia el tamaño de ventana.
   */
  const { width: screenWidth } = useWindowDimensions();

  // Calculamos dimensiones proporcionales al ancho de pantalla con un máximo de 240px para tablets
  const posterWidth = Math.min(screenWidth * 0.54, 240);
  const posterHeight = Math.round(posterWidth * 1.48);
  // Distancia horizontal usada por el modo parallax para asomar los pósteres adyacentes a los lados
  const parallaxOffset = Math.round(screenWidth - posterWidth * 0.98);

  if (!movies.length) return null;

  return (
    <View style={styles.container}>
      {/*
       * Carousel (react-native-reanimated-carousel):
       * Carrusel animado con gestos nativos que depende de `react-native-reanimated`
       * y `react-native-gesture-handler` (de ahí la necesidad de GestureHandlerRootView en `_layout.js`).
       */}
      <Carousel
        data={movies}
        // `loop` permite desplazamiento infinito: tras la última película vuelve a la primera
        loop
        style={{ width: screenWidth, height: posterHeight + 16 }}
        /*
         * `layout`: configura el efecto visual "parallax" en v5 de la librería:
         * - `scale`: escala del elemento central (0.98 = casi tamaño completo)
         * - `adjacentScale`: tamaño reducido de las tarjetas vecinas (0.8 = 80%)
         * - `offset`: cuánto se acercan las tarjetas laterales hacia el centro
         */
        layout={{
          type: 'parallax',
          scale: 0.98,
          adjacentScale: 0.8,
          offset: parallaxOffset,
        }}
        /*
         * `onConfigurePanGesture`: ajusta el gesto horizontal del carrusel.
         * `activeOffsetX([-10, 10])` exige mover al menos 10px en horizontal para activar el carrusel,
         * evitando que robe el gesto cuando el usuario solo quiere hacer scroll vertical en la pantalla.
         */
        onConfigurePanGesture={(gesture) => gesture.activeOffsetX([-10, 10])}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <MoviePoster
              movie={item}
              width={posterWidth}
              height={posterHeight}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

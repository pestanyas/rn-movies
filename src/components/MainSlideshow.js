import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Carousel } from 'react-native-reanimated-carousel';
import MoviePoster from './MoviePoster';

export default function MainSlideshow({ movies }) {
  const { width: screenWidth } = useWindowDimensions();

  const posterWidth = Math.min(screenWidth * 0.54, 240);
  const posterHeight = Math.round(posterWidth * 1.48);
  const parallaxOffset = Math.round(screenWidth - posterWidth * 0.98);

  if (!movies.length) return null;

  return (
    <View style={styles.container}>
      <Carousel
        data={movies}
        loop
        style={{ width: screenWidth, height: posterHeight + 16 }}
        layout={{
          type: 'parallax',
          scale: 0.98,
          adjacentScale: 0.8,
          offset: parallaxOffset,
        }}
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

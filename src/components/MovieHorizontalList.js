import { useEffect, useRef } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import MoviePoster from './MoviePoster';

export default function MovieHorizontalList({
  title,
  movies,
  onEndReached,
}) {
  const isLoadingRef = useRef(false);

  useEffect(() => {
    isLoadingRef.current = false;
  }, [movies]);

  const handleEndReached = () => {
    if (!onEndReached || isLoadingRef.current) return;
    isLoadingRef.current = true;
    onEndReached();
  };

  return (
    <View style={styles.container}>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      <FlatList
        data={movies}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        renderItem={({ item }) => (
          <MoviePoster
            movie={item}
            width={118}
            height={176}
            style={styles.posterItem}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#111827',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  posterItem: {
    marginHorizontal: 5,
  },
});

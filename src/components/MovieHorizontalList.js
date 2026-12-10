/**
 * Lista horizontal reutilizable de películas con título de sección
 * y soporte para scroll infinito (paginación al acercarse al final).
 */
import { useEffect, useRef } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import MoviePoster from './MoviePoster';

export default function MovieHorizontalList({
  title,
  movies,
  onEndReached,
}) {
  /*
   * `useRef` guarda una bandera mutable (`isLoadingRef.current`) que persiste entre renders
   * sin provocar un nuevo renderizado al cambiar. Sirve para evitar disparar varias
   * peticiones de página seguidas mientras la lista sigue cerca del final.
   */
  const isLoadingRef = useRef(false);

  // Cuando cambia el array `movies` (ya llegaron nuevas películas), desbloqueamos la carga
  useEffect(() => {
    isLoadingRef.current = false;
  }, [movies]);

  // Se ejecuta al acercarse al final del scroll y protege frente a llamadas duplicadas
  const handleEndReached = () => {
    if (!onEndReached || isLoadingRef.current) return;
    isLoadingRef.current = true;
    onEndReached();
  };

  return (
    <View style={styles.container}>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      {/*
       * FlatList: componente virtualizado de React Native para listas largas.
       * Solo renderiza en memoria los elementos visibles (más un pequeño margen),
       * a diferencia de `.map()` dentro de un `ScrollView`, mejorando el rendimiento.
       */}
      <FlatList
        data={movies}
        // Genera una clave única por película combinando `id` e índice para evitar colisiones
        keyExtractor={(item, index) => `${item.id}-${index}`}
        // Convierte la lista en un carrusel horizontal
        horizontal
        // Oculta la barra de desplazamiento horizontal del sistema
        showsHorizontalScrollIndicator={false}
        // `contentContainerStyle` aplica padding al contenedor interno desplazable, no al marco exterior
        contentContainerStyle={styles.listContent}
        onEndReached={handleEndReached}
        // `0.4` indica que `onEndReached` se dispara cuando falta el 40% del tamaño visible para llegar al final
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

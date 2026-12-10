/**
 * Tarjeta vertical que muestra la foto (o un marcador alternativo),
 * el nombre real y el personaje de un actor del reparto.
 */
import { Image, StyleSheet, Text, View } from 'react-native';

export default function ActorCard({ actor }) {
  return (
    <View style={styles.card}>
      {/* Si el actor tiene foto, cargamos la imagen remota; si no, mostramos un recuadro de relleno */}
      {actor.photo ? (
        <Image
          source={{ uri: actor.photo }}
          style={styles.photo}
          // `resizeMode="cover"` recorta proporcionalmente la foto para llenar el tamaño exacto sin deformarla
          resizeMode="cover"
        />
      ) : (
        /* En React Native se pueden combinar estilos pasando un array: el segundo sobrescribe o amplía al primero */
        <View style={[styles.photo, styles.placeholder]}>
          <Text style={styles.placeholderText}>Sin foto</Text>
        </View>
      )}

      {/* `numberOfLines={2}` trunca el texto con puntos suspensivos (...) si supera dos líneas */}
      <Text style={styles.name} numberOfLines={2}>
        {actor.name}
      </Text>
      <Text style={styles.character} numberOfLines={2}>
        {actor.character}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 108,
    marginRight: 12,
  },
  photo: {
    width: 108,
    height: 150,
    borderRadius: 14,
    backgroundColor: '#e2e8f0',
    marginBottom: 8,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#64748b',
    fontSize: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 18,
  },
  character: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
    lineHeight: 16,
  },
});

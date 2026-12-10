import { Image, StyleSheet, Text, View } from 'react-native';

export default function ActorCard({ actor }) {
  return (
    <View style={styles.card}>
      {actor.photo ? (
        <Image
          source={{ uri: actor.photo }}
          style={styles.photo}
          resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.placeholder]}>
          <Text style={styles.placeholderText}>Sin foto</Text>
        </View>
      )}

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

/**
 * Layout raíz de la aplicación (Expo Router).
 * En Expo Router, los archivos `_layout.js` definen cómo se organizan
 * y navegan las pantallas de su carpeta y subcarpetas.
 */
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    /*
     * GestureHandlerRootView: contenedor obligatorio en la raíz cuando se usan
     * gestos nativos (por ejemplo, el carrusel de `react-native-reanimated-carousel`).
     * `flex: 1` hace que ocupe toda la pantalla disponible.
     */
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Stack: navegador de tipo pila (las pantallas nuevas se apilan encima de las anteriores) */}
      <Stack
        screenOptions={{
          // Oculta la barra superior de navegación por defecto en todas las pantallas
          headerShown: false,
          // Color de fondo común para el contenido de cada pantalla
          contentStyle: { backgroundColor: '#ffffff' },
        }}
      >
        {/* Pantalla principal correspondiente a `src/app/index.js` */}
        <Stack.Screen name="index" />
        {/* Pantalla de detalle dinámica correspondiente a `src/app/movie/[id].js` */}
        <Stack.Screen name="movie/[id]" />
      </Stack>
    </GestureHandlerRootView>
  );
}

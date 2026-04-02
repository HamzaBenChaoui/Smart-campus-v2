import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import DynamicLayout from '../components/DynamicLayout';
import colors from '../constants/colors';

const MapScreen = () => {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Artificial load on mount
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Approximate Taroudant ENSIASD Coordinates Mock
  const initialRegion = {
    latitude: 30.470, // Approximating Agadir/Taroudant region for mock
    longitude: -8.870,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const buildings = [
    {
      id: '1',
      title: 'Bâtiment Principal',
      description: 'Administration & Amphis (5 Salles)',
      coordinate: { latitude: 30.4715, longitude: -8.8685 }
    },
    {
      id: '2',
      title: 'Bâtiment A',
      description: 'Département Info (12 Salles)',
      coordinate: { latitude: 30.4690, longitude: -8.8710 }
    },
    {
      id: '3',
      title: 'Bâtiment B',
      description: 'Labos et TPs (8 Salles)',
      coordinate: { latitude: 30.4685, longitude: -8.8690 }
    },
    {
      id: '4',
      title: 'Bibliothèque',
      description: 'Espace d\'étude tranquille',
      coordinate: { latitude: 30.4720, longitude: -8.8705 }
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Carte du Campus</Text>
      </View>
      <DynamicLayout loading={loading} skeletonType="detail">
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={initialRegion}
          showsUserLocation={true}
        >
          {buildings.map(building => (
            <Marker
              key={building.id}
              coordinate={building.coordinate}
              title={building.title}
              description={building.description}
              pinColor={colors.primary}
            />
          ))}
        </MapView>
        <View style={styles.legendContainer}>
          <Text style={styles.legendTitle}>Bâtiments campus</Text>
          <Text style={styles.legendText}>Appuyez sur un marqueur pour voir les détails.</Text>
        </View>
      </DynamicLayout>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.white,
    padding: 20,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 1,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  map: {
    flex: 1,
  },
  legendContainer: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textMain,
    marginBottom: 4,
  },
  legendText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default MapScreen;

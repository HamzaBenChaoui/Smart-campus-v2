import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import * as Animatable from 'react-native-animatable';
import LottieView from 'lottie-react-native';
import colors from '../constants/colors';

const DynamicLayout = ({ 
  children, 
  loading, 
  empty, 
  skeletonType = 'list', 
  emptyMessage = "Aucune donnée disponible",
  animation = "fadeInUp",
  duration = 800
}) => {
  const [showData, setShowData] = useState(false);

  useEffect(() => {
    if (!loading && !empty) {
      setShowData(true);
    } else {
      setShowData(false);
    }
  }, [loading, empty]);

  if (loading) {
    return (
      <View style={styles.container}>
        <SkeletonPlaceholder backgroundColor={colors.border} highlightColor={colors.white}>
          {skeletonType === 'list' && (
             <SkeletonPlaceholder.Item alignItems="center">
               <SkeletonPlaceholder.Item width="90%" height={80} borderRadius={16} marginTop={20} />
               <SkeletonPlaceholder.Item width="90%" height={80} borderRadius={16} marginTop={12} />
               <SkeletonPlaceholder.Item width="90%" height={80} borderRadius={16} marginTop={12} />
               <SkeletonPlaceholder.Item width="90%" height={80} borderRadius={16} marginTop={12} />
             </SkeletonPlaceholder.Item>
          )}
          {skeletonType === 'detail' && (
             <SkeletonPlaceholder.Item padding={20}>
               <SkeletonPlaceholder.Item width="60%" height={30} borderRadius={8} marginBottom={20} />
               <SkeletonPlaceholder.Item width="100%" height={150} borderRadius={16} marginBottom={20} />
               <SkeletonPlaceholder.Item width="80%" height={20} borderRadius={8} marginBottom={10} />
               <SkeletonPlaceholder.Item width="70%" height={20} borderRadius={8} />
             </SkeletonPlaceholder.Item>
          )}
          {skeletonType === 'grid' && (
            <SkeletonPlaceholder.Item flexDirection="row" flexWrap="wrap" justifyContent="space-evenly" padding={10}>
               <SkeletonPlaceholder.Item width="45%" height={120} borderRadius={16} marginTop={10} />
               <SkeletonPlaceholder.Item width="45%" height={120} borderRadius={16} marginTop={10} />
               <SkeletonPlaceholder.Item width="45%" height={120} borderRadius={16} marginTop={10} />
               <SkeletonPlaceholder.Item width="45%" height={120} borderRadius={16} marginTop={10} />
            </SkeletonPlaceholder.Item>
          )}
        </SkeletonPlaceholder>
      </View>
    );
  }

  if (empty) {
    return (
      <View style={styles.emptyContainer}>
        <LottieView
          source={require('../../assets/animations/empty.json')}
          autoPlay
          loop
          style={styles.lottieEmpty}
        />
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      </View>
    );
  }

  if (showData) {
    return (
      <Animatable.View animation={animation} duration={duration} style={styles.dataContainer}>
        {children}
      </Animatable.View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  dataContainer: {
    flex: 1,
    width: '100%',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  lottieEmpty: {
    width: 250,
    height: 250,
  },
  emptyText: {
    marginTop: 20,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  }
});

export default DynamicLayout;

import React from 'react';
import {StyleSheet, View, Dimensions, Animated} from 'react-native';
import {Colors} from '../../../theme';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.7;

const SkeletonCard: React.FC = () => {
  const animatedValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={styles.card}>
      <Animated.View style={[styles.skeletonLine, styles.title, {opacity}]} />
      <Animated.View style={[styles.skeletonLine, styles.price, {opacity}]} />
      <Animated.View
        style={[styles.skeletonLine, styles.booking, {opacity}]}
      />
      <View style={styles.inclusionsSkeleton}>
        <Animated.View
          style={[styles.skeletonLine, styles.inclusion, {opacity}]}
        />
        <Animated.View
          style={[styles.skeletonLine, styles.inclusion, {opacity}]}
        />
      </View>
    </View>
  );
};

const PackagesSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.headerSkeleton} />
      <View style={styles.cardsContainer}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
    </View>
  );
};

export default PackagesSkeleton;

const styles = StyleSheet.create({
  container: {
    marginTop: 15,
  },
  headerSkeleton: {
    width: 100,
    height: 20,
    backgroundColor: Colors.LightGray,
    borderRadius: 4,
    marginBottom: 10,
  },
  cardsContainer: {
    flexDirection: 'row',
    paddingRight: 20,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.White,
    borderRadius: 12,
    marginRight: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.Halfwit,
  },
  skeletonLine: {
    backgroundColor: Colors.LightGray,
    borderRadius: 4,
  },
  title: {
    height: 18,
    width: '70%',
    marginBottom: 12,
  },
  price: {
    height: 22,
    width: '50%',
    marginBottom: 8,
  },
  booking: {
    height: 14,
    width: '40%',
    marginBottom: 16,
  },
  inclusionsSkeleton: {
    marginTop: 8,
  },
  inclusion: {
    height: 12,
    width: '80%',
    marginBottom: 8,
  },
});

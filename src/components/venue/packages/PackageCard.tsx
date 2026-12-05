import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {TextView} from '../../core';
import {Colors} from '../../../theme';
import Fonts from '../../../theme/Fonts';
import {Package} from '../../../models/VendorDetailsType';
import {formatPackagePrice} from '../../../utils/packageUtils';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.7;

interface PackageCardProps {
  pkg: Package;
  onPress: () => void;
}

const PackageCard: React.FC<PackageCardProps> = ({pkg, onPress}) => {
  const hasImages = pkg.images && pkg.images.length > 0;
  const displayInclusions = pkg.inclusions?.slice(0, 3) || [];
  const remainingInclusions = (pkg.inclusions?.length || 0) - 3;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.9}>
      {pkg.is_popular && (
        <View style={styles.popularRibbon}>
          <TextView type="h8" color={Colors.White} style={styles.ribbonText}>
            Most Popular
          </TextView>
        </View>
      )}

      <View style={styles.cardContent}>
        <TextView type="h6" style={styles.packageName} numberOfLines={2}>
          {pkg.name}
        </TextView>

        <TextView type="h5" color={Colors.PrimaryColor} style={styles.price}>
          {formatPackagePrice(pkg.price, pkg.price_type, pkg.price_max)}
        </TextView>

        {pkg.booking_price > 0 && (
          <TextView type="h8" style={styles.bookingPrice}>
            Booking: Rs {pkg.booking_price.toLocaleString('en-IN')}
          </TextView>
        )}

        {displayInclusions.length > 0 && (
          <View style={styles.inclusionsContainer}>
            {displayInclusions.map((inclusion, index) => (
              <View key={index} style={styles.inclusionRow}>
                <Icon
                  name="check-circle"
                  size={14}
                  color={Colors.GreenEmeRald}
                />
                <TextView
                  type="h8"
                  style={styles.inclusionText}
                  numberOfLines={1}>
                  {inclusion}
                </TextView>
              </View>
            ))}
            {remainingInclusions > 0 && (
              <TextView type="h8" color={Colors.PrimaryColor}>
                +{remainingInclusions} more
              </TextView>
            )}
          </View>
        )}

        <View style={styles.footer}>
          {hasImages && (
            <View style={styles.imageChip}>
              <Icon name="image-multiple" size={14} color={Colors.Gray} />
              <TextView type="h8" style={styles.chipText}>
                {pkg.images!.length} photos
              </TextView>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default PackageCard;

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.White,
    borderRadius: 12,
    marginRight: 12,
    shadowColor: Colors.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.Halfwit,
  },
  popularRibbon: {
    position: 'absolute',
    top: 12,
    right: -30,
    backgroundColor: Colors.PrimaryColor,
    paddingHorizontal: 30,
    paddingVertical: 4,
    transform: [{rotate: '45deg'}],
    zIndex: 1,
  },
  ribbonText: {
    fontWeight: '600',
    textTransform: 'uppercase',
    fontSize: 9,
  },
  cardContent: {
    padding: 16,
  },
  packageName: {
    fontFamily: Fonts.bold,
    marginBottom: 8,
    marginRight: 20,
  },
  price: {
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },
  bookingPrice: {
    color: Colors.Gray,
    fontFamily: Fonts.light,
    marginBottom: 12,
  },
  inclusionsContainer: {
    marginBottom: 12,
  },
  inclusionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  inclusionText: {
    marginLeft: 6,
    color: Colors.Gray,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  chipText: {
    marginLeft: 4,
    color: Colors.Gray,
  },
});

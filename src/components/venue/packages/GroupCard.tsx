import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {TextView, ImageView} from '../../core';
import {Colors} from '../../../theme';
import Fonts from '../../../theme/Fonts';
import {PackageGroup} from '../../../models/VendorDetailsType';
import {getMinPackagePrice} from '../../../utils/packageUtils';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.7;

interface GroupCardProps {
  group: PackageGroup;
  onPress: () => void;
}

const GroupCard: React.FC<GroupCardProps> = ({group, onPress}) => {
  const minPrice = getMinPackagePrice(group.packages);
  const hasImage = !!group.image;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        {hasImage ? (
          <ImageView
            uri={group.image}
            type="ONLINE"
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Icon name="package-variant" size={40} color={Colors.Gray} />
          </View>
        )}
        <View style={styles.overlay}>
          <TextView type="h5" color={Colors.White} style={styles.groupName}>
            {group.name}
          </TextView>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.infoRow}>
          <View style={styles.packageCount}>
            <Icon name="tag-multiple" size={16} color={Colors.PrimaryColor} />
            <TextView type="h7" style={styles.countText}>
              {group.packages.length} packages
            </TextView>
          </View>

          <TextView type="h7" color={Colors.PrimaryColor} style={styles.price}>
            {minPrice > 0
              ? `From Rs ${minPrice.toLocaleString('en-IN')}`
              : 'Contact for price'}
          </TextView>
        </View>

        {group.description && (
          <TextView
            type="h8"
            style={styles.description}
            numberOfLines={2}>
            {group.description}
          </TextView>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default GroupCard;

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
  imageContainer: {
    height: 100,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.LightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  groupName: {
    fontFamily: Fonts.bold,
  },
  cardContent: {
    padding: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  packageCount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: {
    marginLeft: 4,
    color: Colors.Gray,
  },
  price: {
    fontFamily: Fonts.bold,
  },
  description: {
    color: Colors.Gray,
    marginTop: 4,
  },
});

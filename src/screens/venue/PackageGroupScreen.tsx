import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {AppContainer, Header, TextView, ImageView, Spacer} from '../../components';
import {Colors} from '../../theme';
import Fonts from '../../theme/Fonts';
import {useNavigationHook, useRouteHook} from '../../hooks';
import {Package} from '../../models/VendorDetailsType';
import {formatPackagePrice} from '../../utils/packageUtils';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

interface PackageListItemProps {
  pkg: Package;
  onPress: () => void;
}

const PackageListItem: React.FC<PackageListItemProps> = ({pkg, onPress}) => {
  const hasImages = pkg.images && pkg.images.length > 0;
  const displayInclusions = pkg.inclusions?.slice(0, 3) || [];
  const remainingInclusions = (pkg.inclusions?.length || 0) - 3;

  return (
    <TouchableOpacity
      style={styles.packageCard}
      onPress={onPress}
      activeOpacity={0.9}>
      {pkg.is_popular && (
        <View style={styles.popularBadge}>
          <Icon name="star" size={12} color={Colors.White} />
          <TextView type="h8" color={Colors.White} style={styles.popularText}>
            Most Popular
          </TextView>
        </View>
      )}

      <View style={styles.cardHeader}>
        <TextView type="h5" style={styles.packageName}>
          {pkg.name}
        </TextView>
        <TextView type="h5" color={Colors.PrimaryColor} style={styles.price}>
          {formatPackagePrice(pkg.price, pkg.price_type, pkg.price_max)}
        </TextView>
      </View>

      {pkg.booking_price > 0 && (
        <TextView type="h8" style={styles.bookingPrice}>
          Booking Price: Rs {pkg.booking_price.toLocaleString('en-IN')}
        </TextView>
      )}

      {displayInclusions.length > 0 && (
        <View style={styles.inclusionsContainer}>
          {displayInclusions.map((inclusion, index) => (
            <View key={index} style={styles.inclusionRow}>
              <Icon name="check-circle" size={14} color={Colors.GreenEmeRald} />
              <TextView type="h8" style={styles.inclusionText} numberOfLines={1}>
                {inclusion}
              </TextView>
            </View>
          ))}
          {remainingInclusions > 0 && (
            <TextView type="h8" color={Colors.PrimaryColor}>
              +{remainingInclusions} more inclusions
            </TextView>
          )}
        </View>
      )}

      <View style={styles.cardFooter}>
        {hasImages && (
          <View style={styles.imageChip}>
            <Icon name="image-multiple" size={14} color={Colors.Gray} />
            <TextView type="h8" style={styles.chipText}>
              {pkg.images!.length} photos
            </TextView>
          </View>
        )}
        <View style={styles.viewDetailsChip}>
          <TextView type="h8" color={Colors.PrimaryColor}>
            View Details
          </TextView>
          <Icon name="chevron-right" size={16} color={Colors.PrimaryColor} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const PackageGroupScreen = () => {
  const {navigation, goBack} = useNavigationHook();
  const {group, vendorName, vendorId, vendorPhone} = useRouteHook({
    screenName: 'PackageGroupScreen',
  }).params;

  const handlePackagePress = (pkg: Package) => {
    navigation.navigate('PackageDetail', {
      package: pkg,
      groupName: group.name,
      vendorName,
      vendorId,
      vendorPhone,
    });
  };

  const sortedPackages = [...group.packages].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );

  return (
    <SafeAreaView style={styles.container}>
      <AppContainer>
        <Header onBackPress={goBack} title={group.name} />
      </AppContainer>

      {group.image && (
        <ImageView
          uri={group.image}
          type="ONLINE"
          style={styles.headerImage}
          resizeMode="cover"
        />
      )}

      <FlatList
        data={sortedPackages}
        keyExtractor={(item, index) =>
          item.id?.toString() || `pkg-${index}`
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerInfo}>
            {group.description && (
              <>
                <TextView type="h7" style={styles.description}>
                  {group.description}
                </TextView>
                <Spacer height={10} />
              </>
            )}
            <TextView type="h6" style={styles.packagesCount}>
              {group.packages.length} package
              {group.packages.length !== 1 ? 's' : ''} available
            </TextView>
          </View>
        }
        renderItem={({item}) => (
          <PackageListItem pkg={item} onPress={() => handlePackagePress(item)} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="package-variant" size={60} color={Colors.LightGray} />
            <TextView type="h6" style={styles.emptyText}>
              No packages available
            </TextView>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default PackageGroupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.White,
  },
  headerImage: {
    width: SCREEN_WIDTH,
    height: 180,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  headerInfo: {
    marginBottom: 16,
  },
  description: {
    color: Colors.Gray,
    lineHeight: 20,
  },
  packagesCount: {
    fontFamily: Fonts.bold,
  },
  packageCard: {
    backgroundColor: Colors.White,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.Halfwit,
  },
  popularBadge: {
    position: 'absolute',
    top: -1,
    right: -1,
    backgroundColor: Colors.PrimaryColor,
    borderTopRightRadius: 11,
    borderBottomLeftRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  popularText: {
    marginLeft: 4,
    fontWeight: '600',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  packageName: {
    flex: 1,
    fontFamily: Fonts.bold,
    marginRight: 12,
  },
  price: {
    fontFamily: Fonts.bold,
  },
  bookingPrice: {
    color: Colors.Gray,
    marginBottom: 12,
  },
  inclusionsContainer: {
    marginTop: 8,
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
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  imageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LightGray,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipText: {
    marginLeft: 4,
    color: Colors.Gray,
  },
  viewDetailsChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: Colors.Gray,
    marginTop: 16,
  },
});

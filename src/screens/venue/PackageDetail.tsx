import React, {useState, useRef, useCallback} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  FlatList,
  Animated,
} from 'react-native';
import {
  AppContainer,
  Header,
  TextView,
  Spacer,
  Button,
} from '../../components';
import {Colors} from '../../theme';
import Fonts from '../../theme/Fonts';
import {useNavigationHook, useRouteHook} from '../../hooks';
import {Package, PackageAddon} from '../../models/VendorDetailsType';
import {
  formatPackagePrice,
  isHtmlContent,
  getImageUrl,
} from '../../utils/packageUtils';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import WebView from 'react-native-webview';
import FastImage from 'react-native-fast-image';
import {
  PinchGestureHandler,
  GestureHandlerRootView,
  State,
  PinchGestureHandlerGestureEvent,
  HandlerStateChangeEvent,
  PinchGestureHandlerEventPayload,
} from 'react-native-gesture-handler';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');
const IMAGE_HEIGHT = 280;

interface ImageCarouselProps {
  images: string[];
  onImagePress: (index: number) => void;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({images, onImagePress}) => {
  const scrollX = useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = Animated.event(
    [{nativeEvent: {contentOffset: {x: scrollX}}}],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
        setActiveIndex(index);
      },
    },
  );

  return (
    <View style={styles.carouselContainer}>
      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(_, index) => `img-${index}`}
        renderItem={({item, index}) => (
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() => onImagePress(index)}>
            <FastImage
              source={{uri: getImageUrl(item), priority: FastImage.priority.high}}
              style={styles.carouselImage}
              resizeMode={FastImage.resizeMode.cover}
            />
          </TouchableOpacity>
        )}
      />
      {images.length > 1 && (
        <View style={styles.pagination}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === activeIndex && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      )}
      <View style={styles.imageCounter}>
        <Icon name="image" size={14} color={Colors.White} />
        <TextView type="h8" color={Colors.White} style={styles.counterText}>
          {activeIndex + 1}/{images.length}
        </TextView>
      </View>
    </View>
  );
};

interface FullScreenViewerProps {
  images: string[];
  initialIndex: number;
  visible: boolean;
  onClose: () => void;
}

const FullScreenViewer: React.FC<FullScreenViewerProps> = ({
  images,
  initialIndex,
  visible,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const scale = useRef(new Animated.Value(1)).current;
  const baseScale = useRef(1);
  const flatListRef = useRef<FlatList>(null);

  React.useEffect(() => {
    if (visible && flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({index: initialIndex, animated: false});
      }, 100);
    }
  }, [visible, initialIndex]);

  const onPinchEvent = useCallback(
    (event: PinchGestureHandlerGestureEvent) => {
      const newScale = baseScale.current * event.nativeEvent.scale;
      scale.setValue(Math.min(Math.max(newScale, 1), 4));
    },
    [scale],
  );

  const onPinchStateChange = useCallback(
    (event: HandlerStateChangeEvent<PinchGestureHandlerEventPayload>) => {
      if (event.nativeEvent.oldState === State.ACTIVE) {
        baseScale.current = Math.min(
          Math.max(baseScale.current * event.nativeEvent.scale, 1),
          4,
        );
        if (baseScale.current < 1.1) {
          baseScale.current = 1;
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
          }).start();
        }
      }
    },
    [scale],
  );

  const resetZoom = useCallback(() => {
    baseScale.current = 1;
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [scale]);

  const onViewableItemsChanged = useRef(({viewableItems}: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
      resetZoom();
    }
  }).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.fullScreenContainer}>
        <View style={styles.fullScreenHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="close" size={28} color={Colors.White} />
          </TouchableOpacity>
          <TextView type="h6" color={Colors.White}>
            {currentIndex + 1} / {images.length}
          </TextView>
          <View style={styles.closeButton} />
        </View>

        <FlatList
          ref={flatListRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{itemVisiblePercentThreshold: 50}}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          keyExtractor={(_, index) => `fullscreen-${index}`}
          renderItem={({item}) => (
            <PinchGestureHandler
              onGestureEvent={onPinchEvent}
              onHandlerStateChange={onPinchStateChange}>
              <Animated.View
                style={[
                  styles.fullScreenImageContainer,
                  {transform: [{scale}]},
                ]}>
                <FastImage
                  source={{uri: getImageUrl(item), priority: FastImage.priority.high}}
                  style={styles.fullScreenImage}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </Animated.View>
            </PinchGestureHandler>
          )}
        />
      </GestureHandlerRootView>
    </Modal>
  );
};

interface HtmlContentProps {
  content: string;
  collapsed: boolean;
  onToggle: () => void;
}

const HtmlContent: React.FC<HtmlContentProps> = ({
  content,
  collapsed,
  onToggle,
}) => {
  const htmlStyles = `
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        color: #555;
        line-height: 1.6;
        padding: 0;
        margin: 0;
      }
      h1, h2, h3, h4, h5, h6 {
        color: #333;
        margin: 8px 0;
      }
      p { margin: 8px 0; }
      ul, ol { padding-left: 20px; margin: 8px 0; }
      li { margin: 4px 0; }
      a { color: #F72A72; }
    </style>
  `;

  const displayContent = collapsed
    ? content.substring(0, 300) + (content.length > 300 ? '...' : '')
    : content;

  return (
    <View>
      <WebView
        source={{html: htmlStyles + displayContent}}
        style={[styles.webView, collapsed && styles.webViewCollapsed]}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      />
      {content.length > 300 && (
        <TouchableOpacity onPress={onToggle} style={styles.readMoreButton}>
          <TextView type="h7" color={Colors.PrimaryColor}>
            {collapsed ? 'Read more' : 'Read less'}
          </TextView>
        </TouchableOpacity>
      )}
    </View>
  );
};

interface PlainTextContentProps {
  content: string;
  collapsed: boolean;
  onToggle: () => void;
}

const PlainTextContent: React.FC<PlainTextContentProps> = ({
  content,
  collapsed,
  onToggle,
}) => {
  const displayContent = collapsed
    ? content.substring(0, 200) + (content.length > 200 ? '...' : '')
    : content;

  return (
    <View>
      <TextView type="h7" style={styles.plainTextContent}>
        {displayContent}
      </TextView>
      {content.length > 200 && (
        <TouchableOpacity onPress={onToggle} style={styles.readMoreButton}>
          <TextView type="h7" color={Colors.PrimaryColor}>
            {collapsed ? 'Read more' : 'Read less'}
          </TextView>
        </TouchableOpacity>
      )}
    </View>
  );
};

interface AddonsListProps {
  addons: PackageAddon[];
}

const AddonsList: React.FC<AddonsListProps> = ({addons}) => {
  return (
    <View style={styles.addonsContainer}>
      <TextView type="h6" style={styles.sectionTitle}>
        Add-ons
      </TextView>
      <Spacer height={8} />
      {addons.map((addon, index) => (
        <View key={index} style={styles.addonItem}>
          <View style={styles.addonInfo}>
            <Icon name="plus-circle-outline" size={18} color={Colors.Gray} />
            <TextView type="h7" style={styles.addonName}>
              {addon.name}
            </TextView>
          </View>
          <TextView type="h7" color={Colors.PrimaryColor} style={styles.addonPrice}>
            {formatPackagePrice(addon.price, addon.price_type)}
          </TextView>
        </View>
      ))}
    </View>
  );
};

const PackageDetail = () => {
  const {navigation, goBack} = useNavigationHook();
  const params = useRouteHook({screenName: 'PackageDetail'}).params;
  const pkg: Package = params.package;
  const groupName: string | undefined = params.groupName;
  const vendorId: string | undefined = params.vendorId;
  const vendorPhone: string | undefined = params.vendorPhone;

  const [detailsCollapsed, setDetailsCollapsed] = useState(true);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);

  const hasImages = pkg.images && pkg.images.length > 0;
  const hasInclusions = pkg.inclusions && pkg.inclusions.length > 0;
  const hasAddons = pkg.addons && pkg.addons.length > 0;
  const hasDetails = pkg.details && pkg.details.trim().length > 0;
  const isHtml = hasDetails && isHtmlContent(pkg.details);

  const handleImagePress = (index: number) => {
    setViewerInitialIndex(index);
    setViewerVisible(true);
  };

  const handleRequestPackage = () => {
    if (!global.userInfo) {
      Toast.show({
        type: 'info',
        text1: 'Sign in required',
        position: 'bottom',
        text2: 'Tap to continue',
        onPress: () => navigation.navigate('Onboarding'),
      });
      return;
    }

    const packageDetails = groupName
      ? `Package: ${pkg.name} (${groupName})`
      : `Package: ${pkg.name}`;

    navigation.navigate('SendMessage', {
      vendorPhone: vendorPhone || '',
      venueId: vendorId || '',
      prefillDetails: packageDetails,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppContainer>
        <Header onBackPress={goBack} title={pkg.name} />
      </AppContainer>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {hasImages ? (
          <ImageCarousel
            images={pkg.images!}
            onImagePress={handleImagePress}
          />
        ) : (
          <View style={styles.noImagePlaceholder}>
            <Icon name="image-off" size={50} color={Colors.LightGray} />
          </View>
        )}

        <View style={styles.content}>
          {pkg.is_popular && (
            <View style={styles.popularBadge}>
              <Icon name="star" size={14} color={Colors.White} />
              <TextView type="h8" color={Colors.White} style={styles.popularText}>
                Most Popular
              </TextView>
            </View>
          )}

          <TextView type="h3" style={styles.packageName}>
            {pkg.name}
          </TextView>

          {groupName && (
            <TextView type="h7" style={styles.groupLabel}>
              {groupName}
            </TextView>
          )}

          <Spacer height={16} />

          <View style={styles.priceBlock}>
            <TextView type="h2" color={Colors.PrimaryColor} style={styles.price}>
              {formatPackagePrice(pkg.price, pkg.price_type, pkg.price_max)}
            </TextView>
            {pkg.booking_price > 0 && (
              <View style={styles.bookingPriceStrip}>
                <Icon name="credit-card-outline" size={16} color={Colors.White} />
                <TextView type="h7" color={Colors.White} style={styles.bookingText}>
                  Booking Price: Rs {pkg.booking_price.toLocaleString('en-IN')}
                </TextView>
              </View>
            )}
          </View>

          <Spacer height={20} />

          {hasInclusions && (
            <>
              <TextView type="h6" style={styles.sectionTitle}>
                What's Included
              </TextView>
              <Spacer height={8} />
              <View style={styles.inclusionsList}>
                {pkg.inclusions!.map((inclusion, index) => (
                  <View key={index} style={styles.inclusionItem}>
                    <Icon
                      name="check-circle"
                      size={18}
                      color={Colors.GreenEmeRald}
                    />
                    <TextView type="h7" style={styles.inclusionText}>
                      {inclusion}
                    </TextView>
                  </View>
                ))}
              </View>
              <Spacer height={20} />
            </>
          )}

          {hasAddons && <AddonsList addons={pkg.addons!} />}

          {hasDetails && (
            <>
              <Spacer height={20} />
              <TextView type="h6" style={styles.sectionTitle}>
                Details
              </TextView>
              <Spacer height={8} />
              {isHtml ? (
                <HtmlContent
                  content={pkg.details}
                  collapsed={detailsCollapsed}
                  onToggle={() => setDetailsCollapsed(!detailsCollapsed)}
                />
              ) : (
                <PlainTextContent
                  content={pkg.details}
                  collapsed={detailsCollapsed}
                  onToggle={() => setDetailsCollapsed(!detailsCollapsed)}
                />
              )}
            </>
          )}

          <Spacer height={100} />
        </View>
      </ScrollView>

      <View style={styles.stickyButton}>
        <Button
          text="Request this package"
          onPress={handleRequestPackage}
          style={styles.requestButton}
        />
      </View>

      {hasImages && (
        <FullScreenViewer
          images={pkg.images!}
          initialIndex={viewerInitialIndex}
          visible={viewerVisible}
          onClose={() => setViewerVisible(false)}
        />
      )}
    </SafeAreaView>
  );
};

export default PackageDetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.White,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  carouselContainer: {
    position: 'relative',
  },
  carouselImage: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
  },
  pagination: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: Colors.White,
  },
  imageCounter: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterText: {
    marginLeft: 4,
  },
  noImagePlaceholder: {
    width: SCREEN_WIDTH,
    height: 150,
    backgroundColor: Colors.LightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PrimaryColor,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  popularText: {
    marginLeft: 4,
    fontWeight: '600',
  },
  packageName: {
    fontFamily: Fonts.bold,
  },
  groupLabel: {
    color: Colors.Gray,
    marginTop: 4,
  },
  priceBlock: {
    backgroundColor: Colors.PrimaryColorLight,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.PrimaryColor,
  },
  price: {
    fontFamily: Fonts.bold,
  },
  bookingPriceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PrimaryColor,
    marginTop: 12,
    marginHorizontal: -16,
    marginBottom: -16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 12,
  },
  bookingText: {
    marginLeft: 8,
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
  },
  inclusionsList: {
    backgroundColor: Colors.LightGray,
    borderRadius: 12,
    padding: 16,
  },
  inclusionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  inclusionText: {
    marginLeft: 10,
    flex: 1,
    color: Colors.Gray,
    lineHeight: 20,
  },
  addonsContainer: {
    backgroundColor: Colors.White,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.Halfwit,
    padding: 16,
  },
  addonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.Halfwit,
  },
  addonInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  addonName: {
    marginLeft: 10,
    flex: 1,
  },
  addonPrice: {
    fontFamily: Fonts.bold,
  },
  webView: {
    minHeight: 100,
    backgroundColor: 'transparent',
  },
  webViewCollapsed: {
    maxHeight: 120,
    overflow: 'hidden',
  },
  plainTextContent: {
    color: Colors.Gray,
    lineHeight: 22,
  },
  readMoreButton: {
    marginTop: 8,
  },
  stickyButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.White,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.Halfwit,
    shadowColor: Colors.Black,
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  requestButton: {
    marginHorizontal: 0,
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: Colors.Black,
  },
  fullScreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
  },
});

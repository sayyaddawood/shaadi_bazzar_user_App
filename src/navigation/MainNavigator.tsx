import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  Login,
  OtpVerification,
  Splash,
  Register,
  Onboarding,
  VenueDetail,
  SendMessage,
  VenueCategoriesList,
  AlbumListing,
  WriteReview,
  CheckAvailability,
  ViewAllAlbums,
  AlbumGallery,
  UserSettings,
  Search,
  VendorsSubCategories,
  PrivacyPolicy,
  Cities,
  Budget,
  PackageGroupScreen,
  PackageDetail,
} from '../screens';
import { navigationRef } from './navigationService';

const Stack = createNativeStackNavigator();

import { DefaultTheme } from '@react-navigation/native';
import BottomTabs from './BottomTabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, View } from 'react-native';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#000',
  },
};

function MainNavigator() {
  let initialRouteName = 'Splash';
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flex: 1,
        paddingBottom: Platform.OS === 'ios' ? 0 : insets.bottom,
      }}
    >
      <NavigationContainer ref={navigationRef} theme={navTheme}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
          initialRouteName={initialRouteName}
        >
          <Stack.Screen
            name="VenueDetail"
            component={VenueDetail}
            options={options}
          />
          <Stack.Screen
            name="HomeTabs"
            component={BottomTabs}
            options={options}
          />
          <Stack.Screen name="Splash" component={Splash} options={options} />
          <Stack.Screen name="Login" component={Login} options={options} />
          <Stack.Screen
            name="VenueCategoriesList"
            component={VenueCategoriesList}
            options={options}
          />
          <Stack.Screen
            name="Register"
            component={Register}
            options={options}
          />
          <Stack.Screen
            name="Onboarding"
            component={Onboarding}
            options={options}
          />
          <Stack.Screen
            name="OtpVerification"
            component={OtpVerification}
            options={options}
          />
          <Stack.Screen
            name="SendMessage"
            component={SendMessage}
            options={options}
          />
          <Stack.Screen
            name="AlbumListing"
            component={AlbumListing}
            options={options}
          />
          <Stack.Screen
            name="WriteReview"
            component={WriteReview}
            options={options}
          />
          <Stack.Screen
            name="CheckAvailability"
            component={CheckAvailability}
            options={options}
          />
          <Stack.Screen
            name="ViewAllAlbums"
            component={ViewAllAlbums}
            options={options}
          />
          <Stack.Screen
            name="AlbumGallery"
            component={AlbumGallery}
            options={options}
          />

          <Stack.Screen
            name="UserSettings"
            component={UserSettings}
            options={options}
          />

          <Stack.Screen name="Search" component={Search} options={options} />
          <Stack.Screen
            name="VendorsSubCategories"
            component={VendorsSubCategories}
            options={options}
          />
          <Stack.Screen
            name="PrivacyPolicy"
            component={PrivacyPolicy}
            options={options}
          />
          <Stack.Screen name="Cities" component={Cities} options={options} />
          <Stack.Screen name="Budget" component={Budget} options={options} />
          <Stack.Screen
            name="PackageGroupScreen"
            component={PackageGroupScreen}
            options={options}
          />
          <Stack.Screen
            name="PackageDetail"
            component={PackageDetail}
            options={options}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default MainNavigator;

const options = () => ({
  headerShown: false,
});

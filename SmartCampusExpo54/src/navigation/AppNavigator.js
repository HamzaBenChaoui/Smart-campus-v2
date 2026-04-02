import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from '@expo/vector-icons/Ionicons';
import colors from '../constants/colors';

// Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import RoomsScreen from '../screens/RoomsScreen';
import RoomDetailScreen from '../screens/RoomDetailScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import MapScreen from '../screens/MapScreen';
import AnnouncementsScreen from '../screens/AnnouncementsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Will uncomment these as they are created
const DummyScreen = () => <React.Fragment />;

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Accueil:  focused ? 'home'      : 'home-outline',
            Salles:   focused ? 'business'  : 'business-outline',
            Planing:  focused ? 'calendar'  : 'calendar-outline',
            Carte:    focused ? 'map'       : 'map-outline',
            Annonces: focused ? 'megaphone' : 'megaphone-outline',
            Profil:   focused ? 'person'    : 'person-outline',
          };
          return <Icon name={icons[route.name] || 'ellipse-outline'} size={focused ? 24 : 22} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: -2,
        },
        tabBarItemStyle: { gap: 2 },
      })}
    >
      <Tab.Screen name="Accueil"  component={HomeScreen} />
      <Tab.Screen name="Salles"   component={RoomsScreen} />
      <Tab.Screen name="Planing"  component={ScheduleScreen} />
      <Tab.Screen name="Annonces" component={AnnouncementsScreen} />
      <Tab.Screen name="Carte"    component={MapScreen} />
      <Tab.Screen name="Profil"   component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const AuthNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen name="RoomDetail" component={RoomDetailScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

import {SafeAreaView, StatusBar} from 'react-native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { useContext} from 'react';
import { OrientationProvider, OrientationContext } from './context/OrientationContext';

// Stacks
import AccountScreen from './Account/Account'
import QuizScreen from './Quiz/QuizStack'
import LeaderboardsScreen from './Leaderboards/Leaderboards';
import AnalyticsScreen from './Analytics/Analytics';

//icons
import Ionicons from 'react-native-vector-icons/Ionicons';

// responsive library
import { horizontalScale, moderateScale, verticalScale } from './lib/metrics';

//fonts
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';


const Tab = createBottomTabNavigator();


export default function MainScreenTabs ({session, navigation}) {

  const { isLandscape } = useContext(OrientationContext);

  useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black
  });

  const barStyle = {
  backgroundColor: 'white',
  height: isLandscape ? verticalScale(70): verticalScale(80),
  justifyContent: 'center',
}

  return(
    <SafeAreaView style={{flex: 1}}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content"/>
      <OrientationProvider>
      <Tab.Navigator 
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === 'Account') {
              iconName = 'person-circle-outline';
            } else if (route.name === 'Quiz') {
              iconName = 'bulb-outline';
            } else if (route.name === 'Leaderboards') {
              iconName = 'trophy-outline';
            } else if (route.name === 'Stats') {
              iconName = 'bar-chart-outline';
            }
            return <Ionicons name={iconName} size={isLandscape? moderateScale(20): moderateScale(35)} color={color} />;
          },
          tabBarActiveTintColor: '#00B2FF',
          tabBarInactiveTintColor: '#505359',
          headerShown: false,
          tabBarStyle: barStyle,
          tabBarLabelStyle: {
            fontFamily: 'Inter_600SemiBold',
            fontSize: isLandscape? moderateScale(15) : moderateScale(10),
            color: '#505359'
          },
          tabBarItemStyle: {
            height: isLandscape ? verticalScale(70) : verticalScale(40),
            justifyContent: 'center', 
            alignItems: 'center',
          },
          tabBarIconStyle: {
            height: isLandscape ? verticalScale(60) : verticalScale(40),
            width: horizontalScale(50),
          },
        })}
      >
        <Tab.Screen 
          name="Quiz" 
          component={QuizScreen}
          options={({ route }) => {
            const routeName = getFocusedRouteNameFromRoute(route) ?? 'QuizMain';
            return {
              // Hide the tab bar when on QuizScreen
              tabBarStyle: {
                ...barStyle,
                display: routeName === 'QuizScreen' ? 'none' : 'flex',
              },
            };
          }}
        />
        <Tab.Screen 
          name="Stats" 
          component={AnalyticsScreen}
        />

        <Tab.Screen 
          name="Leaderboards" 
          component={LeaderboardsScreen}     
        />
        <Tab.Screen 
          name="Account" 
          component={AccountScreen}
        />
      </Tab.Navigator>
      </OrientationProvider>
    </SafeAreaView>
  );
}
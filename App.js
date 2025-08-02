import React, { useState, useEffect } from 'react';
import {StatusBar} from 'react-native'
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Database
import { supabase } from './lib/supabase';

// Context
import { SessionContext } from './context/SessionContext';
import { ProfileContext } from './context/ProfileContext';
import { OrientationProvider } from './context/OrientationContext';

// Screens
import LoginScreen from './screens/Login';
import SetupScreen from './screens/SetupScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import SignupScreen from './screens/SignupScreen';
import MainScreenTabs from './MainScreenTabs';

const Stack = createStackNavigator();

export default function App() {
  const [session, setSession] = useState(null);
  const [isProfileComplete, setIsProfileComplete] = useState(null);

  useEffect(() => {
    const checkUserProfile = async (session) => {
      if (session?.user) {
        const { data } = await supabase
          .from('db_users')
          .select('name, age')
          .eq('user_id', session.user.id)
          .single();

        if (data?.name == null || data?.age == null) {
          setIsProfileComplete(false);
        } else {
          setIsProfileComplete(true);
        }
      } else {
        setIsProfileComplete(null);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      checkUserProfile(session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        checkUserProfile(session);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (session && isProfileComplete === null) return null;

  return (
    <SessionContext.Provider value={session}>
      <ProfileContext.Provider value={{ isProfileComplete, setIsProfileComplete }}>
        <OrientationProvider>
        <StatusBar backgroundColor= 'transparent' barStyle='dark-content'/> 
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {session && session.user ? (
              isProfileComplete === false ? (
                <Stack.Screen name="SetupScreen" component={SetupScreen} />
              ) : (
                <Stack.Screen name="Main" component={MainScreenTabs} />
              )
            ) : (
              <>
                <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />
                <Stack.Screen name="SignupScreen" component={SignupScreen} />
                <Stack.Screen name="LoginScreen" component={LoginScreen} />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
        </OrientationProvider>
      </ProfileContext.Provider>
    </SessionContext.Provider>
  );
}

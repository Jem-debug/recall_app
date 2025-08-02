import React, { useState, useEffect, useContext} from 'react'
import { Alert, StyleSheet, View, AppState, SafeAreaView,Text, TouchableOpacity, TextInput, Image, ScrollView} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient';
import { OrientationContext } from '../context/OrientationContext';

//fonts
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';

//icons
import Ionicons from 'react-native-vector-icons/Ionicons';

//database
import { supabase } from '../lib/supabase'

// responsive library
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';


// Tells Supabase Auth to continuously refresh the session automatically if
// the app is in the foreground. When this is added, you will continue to receive
// `onAuthStateChange` events with the `TOKEN_REFRESHED` or `SIGNED_OUT` event
// if the user's session is terminated. This should only be registered once.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh()
  } else {
    supabase.auth.stopAutoRefresh()
  }
})

export default function Login({navigation}) {

  const { isLandscape } = useContext(OrientationContext);

  useFonts({
        Inter_400Regular,
        Inter_600SemiBold,
        Inter_700Bold,
        Inter_900Black
  });
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
   const [checked, setChecked] = useState(false);

  async function signInWithEmail() {
    if (!email || !password) {
          Alert.alert('Error', 'Please enter both email and password.');
          return;
        }
    setLoading(true)
    
    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    })

    if (error) {
      Alert.alert(error.message)
    }else {
      Alert.alert('Login Successful', 'Welcome!');
    }
    setLoading(false)
  }

  return (
    <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={isLandscape ? landscapeStyles.container : portraitStyles.container}>
    <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
    <SafeAreaView style={{flex: 1}}>
      <View style={isLandscape ? landscapeStyles.first : portraitStyles.first}>
        <TouchableOpacity onPress={()=> navigation.navigate('WelcomeScreen')}>
         <Ionicons name={'chevron-back-outline'} style={isLandscape? landscapeStyles.backIcon : portraitStyles.backIcon} size={moderateScale(30)} color="#333366"/>
        </TouchableOpacity>
      <Text style={isLandscape? landscapeStyles.logintxt : portraitStyles.logintxt}>Sign In</Text>
      </View>

      <Image style={isLandscape? landscapeStyles.wcsticker : portraitStyles.wcsticker} source={require('../assets/stickers/self-learning.png')}/>

      <View style={{marginTop: verticalScale(30)}}>
        <View style={isLandscape ? landscapeStyles.inputCointainer : portraitStyles.inputCointainer}>
        <Ionicons name={'mail-outline'} size={moderateScale(30)} color={'#333366'} style={isLandscape? landscapeStyles.inputIcon : portraitStyles.inputIcon}/>
        <TextInput style={isLandscape? landscapeStyles.txtinput : portraitStyles.txtinput} placeholder={'Email'} placeholderTextColor="#333366" value={email} onChangeText={setEmail} />
        </View>
        
        <View style={isLandscape ? landscapeStyles.inputCointainer : portraitStyles.inputCointainer}>
        <Ionicons name={'lock-closed-outline'} size={moderateScale(30)} color={'#333366'} style={isLandscape? landscapeStyles.inputIcon : portraitStyles.inputIcon}/>
        <TextInput style={isLandscape? landscapeStyles.txtinput : portraitStyles.txtinput} placeholder={'Password'} placeholderTextColor="#333366" secureTextEntry={true} value={password} onChangeText={setPassword}/>
        </View>
      </View>


      <TouchableOpacity style={isLandscape ? landscapeStyles.button : portraitStyles.button} onPress={signInWithEmail}>
       <Text style={isLandscape? landscapeStyles.textbtn : portraitStyles.textbtn}>{loading ? 'Logging in...' : 'Login'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={isLandscape? landscapeStyles.signupLink : portraitStyles.signupLink} onPress={() => navigation.navigate('SignupScreen')}>
        <Text style={isLandscape? landscapeStyles.signupText : portraitStyles.signupText}> Don't have an account? <Text style={isLandscape? landscapeStyles.signupHighlight : portraitStyles.signupHighlight}>Sign up </Text>
          </Text>
      </TouchableOpacity>

    </SafeAreaView>
    </ScrollView>
    </LinearGradient>
  )
}

const portraitStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00B2FF',
    paddingTop: verticalScale(30),
  },

  first: {
    marginTop: verticalScale(30),
    flexDirection: 'row',
    alignItems: 'center'
  },

  wcsticker: {
    width: horizontalScale(150),
    height: verticalScale(180),
    alignSelf: 'center',
    marginTop: verticalScale(55),
  },

  backIcon: {
    marginLeft: horizontalScale(30),
  },

  inputCointainer: {
    position: 'relative',
    width: '90%',
    alignSelf: 'center',
    marginVertical: verticalScale(10),
    elevation: 4,
  },

  logintxt: {
     fontFamily: 'Inter_700Bold',
     fontSize: moderateScale(30),
     color: '#333366',
     width: horizontalScale(265),
     textAlign: 'center'
  },

  txtinput: {
    height: verticalScale(60),
    fontFamily: 'Inter_400Regular',
    backgroundColor: 'white',
    borderRadius: moderateScale(8),
    paddingLeft: horizontalScale(60), 
    fontSize: moderateScale(20),
    color: '#333366',
    zIndex: -1,
  },

  inputIcon: {
    position: 'absolute',
    left: horizontalScale(15),
    top: verticalScale(15),
    zIndex: 1,
  },

  button: {
    width: '90%',
    height: verticalScale(60),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
    marginTop: verticalScale(30),
    elevation: 3,
    backgroundColor: '#6C63FF',
  },


  textbtn: {
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: 'white',
  },

  signupLink: {
    marginTop: verticalScale(20),
    alignItems: 'center',
  },

  signupText: {
    fontFamily: 'Inter_400Regular',
    fontSize: moderateScale(20),
    color: '#333366',
  },

  signupHighlight: {
    color: '#6C63FF',
    fontFamily: 'Inter_600SemiBold',
  },
})


const landscapeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00B2FF',
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(80)
  },

  first: {
    marginTop: verticalScale(30),
    flexDirection: 'row',
    alignItems: 'center'
  },

  wcsticker: {
    width: horizontalScale(150),
    height: verticalScale(180),
    alignSelf: 'center',
    marginTop: verticalScale(55),
  },

  backIcon: {
    marginLeft: horizontalScale(60),
    width: horizontalScale(210),
  },

  inputCointainer: {
    position: 'relative',
    width: '90%',
    alignSelf: 'center',
    marginVertical: verticalScale(10),
    elevation: 4,
  },

  logintxt: {
     fontFamily: 'Inter_700Bold',
     fontSize: moderateScale(30),
     color: '#333366',
     width: horizontalScale(280),
     textAlign: 'center'
  },

  txtinput: {
    height: verticalScale(80),
    fontFamily: 'Inter_400Regular',
    backgroundColor: 'white',
    borderRadius: moderateScale(8),
    paddingLeft: horizontalScale(60), 
    fontSize: moderateScale(20),
    color: '#333366',
    zIndex: -1,
  },

  inputIcon: {
    position: 'absolute',
    left: horizontalScale(15),
    top: verticalScale(20),
    zIndex: 1,
  },

  button: {
    width: '90%',
    height: verticalScale(80),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
    marginTop: verticalScale(30),
    elevation: 3,
    backgroundColor: '#6C63FF',
  },


  textbtn: {
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: 'white',
  },

  signupLink: {
    marginTop: verticalScale(20),
    alignItems: 'center',
  },

  signupText: {
    fontFamily: 'Inter_400Regular',
    fontSize: moderateScale(20),
    color: '#333366',
  },

  signupHighlight: {
    color: '#6C63FF',
    fontFamily: 'Inter_600SemiBold',
  },
})
import {useState, useContext} from 'react'
import { Alert, StyleSheet, View, AppState, SafeAreaView,Text, TouchableOpacity, TextInput, Image, ScrollView} from 'react-native'
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';
import { supabase } from '../lib/supabase'
import { LinearGradient } from 'expo-linear-gradient';
import { OrientationContext } from '../context/OrientationContext';

import Ionicons from 'react-native-vector-icons/Ionicons';

// responsive library
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';

AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh()
  } else {
    supabase.auth.stopAutoRefresh()
  }
})

export default function SignupScreen({navigation}) {

  const { isLandscape } = useContext(OrientationContext);

  useFonts({
        Inter_400Regular,
        Inter_600SemiBold,
        Inter_700Bold,
        Inter_900Black
  });
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [loading, setLoading] = useState(false)
   const [checked, setChecked] = useState(false);

  
  async function signUpWithEmail() {
    if (!email || !password) {
      Alert.alert('Error', 'Fill up all fields');
      return;
  }

  if (confirmPass !== password) {
      Alert.alert('Error', 'Password Mismatch');
      return;
  }

  setLoading(true)

  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: confirmPass,
  })

  if (error) {
    Alert.alert(error.message)
    setLoading(false)
    return
  }

  const user = data?.user
  if (user) {

    const { error: insertError } = await supabase
      .from('db_users')
      .insert([
        { user_id: user.id, email: user.email, created_at: new Date().toLocaleDateString('en-US') }
      ])

    if (insertError) {
      Alert.alert('Error inserting to db_users:', insertError.message)
    }
  }

  if (!data.session) {
    Alert.alert('Please check your inbox for email verification! Directing you to login page')
    navigation.navigate('LoginScreen')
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
      <Text style={isLandscape? landscapeStyles.logintxt : portraitStyles.logintxt}>Sign Up</Text>
      </View>

      <Image style={isLandscape? landscapeStyles.wcsticker : portraitStyles.wcsticker} source={require('../assets/stickers/approved.png')}/>

      <View style={{marginTop: 50}}>
        <View style={isLandscape ? landscapeStyles.inputCointainer : portraitStyles.inputCointainer}>
        <Ionicons name={'mail-outline'} size={moderateScale(30)} color={'#333366'} style={isLandscape? landscapeStyles.inputIcon : portraitStyles.inputIcon}/>
        <TextInput style={isLandscape? landscapeStyles.txtinput : portraitStyles.txtinput} placeholder={'Email'} placeholderTextColor='#333366' value={email} onChangeText={setEmail} />
        </View>
        
        <View style={isLandscape ? landscapeStyles.inputCointainer : portraitStyles.inputCointainer}>
        <Ionicons name={'lock-closed-outline'} size={moderateScale(30)} color={'#333366'} style={isLandscape? landscapeStyles.inputIcon : portraitStyles.inputIcon}/>
        <TextInput style={isLandscape? landscapeStyles.txtinput : portraitStyles.txtinput} placeholder={'Password'} placeholderTextColor='#333366' value={password} onChangeText={setPassword}/>
        </View>

        <View style={isLandscape ? landscapeStyles.inputCointainer : portraitStyles.inputCointainer}>
        <Ionicons name={'lock-closed-outline'} size={moderateScale(30)} color={'#333366'} style={isLandscape? landscapeStyles.inputIcon : portraitStyles.inputIcon}/>

        <TextInput style={isLandscape? landscapeStyles.txtinput : portraitStyles.txtinput} placeholder={'Confirm Password'} placeholderTextColor='#333366' value={confirmPass} onChangeText={setConfirmPass}/>
        </View>

      </View>

      <TouchableOpacity style={isLandscape? landscapeStyles.button : portraitStyles.button} onPress={signUpWithEmail}>
       <Text style={isLandscape? landscapeStyles.textbtn : portraitStyles.textbtn}>{loading ? 'Creating Account...' : 'Create Account'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={isLandscape? landscapeStyles.signupLink : portraitStyles.signupLink} onPress={() => navigation.navigate('LoginScreen')}>
          <Text style={isLandscape? landscapeStyles.signupText : portraitStyles.signupText}> Already have an account? <Text style={isLandscape? landscapeStyles.signupHighlight : portraitStyles.signupHighlight}>Login</Text>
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
    paddingTop: verticalScale(20),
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
    marginVertical: 10,
    elevation: 3,
  },

  logintxt: {
     fontFamily: 'Inter_700Bold',
     fontSize: moderateScale(30),
     color: '#333366',
     width: horizontalScale(280),
     textAlign: 'center'
  },

  txtinput: {
    height: verticalScale(60),
    fontFamily: 'Inter_400Regular',
    borderRadius: moderateScale(8),
    backgroundColor: 'white',
    paddingLeft: horizontalScale(60),
    fontSize: moderateScale(20),
    color: '#333366',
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
    marginLeft: horizontalScale(30),
  },

  inputCointainer: {
    position: 'relative',
    width: '90%',
    alignSelf: 'center',
    marginVertical: 10,
    elevation: 3,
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
    borderRadius: moderateScale(8),
    backgroundColor: 'white',
    paddingLeft: horizontalScale(60),
    fontSize: moderateScale(20),
    color: '#333366',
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
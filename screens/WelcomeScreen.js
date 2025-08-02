import {View, Text, Image, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView} from 'react-native'
import {useContext} from 'react'
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black} from '@expo-google-fonts/inter';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { LinearGradient } from 'expo-linear-gradient';
import { OrientationContext } from '../context/OrientationContext';

// responsive library
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';

const WelcomeScreen = ({navigation}) => {

   const { isLandscape } = useContext(OrientationContext);

   useFonts({
        Nunito_900Black,
        Inter_400Regular,
        Inter_600SemiBold,
        Inter_700Bold,
        Inter_900Black
  });
    return(
      <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={isLandscape ? landscapeStyles.container : portraitStyles.container}>
      <SafeAreaView style={{flex: 1}}>
        <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>

        <Text style={isLandscape ? landscapeStyles.mediSanctXtxt : portraitStyles.mediSanctXtxt}>Recall</Text>

        <Image style={ isLandscape ? landscapeStyles.wcsticker : portraitStyles.wcsticker} source={require('../assets/stickers/self-learning.png')}/>

        <Text style={isLandscape ? landscapeStyles.wctxt : portraitStyles.wctxt}>Welcome</Text>
        <Text style={isLandscape ? landscapeStyles.p: portraitStyles.p}>Your daily dose of fun and facts!</Text>

        <TouchableOpacity style={isLandscape ? landscapeStyles.button : portraitStyles.button} onPress={()=> navigation.navigate('LoginScreen')}>
          <Text style={isLandscape ? landscapeStyles.textbtn : portraitStyles.textbtn}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity style={isLandscape ? landscapeStyles.button2 : portraitStyles.button2} onPress={()=> navigation.navigate('SignupScreen')}>
          <Text style={isLandscape ? landscapeStyles.textbtn2 : portraitStyles.textbtn2}>Signup</Text>
        </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
      </LinearGradient>
    )
}

const portraitStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  wcsticker: {
    width: horizontalScale(150),
    height: verticalScale(180),
    alignSelf: 'center',
    marginTop: verticalScale(55),
  },

  mediSanctXtxt: {
    fontSize: moderateScale(45),
    fontFamily: 'Nunito_900Black',
    alignSelf: 'center',
    marginTop: verticalScale(80),
    color: "#333366",
    width: '90%',
    textAlign: 'center'
  },

  wctxt: {
    marginLeft: horizontalScale(20),
    marginTop: verticalScale(40),
    fontSize: moderateScale(30),
    width: horizontalScale(150),
    fontFamily: 'Inter_700Bold',
    color: "#333366",
  },

  p: {
    marginTop: horizontalScale(8),
    width: '90%',
    height: verticalScale(70),
    textAlign: 'justify',
    marginLeft: horizontalScale(20),
    fontFamily: 'Inter_400Regular',
    color: "#333366",
    fontSize: moderateScale(24)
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
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: 'white',
  },

  button2: {
    width: '90%',
    height: verticalScale(60),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
    marginTop: verticalScale(20),
    borderWidth: 2,
    borderColor: '#6C63FF'
  },

  textbtn2: {
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: '#333366',
  },
})

const landscapeStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: verticalScale(80)
  },
  wcsticker: {
    width: horizontalScale(150),
    height: verticalScale(180),
    alignSelf: 'center',
    marginTop: verticalScale(55),
  },

  mediSanctXtxt: {
    fontSize: moderateScale(45),
    fontFamily: 'Nunito_900Black',
    alignSelf: 'center',
    marginTop: verticalScale(80),
    color: "#333366",
    width: '90%',
    textAlign: 'center'
  },

  wctxt: {
    marginLeft: horizontalScale(20),
    marginTop: verticalScale(40),
    fontSize: moderateScale(30),
    width: horizontalScale(150),
    fontFamily: 'Inter_700Bold',
    color: "#333366",
  },

  p: {
    marginTop: horizontalScale(8),
    width: '90%',
    height: verticalScale(100),
    textAlign: 'justify',
    marginLeft: horizontalScale(20),
    fontFamily: 'Inter_400Regular',
    color: "#333366",
    fontSize: moderateScale(24)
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
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: 'white',
  },

  button2: {
    width: '90%',
    height: verticalScale(80),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
    marginTop: verticalScale(20),
    borderWidth: 2,
    borderColor: '#6C63FF'
  },

  textbtn2: {
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: '#333366',
  },
})

export default WelcomeScreen;
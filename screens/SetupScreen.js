import { useState, useEffect, useContext } from 'react';
import { StyleSheet, View, Alert, Text, TextInput, TouchableOpacity, Image, ScrollView} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { LinearGradient } from 'expo-linear-gradient';

// Fonts
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';

// Icons
import Ionicons from 'react-native-vector-icons/Ionicons';

// Context
import { useSession } from '../context/SessionContext';
import { ProfileContext } from '../context/ProfileContext';
import { OrientationContext } from '../context/OrientationContext';

// Database
import { supabase } from '../lib/supabase';

// responsive library
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';

export default function SetupScreen({navigation}) {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black
  });


  const session = useSession();
  const { isLandscape } = useContext(OrientationContext);
  const { setIsProfileComplete } = useContext(ProfileContext);
  const [isFocus, setIsFocus] = useState(false);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');

  useEffect(() => {
    if (session?.user) {
      getProfile();
    }
  }, [session]);

  const getProfile = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('db_users')
        .select('*')
        .eq('user_id', session.user.id)
        .single();

      if (error) throw error;
      if (data) {
        setName(data.name);
        setAge(data.age);
        setGender(data.gender);
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
     if (!name || !age || !gender) {
      Alert.alert('Error', 'Please fill out all fields.');
      return;
     }

     if(age < 2) {
      Alert.alert('Error',`I don't believe you are ${age} years old`)
      return;
     }
1
    try {
    //  Check if the username is already taken by another user
    const { data: existingUsers, error: fetchError } = await supabase
      .from('db_users')
      .select('user_id')
      .eq('name', name)
      .neq('user_id', session.user.id);

    if (fetchError) throw fetchError;

    if (existingUsers.length > 0) {
      Alert.alert('Error','Username is already taken, try another username');
      setLoading(false);
      return;
    }

    // Proceed with updating profile
    const { error } = await supabase
      .from('db_users')
      .update({ name, age, gender })
      .eq('user_id', session.user.id);

    if (error) throw error;

    setIsProfileComplete(true);
    
  } catch (error) {
    Alert.alert('Error', error.message);
  } finally {
    setLoading(false);
  }
    
  };


  return (
    <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={isLandscape? landscapeStyles.container : styles.container}>
    <ScrollView style={{flex: 1, }} showsVerticalScrollIndicator={false}>
      <Text style={isLandscape? landscapeStyles.setupyptxt : styles.setupyptxt}>Setup Profile</Text>
      <Image style={isLandscape? landscapeStyles.sticker : styles.sticker} source={require('../assets/stickers/history.png')} />

      <View style={[styles.inputContainer, { marginTop: verticalScale(35)}]}>
        <View style={isLandscape? landscapeStyles.iconWithLabelContainer : styles.iconWithLabelContainer}>
        <Ionicons name='people' size={moderateScale(30)} color='#6C63FF' />
        <Text style={isLandscape ? landscapeStyles.enterntxt: styles.enterntxt}>Username </Text>
        </View>
        <TextInput style={isLandscape ? landscapeStyles.txtinput : styles.txtinput} onChangeText={setName} value={name} />
      </View>

      <View style={[isLandscape? landscapeStyles.inputContainer : styles.inputContainer, { marginTop: verticalScale(20) }]}>
        <View style={isLandscape ? landscapeStyles.iconWithLabelContainer : styles.iconWithLabelContainer}>
        <Ionicons name='accessibility' size={moderateScale(30)} color='#6C63FF' />
        <Text style={isLandscape ? landscapeStyles.enterntxt : styles.enterntxt}>Age</Text>
        </View>
        <TextInput style={isLandscape ? landscapeStyles.txtinput : styles.txtinput} keyboardType="numeric" onChangeText={setAge} value={age} maxLength={2}/>
      </View>

      <View style={[isLandscape ? landscapeStyles.inputContainer: styles.inputContainer, {marginTop: verticalScale(20) }]}>
      <View style={isLandscape ? landscapeStyles.iconWithLabelContainer: styles.iconWithLabelContainer}>
        <Ionicons name='transgender' size={moderateScale(30)} color='#6C63FF' />
        <Text style={isLandscape? landscapeStyles.enterntxt : styles.enterntxt}>Gender</Text>
      </View>
          <Dropdown
                style={[styles.dropdown, isFocus && { borderColor: '#6C63FF' }]}
                data={['Male', 'Female'].map(item => ({ label: item, value: item }))}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder={!isFocus ? 'Select gender' : '...'}
                placeholderStyle={styles.placeholderStyle}
                value={gender}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                onChange={item => {
                  setGender(item.value); 
                  setIsFocus(false);    
                }}
                selectedTextStyle={styles.selectedTextStyle}
                renderRightIcon={() => (
                  <Ionicons
                    name={isFocus ? 'chevron-up' : 'chevron-down'}
                    size={moderateScale(20)}
                    color="#6C63FF"
                  />
                )}
              />
      </View>

      <TouchableOpacity style={isLandscape? landscapeStyles.button : styles.button} onPress={handleUpdateProfile}>
        <Text style={styles.textbtn}>Save Details</Text>
      </TouchableOpacity>
    </ScrollView>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: verticalScale(55),
  },
  setupyptxt: {
    marginLeft: horizontalScale(20),
    fontFamily: 'Inter_700Bold',
    color: '#333366',
    fontSize: moderateScale(30),
    width: 300,
  },
  
  sticker: {
    width: horizontalScale(150),
    height: verticalScale(180),
    alignSelf: 'center',
    marginTop: verticalScale(55),
  },

  enterntxt: {
    marginLeft: horizontalScale(7),
    fontFamily: 'Inter_600SemiBold',
    color: '#333366',
    fontSize: moderateScale(17),
  },

  iconWithLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: horizontalScale(20),
  },

  txtinput: {
    height: verticalScale(55),
    fontFamily: 'Inter_400Regular',
    backgroundColor: 'white',
    borderRadius: moderateScale(12),
    paddingLeft: horizontalScale(13), 
    fontSize: moderateScale(20),
    color: '#333366',
    width: '90%',
    alignSelf: 'center',
    elevation: 3,
    borderWidth: 0,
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

  inputContainer: {
    gap: verticalScale(10),
  },

  textbtn: {
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: 'white',
  },

  dropdown: {
    height: verticalScale(55),
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(15),
    elevation: 3,
    borderWidth: 0,
    width: '90%',
    alignSelf: 'center'
  },
  placeholderStyle: {
    color: '#777',
    fontFamily: 'Inter_400Regular',
    fontSize: moderateScale(16),
  },
  selectedTextStyle: {
    color: '#333366',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
  },
  
});


const landscapeStyles= StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00B2FF',
    paddingTop: verticalScale(45)
  },
  setupyptxt: {
    marginLeft: horizontalScale(40),
    fontFamily: 'Inter_700Bold',
    color: '#333366',
    fontSize: moderateScale(30),
    width: 300,
  },
  
  sticker: {
    width: horizontalScale(150),
    height: verticalScale(180),
    alignSelf: 'center',
    marginTop: verticalScale(55),
  },

  enterntxt: {
    marginLeft: horizontalScale(7),
    fontFamily: 'Inter_600SemiBold',
    color: '#333366',
    fontSize: moderateScale(17),
  },

  iconWithLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: horizontalScale(40),
  },

  txtinput: {
    height: verticalScale(55),
    fontFamily: 'Inter_400Regular',
    backgroundColor: 'white',
    borderRadius: moderateScale(12),
    paddingLeft: horizontalScale(13), 
    fontSize: moderateScale(20),
    color: '#333366',
    width: '90%',
    alignSelf: 'center',
    elevation: 3,
    borderWidth: 0,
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
    marginBottom: verticalScale(30),
  },

  inputContainer: {
    gap: verticalScale(10),
  },

  textbtn: {
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(25),
    width: '90%',
    textAlign: 'center',
    color: 'white',
  },

  dropdown: {
    height: verticalScale(55),
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(15),
    elevation: 3,
    borderWidth: 0,
    width: '90%',
    alignSelf: 'center'
  },
  placeholderStyle: {
    color: '#777',
    fontFamily: 'Inter_400Regular',
    fontSize: moderateScale(16),
  },
  selectedTextStyle: {
    color: '#333366',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
  },
  
});
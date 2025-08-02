import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../lib/supabase';
import { useSession } from '../context/SessionContext';
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';

export default function Account() {
  const session = useSession();
  
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [createdAt, setCreatedAt] = useState('');
  const [gradelvl, setGradelvl] = useState('');

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black
  });

  useEffect(() => {
    if (session) getProfile();
  }, [session]);

  async function getProfile() {
    try {
      setLoading(true);
      if (!session?.user) throw new Error('No user on the session!');

      const { data, error } = await supabase
        .from('db_users')
        .select('*')
        .eq('user_id', session.user.id)
        .single();

      if (error) {
        console.log('Supabase Error:', error);
        Alert.alert('Error', 'Failed to fetch profile data.');
        return;
      }

      if (data) {
        setName(data.name);
        setCreatedAt(data.created_at);
        setGender(data.gender);
        setGradelvl(data.academic_level);
      }
    } catch (error) {
      Alert.alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
          <View style={styles.head}>
            <Ionicons name={'person-circle'} size={moderateScale(38)} color={'#333366'} />
            <Text style={styles.title}>My Profile</Text>
          </View>

          <View style={styles.infoContainer}>
            <View style={styles.card}>
              <Text style={styles.label}>Name</Text>
              <Text style={styles.value}>{name || 'Not Set'}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>Gender</Text>
              <Text style={styles.value}>{gender || 'Not Set'}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>Date Created</Text>
              <Text style={styles.value}>{createdAt || 'Not Set'}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>Grade Level</Text>
              <Text style={styles.value}>{gradelvl || 'Not Set'}</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={() => supabase.auth.signOut()}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Sign Out'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: verticalScale(25),
  },
  scrollContainer: {
    padding: horizontalScale(20),
    paddingBottom: verticalScale(30),
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(5),
    marginBottom: verticalScale(30),
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(28),
    color: '#333366',
    marginLeft: horizontalScale(15),
    textShadowColor: '#a0a0a0',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  infoContainer: {
    marginBottom: verticalScale(30),
  },
  card: {
    backgroundColor: 'white',
    borderRadius: moderateScale( 15),
    paddingVertical: verticalScale(20),
    paddingHorizontal: horizontalScale(25),
    marginBottom: verticalScale(20),
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(18),
    color: '#555',
    marginBottom: verticalScale(6),
  },
  value: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(20),
    color: '#333366',
  },
  button: {
    backgroundColor: '#d32f2f',
    borderRadius: moderateScale(15),
    height: verticalScale(55),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#d32f2f',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 7,
  },
  buttonDisabled: {
    backgroundColor: '#a94f4f',
  },
  buttonText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(22),
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
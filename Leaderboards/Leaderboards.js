import { useCallback, useState, useContext} from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, StyleSheet, FlatList, SafeAreaView } from 'react-native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../lib/supabase';
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';
import { OrientationContext } from '../context/OrientationContext';

export default function Leaderboards({ navigation }) {

  const { isLandscape } = useContext(OrientationContext);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black
  });

  const [users, setUsers] = useState([]);

  const fetchUsersWithName = async () => {
    const { data, error } = await supabase
      .from('db_users')
      .select('*')
      .not('name', 'is', null)
      .order('points', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error.message);
      return;
    }

    const filteredRankedData = data
      .filter(user => user.name.trim() !== '')
      .map((user, index) => ({
        ...user,
        rank: index + 1,
      }));

    setUsers(filteredRankedData);
  };

  useFocusEffect(
    useCallback(() => {
      fetchUsersWithName();
    }, [])
  );

  const getRankColorStyle = (rank) => {
    switch (rank) {
      case 1:
        return { backgroundColor: 'gold' };
      case 2:
        return { backgroundColor: 'silver' };
      case 3:
        return { backgroundColor: '#cd7f32' };
      default:
        return { backgroundColor: '#333366' }; 
    }
  };

  if (!fontsLoaded) return null;

  return (
    <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={isLandscape? landscapeStyles.container : styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={isLandscape? landscapeStyles.header : styles.header}>
          <Ionicons name="trophy" size={moderateScale(30)} color="#333366" />
          <Text style={isLandscape? landscapeStyles.title : styles.title}>Leaderboards</Text>
        </View>

        <View style={isLandscape? landscapeStyles.body : styles.body}>
          <FlatList
            data={users}
            renderItem={({ item }) => (
              <View style={isLandscape? landscapeStyles.card : styles.card}>
                <View style={[isLandscape? landscapeStyles.rankColumn : styles.rankColumn, getRankColorStyle(item.rank)]}>
                  <Text style={isLandscape? landscapeStyles.rankText : styles.rankText}>{item.rank}</Text>
                </View>
                <View style={isLandscape? landscapeStyles.nameColumn : styles.nameColumn}>
                  <Text style={isLandscape ? landscapeStyles.nameText : styles.nameText}>{item.name}</Text>
                </View>
                <View style={isLandscape ? landscapeStyles.pointsColumn : styles.pointsColumn}>
                  <Text style={isLandscape ? landscapeStyles.pointsText : styles.pointsText}>{item.points}</Text>
                </View>
              </View>
            )}
            contentContainerStyle={isLandscape ? landscapeStyles.listContent : styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: verticalScale(35)
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    marginTop: verticalScale(20),
    marginBottom: verticalScale(20),
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(25),
    color: '#333366',
    marginLeft: horizontalScale(15),
  },
  body: {
    paddingHorizontal: horizontalScale(15),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: moderateScale(15),
    paddingVertical: verticalScale(15),
    paddingHorizontal: horizontalScale(10),
    marginBottom: verticalScale(15),
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  rankColumn: {
    height: verticalScale(50),
    borderRadius: moderateScale(10),
    justifyContent : 'center',
    alignItems: 'center',
    width: horizontalScale(50),
  },
  rankText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
  },
  nameColumn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameText: {
    fontSize: moderateScale(20),
    color: '#505359',
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  pointsColumn: {
    width: horizontalScale(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointsText: {
    fontSize: moderateScale(20),
    color: '#505359',
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
});


const landscapeStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    marginTop: verticalScale(20),
    marginBottom: verticalScale(20),
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(25),
    color: '#333366',
    marginLeft: horizontalScale(15),
  },
  body: {
    paddingHorizontal: horizontalScale(15),
    paddingBottom: verticalScale(80),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: moderateScale(15),
    paddingVertical: verticalScale(15),
    paddingHorizontal: horizontalScale(10),
    marginBottom: verticalScale(15),
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  rankColumn: {
    height: verticalScale(50),
    borderRadius: moderateScale(10),
    justifyContent : 'center',
    alignItems: 'center',
    width: horizontalScale(50),
  },
  rankText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
  },
  nameColumn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameText: {
    fontSize: moderateScale(20),
    color: '#505359',
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  pointsColumn: {
    width: horizontalScale(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointsText: {
    fontSize: moderateScale(20),
    color: '#505359',
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
});
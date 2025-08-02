import { useState, useEffect, useContext } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  FlatList, 
  Image,
  SafeAreaView,
  Modal,
  Alert,
} from 'react-native';
import { 
  useFonts, 
  Inter_400Regular, 
  Inter_600SemiBold, 
  Inter_700Bold, 
  Inter_900Black 
} from '@expo-google-fonts/inter';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { Ionicons } from '@expo/vector-icons';
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';
import { LinearGradient } from 'expo-linear-gradient';
import { useSession } from '../context/SessionContext';
import { Dropdown } from 'react-native-element-dropdown';
import { supabase } from '../lib/supabase';
import { OrientationContext } from '../context/OrientationContext';


const catData = [
  { id: 1, name: 'General Knowledge', sticker: require('../assets/cat-stickers/idea.png'), catNo: 9 },
  { id: 2, name: 'Books', sticker: require('../assets/cat-stickers/stack-of-books.png'), catNo: 10 },
  { id: 3, name: 'Film', sticker: require('../assets/cat-stickers/film-slate.png'), catNo: 11 },
  { id: 4, name: 'Music', sticker: require('../assets/cat-stickers/music.png'), catNo: 12 },
  { id: 5, name: 'Video Games', sticker: require('../assets/cat-stickers/console.png'), catNo: 15 },
  { id: 6, name: 'Science & Nature', sticker: require('../assets/cat-stickers/science.png'), catNo: 17 },
  { id: 7, name: 'Computers', sticker: require('../assets/cat-stickers/gaming.png'), catNo: 18 },
  { id: 8, name: 'Geography', sticker: require('../assets/cat-stickers/map.png'), catNo: 22 },
  { id: 9, name: 'History', sticker: require('../assets/cat-stickers/hourglass.png'), catNo: 23 },
  { id: 10, name: 'Animals', sticker: require('../assets/cat-stickers/bear.png'), catNo: 27 },
];

const academicLevels = [
  { label: 'Elementary', value: 'Elementary' },
  { label: 'High School', value: 'High School' },
  { label: 'College', value: 'College' },
  { label: 'Graduate', value: 'Graduate' }
];



export default function QuizSelectCat({ navigation }) {

  const { isLandscape } = useContext(OrientationContext);
  
 const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black,
    Nunito_900Black
  });

  const session = useSession();
  const [academicLevel, setAcademicLevel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [isFocus, setIsFocus] = useState(false);
  const userId = session?.user?.id;

  useEffect(() => {
    if (!session || !userId) {
      setLoading(false);
      return;
    }
    

    const checkAcademicLevel = async () => {
      try {
        const { data, error } = await supabase
          .from('db_users')
          .select('academic_level')
          .eq('user_id', userId)
          .single();

        if (error) {
          console.error('Supabase fetch error:', error.message);
          return;
        }

        setModalVisible(!data.academic_level);
      } finally {
        setLoading(false);
      }
    };

    checkAcademicLevel();
  }, [session, userId]); 

  async function saveAcademicLevel() {
    if (!academicLevel) {
      Alert.alert('Please select an academic level');
      return;
    }
    if (!session || !userId) {
      Alert.alert('Session expired - Please login again');
      return;
    }

    try {
      const { error } = await supabase
        .from('db_users')
        .update({ academic_level: academicLevel })
        .eq('user_id', userId);

      if (error) throw error;
      setModalVisible(false);
    } catch (error) {
      Alert.alert('Error saving academic level');
      console.error('Save error:', error);
    }
  }

  return (
    <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={isLandscape ? landscapeStyles.container : portraitStyles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={isLandscape ? landscapeStyles.header : portraitStyles.header}>
          <Ionicons name="grid" size={moderateScale(30)} color="#333366"/>
          <Text style={isLandscape ? landscapeStyles.title : portraitStyles.title}>Select a Category</Text>
        </View>

        <View style={isLandscape ? landscapeStyles.categoriesContainer : portraitStyles.categoriesContainer}>
          <FlatList
            data={catData}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={isLandscape ? landscapeStyles.categoryCard : portraitStyles.categoryCard}
                onPress={() => navigation.navigate('Options', { 
                  catName: item.name, 
                  catNo: item.catNo,
                  catStick: item.sticker,
                })}
              >
                <Image style={isLandscape? landscapeStyles.categoryIcon : portraitStyles.categoryIcon} source={item.sticker} />
                <Text style={isLandscape? landscapeStyles.categoryName : portraitStyles. categoryName}>{item.name}</Text>
              </TouchableOpacity>
            )}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            numColumns={2}
            contentContainerStyle={isLandscape ? landscapeStyles.listContent : portraitStyles.listContent}
          />
        </View>

        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={isLandscape ? landscapeStyles.modalOverlay : portraitStyles.modalOverlay}>
            <View style={isLandscape ? landscapeStyles.modalContent : portraitStyles.modalContent}>
              <Text style={isLandscape? landscapeStyles.modalTitle : portraitStyles.modalTitle}>Select Academic Level</Text>
              
              <Dropdown
                style={[isFocus ? landscapeStyles.dropdown : portraitStyles.dropdown, isFocus && { borderColor: '#6C63FF' }]}
                data={academicLevels}
                labelField="label"
                valueField="value"
                placeholder="Select level"
                placeholderStyle={isLandscape ? landscapeStyles.placeholderStyle : portraitStyles.placeholderStyle}
                selectedTextStyle={isLandscape ? landscapeStyles.selectedTextStyle : portraitStyles.selectedTextStyle}
                value={academicLevel}
                onChange={(item) => setAcademicLevel(item.value)}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                renderRightIcon={() => (
                  <Ionicons
                    name={isFocus ? 'chevron-up' : 'chevron-down'}
                    size={moderateScale(20)}
                    color="#6C63FF"
                  />
                 )}
              />

              <TouchableOpacity 
                style={isLandscape ? landscapeStyles.saveButton : portraitStyles.saveButton} 
                onPress={saveAcademicLevel}
              >
                <Text style={isLandscape? landscapeStyles.saveButtonText : portraitStyles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const portraitStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: verticalScale(35),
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
  categoriesContainer: {
    flex: 1,
    paddingHorizontal: horizontalScale(15),
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    margin: horizontalScale(10),
    paddingVertical: verticalScale(25),
    elevation: 4,
    minWidth: horizontalScale(150),
    maxWidth: horizontalScale(170),
  },
  categoryIcon: {
    width: horizontalScale(50),
    height: horizontalScale(50),
    marginBottom: verticalScale(15),
  },
  categoryName: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
    color: '#333366',
    textAlign: 'center',
    paddingHorizontal: horizontalScale(10),
  },

   modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(18),
    color: '#333366',
    marginBottom: verticalScale(20),
    textAlign: 'center',
  },
  dropdown: {
    height: verticalScale(50),
    borderColor: '#6C63FF',
    borderWidth: 2,
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(12),
    marginBottom: verticalScale(20),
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
  saveButton: {
    backgroundColor: '#333366',
    padding: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
  },
});



const landscapeStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: verticalScale(25)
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
  categoriesContainer: {
    flex: 1,
    paddingHorizontal: horizontalScale(15),
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    margin: horizontalScale(10),
    paddingVertical: verticalScale(25),
    elevation: 4,
    width: horizontalScale(150),
  },
  categoryIcon: {
    width: horizontalScale(50),
    height: horizontalScale(50),
    marginBottom: verticalScale(15),
  },
  categoryName: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
    color: '#333366',
    textAlign: 'center',
    paddingHorizontal: horizontalScale(10),
  },

   modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(18),
    color: '#333366',
    marginBottom: verticalScale(20),
    textAlign: 'center',
  },
  dropdown: {
    height: verticalScale(50),
    borderColor: '#6C63FF',
    borderWidth: 2,
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(12),
    marginBottom: verticalScale(20),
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
  saveButton: {
    backgroundColor: '#333366',
    padding: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
  },
});
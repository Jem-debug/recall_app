import { useState, useContext} from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { 
  useFonts, 
  Inter_400Regular, 
  Inter_600SemiBold, 
  Inter_700Bold, 
  Inter_900Black 
} from '@expo-google-fonts/inter';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useRoute } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';
import { Ionicons } from '@expo/vector-icons';
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';
import { LinearGradient } from 'expo-linear-gradient';
import { OrientationContext } from '../context/OrientationContext';

export default function Options({ navigation }) {

  const { isLandscape } = useContext(OrientationContext);

  const route = useRoute();
  const { catName, catNo, catStick } = route.params;

  const categoryname = catName
  const categoryno = catNo
  const categorySticker = catStick


  const [isFocus1, setIsFocus1] = useState(false);
  const [isFocus2, setIsFocus2] = useState(false);
  const [isFocus3, setIsFocus3] = useState(false);

  const [numOfQ, setNumOfQ] = useState();
  const [difficulty, setDifficulty] = useState('');
  const [quizType, setQuizType] = useState('');

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black,
    Nunito_900Black
  });

  if (!fontsLoaded) return null;

  async function fetchQuestions() {
    if (!numOfQ || !difficulty || !quizType) {
      Alert.alert("Incomplete Setup", "Please select all options before proceeding.");
      return;
    }
  
    const params = new URLSearchParams({
      amount: numOfQ,
      category: categoryno,
      difficulty: difficulty.toLowerCase(),
      type: quizType === 'Multiple Choice' ? 'multiple' : 'boolean',
    });
  
    const fullUrl = `https://opentdb.com/api.php?${params.toString()}`;
  
    try {
      const response = await fetch(fullUrl);
      const jsonData = await response.json();
      
      navigation.navigate('QuizScreen', { 
        dataFromScreen: jsonData, 
        catname: categoryname, 
        difficulty: difficulty,
        catSticker: categorySticker,
      });
    } catch (error) {
      console.error("Fetch error:", error);
      Alert.alert("Error", "Failed to fetch quiz questions.");
    }
  }

  return (
    <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={{flex: 1}}>
      <ScrollView style={isLandscape ? landscapeStyles.container : portraitStyles.container} showsVerticalScrollIndicator={false}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <View style={isLandscape ? landscapeStyles.header : portraitStyles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons 
                name="chevron-back" 
                size={moderateScale(30)} 
                color="#333366" 
              />
            </TouchableOpacity>
            <Text style={isLandscape? landscapeStyles.title: portraitStyles.title}>{catName}</Text>
          </View>

          <Text style={isLandscape? landscapeStyles.sectionTitle : portraitStyles.sectionTitle}>Quiz Options</Text>

          <View style={isLandscape ? landscapeStyles.form : portraitStyles.form}>
            <View style={isLandscape ? landscapeStyles.optionContainer : portraitStyles.optionContainer}>
              <Text style={isLandscape? landscapeStyles.optionLabel : portraitStyles.optionLabel}>Number of Questions</Text>
              <Dropdown
                style={[isLandscape? landscapeStyles.dropdown : portraitStyles.dropdown, isFocus1 && { borderColor: '#6C63FF' }]}
                data={['10', '15', '20', '25', '30'].map(item => ({ label: item, value: item }))}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select number"
                placeholderStyle={isLandscape ? landscapeStyles.placeholderStyle : portraitStyles.placeholderStyle}
                value={numOfQ}
                onFocus={() => setIsFocus1(true)}
                onBlur={() => setIsFocus1(false)}
                onChange={item => {
                  setIsFocus1(false);
                  setNumOfQ(item.value);
                }}
                selectedTextStyle={isLandscape ? landscapeStyles.selectedTextStyle : portraitStyles.selectedTextStyle}
                renderRightIcon={() => (
                  <Ionicons 
                    name={isFocus1 ? 'chevron-up' : 'chevron-down'} 
                    size={moderateScale(20)} 
                    color="#6C63FF" 
                  />
                )}
              />
            </View>

            <View style={isLandscape ? landscapeStyles.optionContainer : portraitStyles.optionContainer}>
              <Text style={isLandscape? landscapeStyles.optionLabel : portraitStyles.optionLabel}>Select Difficulty</Text>
              <Dropdown
                style={[isLandscape? landscapeStyles.dropdown : portraitStyles.dropdown, isFocus2 && { borderColor: '#6C63FF' }]}
                data={['Easy', 'Medium', 'Hard'].map(item => ({ label: item, value: item }))}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select difficulty"
                placeholderStyle={isLandscape ? landscapeStyles.placeholderStyle : portraitStyles.placeholderStyle}
                value={difficulty}
                onFocus={() => setIsFocus2(true)}
                onBlur={() => setIsFocus2(false)}
                onChange={item => {
                  setIsFocus2(false);
                  setDifficulty(item.value);
                }}
                selectedTextStyle={isLandscape ? landscapeStyles.selectedTextStyle : portraitStyles.selectedTextStyle}
                renderRightIcon={() => (
                  <Ionicons 
                    name={isFocus2 ? 'chevron-up' : 'chevron-down'} 
                    size={moderateScale(20)} 
                    color="#6C63FF" 
                  />
                )}
              />
            </View>

            <View style={isLandscape ? landscapeStyles.optionContainer : portraitStyles.optionContainer}>
              <Text style={isLandscape? landscapeStyles.optionLabel : portraitStyles.optionLabel}>Type of Quiz</Text>
              <Dropdown
                style={[isLandscape? landscapeStyles.dropdown : portraitStyles.dropdown, isFocus3 && { borderColor: '#6C63FF' }]}
                data={['Multiple Choice', 'True or False'].map(item => ({ label: item, value: item }))}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder="Select type"
                placeholderStyle={isLandscape ? landscapeStyles.placeholderStyle : portraitStyles.placeholderStyle}
                value={quizType}
                onFocus={() => setIsFocus3(true)}
                onBlur={() => setIsFocus3(false)}
                onChange={item => {
                  setIsFocus3(false);
                  setQuizType(item.value);
                }}
                selectedTextStyle={isLandscape ? landscapeStyles.selectedTextStyle : portraitStyles.selectedTextStyle}
                renderRightIcon={() => (
                  <Ionicons 
                    name={isFocus3 ? 'chevron-up' : 'chevron-down'} 
                    size={moderateScale(20)} 
                    color="#6C63FF" 
                  />
                )}
              />
            </View>

            <TouchableOpacity 
              style={isLandscape ? landscapeStyles.button : portraitStyles.button} 
              onPress={fetchQuestions}
            >
              <Text style={isLandscape? landscapeStyles.buttonText : portraitStyles.buttonText}>Start Quiz</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </ScrollView>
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
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(25),
    color: '#333366',
    marginLeft: horizontalScale(15),
    flex: 1,
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(22),
    color: '#333366',
    marginTop: verticalScale(30),
    marginLeft: horizontalScale(20),
  },
  form: {
    paddingHorizontal: horizontalScale(20),
    marginTop: verticalScale(20),
  },
  optionContainer: {
    marginBottom: verticalScale(25),
  },
  optionLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
    color: '#333366',
    marginBottom: verticalScale(8),
    marginLeft: horizontalScale(5),
  },
  dropdown: {
    height: verticalScale(55),
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(15),
    elevation: 4,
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
  button: {
    width: '100%',
    height: verticalScale(60),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(12),
    marginTop: verticalScale(20),
    backgroundColor: '#6C63FF',
    elevation: 5,
    marginBottom: verticalScale(20),
  },
  buttonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(22),
    color: '#FFFFFF',
  },
});

const landscapeStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: verticalScale(25),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    marginTop: verticalScale(20),
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(25),
    color: '#333366',
    marginLeft: horizontalScale(15),
    flex: 1,
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(22),
    color: '#333366',
    marginTop: verticalScale(30),
    marginLeft: horizontalScale(20),
  },
  form: {
    paddingHorizontal: horizontalScale(20),
    marginTop: verticalScale(20),
  },
  optionContainer: {
    marginBottom: verticalScale(25),
  },
  optionLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(16),
    color: '#333366',
    marginBottom: verticalScale(8),
    marginLeft: horizontalScale(5),
  },
  dropdown: {
    height: verticalScale(70) ,
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(15),
    elevation: 4,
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
  button: {
    width: '100%',
    height: verticalScale(70),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(12),
    marginTop: verticalScale(20),
    backgroundColor: '#6C63FF',
    elevation: 5,
    marginBottom: verticalScale(50),
  },
  buttonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(22),
    color: '#FFFFFF',
  },
});
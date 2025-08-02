import { useEffect, useState, useContext} from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, BackHandler, SafeAreaView, ScrollView, Alert} from 'react-native';
import he from 'he';
import { useRoute } from '@react-navigation/native';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black} from '@expo-google-fonts/inter';
import { supabase } from '../lib/supabase';
import { useSession } from '../context/SessionContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { OrientationContext } from '../context/OrientationContext';

// responsive library
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';


export default function Quiz({ navigation }) {

   const { isLandscape } = useContext(OrientationContext);

    const route = useRoute();
    const { catname, difficulty, catSticker} = route.params;

    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_600SemiBold,
        Inter_700Bold,
        Inter_900Black
    });

    const session = useSession();
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showScore, setShowScore] = useState(false);
    const [shuffledChoices, setShuffledChoices] = useState([]);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [correctAnswer, setCorrectAnswer] = useState('');
    const [points, setPoints] = useState(0);
    const [newPoints, setNewPoints] = useState(0);
    const [voices, setVoices] = useState([]);
    const [selectedVoiceId, setSelectedVoiceId] = useState(null);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isSpeaking2, setIsSpeaking2] = useState(false);

    useEffect(() => {
        if (route.params?.dataFromScreen) {
            const loadedQuestions = route.params.dataFromScreen.results || [];
            setQuestions(loadedQuestions);
            if (loadedQuestions.length > 0) {
                const firstQuestion = loadedQuestions[0];
                setCorrectAnswer(firstQuestion.correct_answer);
                shuffleChoices(firstQuestion);
            }
        }
    }, [route.params]);

     useEffect(() => {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          return true;
        }
      );
      return () => backHandler.remove();
    }, []);


    useEffect(() => {
    const loadVoices = async () => {
      const availableVoices = await Speech.getAvailableVoicesAsync();
      setVoices(availableVoices);

      const englishVoice = availableVoices.find(
        (v) => v.language === 'en-US' || v.language === 'en-GB'
      );

      if (englishVoice) {
        setSelectedVoiceId(englishVoice.identifier);
      } else {
        setSelectedVoiceId(null);
      }
    };

    loadVoices();
  }, []);

    const shuffleChoices = (question) => {
        const choices = [...question.incorrect_answers, question.correct_answer];
        for (let i = choices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [choices[i], choices[j]] = [choices[j], choices[i]];
        }
        setShuffledChoices(choices);
    };

    const handleAnswer = (selectedChoice) => {
  setSelectedAnswer(selectedChoice);
  const currentQuestion = questions[currentQuestionIndex];

  const isCorrect = selectedChoice === correctAnswer;

  if (isCorrect) {
    setScore((prev) => prev + 1);

    if (difficulty === 'Easy') {
      setPoints((prev) => prev + 20);
    } else if (difficulty === 'Medium') {
      setPoints((prev) => prev + 30);
    } else if (difficulty === 'Hard') {
      setPoints((prev) => prev + 40);
    }
  }

  const feedbackText = isCorrect
    ? `Correct! The answer is ${he.decode(correctAnswer)}.`
    : `Wrong. The correct answer is ${he.decode(correctAnswer)}.`;

  setIsSpeaking2(true);

  Speech.speak(feedbackText, {
    language: 'en-US',
    onDone: () => {
      setIsSpeaking2(false);

      setTimeout(() => {
        const nextQuestion = currentQuestionIndex + 1;
        if (nextQuestion < questions.length) {
          const nextQ = questions[nextQuestion];
          setCurrentQuestionIndex(nextQuestion);
          setCorrectAnswer(nextQ.correct_answer);
          shuffleChoices(nextQ);
          setSelectedAnswer(null);
        } else {
          setShowScore(true);
        }
      }, 1000); 
    },
    onError: () => {
      setIsSpeaking2(false);
    },
  });
};

    const getScoreComment = (score, total) => {
        const percentage = (score / total) * 100;
        if (percentage >= 90) return <Image source={require('../assets/stickers/great-job.png')} style={isLandscape? landscapeStyles.sticker : portraitStyles.sticker} />;
        if (percentage >= 70) return <Image source={require('../assets/stickers/thumb-up.png')} style={isLandscape? landscapeStyles.sticker : portraitStyles.sticker} />;
        if (percentage >= 50) return <Image source={require('../assets/stickers/well-done.png')} style={isLandscape? landscapeStyles.sticker : portraitStyles.sticker} />;
        return <Image source={require('../assets/stickers/okay.png')} style={isLandscape? landscapeStyles.sticker : portraitStyles.sticker} />;
    };

    const increaseUserPoints = async (incrementValue) => {
        if (!session?.user?.id || !incrementValue) return;

        const { data: userData, error: fetchError } = await supabase
            .from('db_users')
            .select('points')
            .eq('user_id', session.user.id)
            .single();

        if (fetchError) {
            console.error('Error fetching user:', fetchError);
            return;
        }

        const currentPoints = userData.points || 0;
        const newPointsLocal = currentPoints + incrementValue;

        setNewPoints(newPointsLocal);

        const { error: updateError } = await supabase
            .from('db_users')
            .update({ points: newPointsLocal })
            .eq('user_id', session.user.id);

        if (updateError) {
            console.error('Error updating points:', updateError);
        }
    };

    useEffect(() => {
  const handleQuizCompletion = async () => {
    if (showScore && session?.user?.id) {
      try {

        await increaseUserPoints(points);
        
        const { error } = await supabase.from('quiz_history').insert([{
          user_id: session.user.id,
          category: catname,
          no_items: questions.length,
          items_correct: score,
          date: new Date().toLocaleDateString('en-US'),
          difficulty: difficulty,
        }]);

        if (error) throw error;
        
      } catch (err) {
        console.error('Quiz completion error:', err);
      }
    }
  };

  handleQuizCompletion();
}, [showScore, session, points, score, catname, questions, difficulty]);

    if (!fontsLoaded) {
        return <View style={isLandscape ? landscapeStyles.container : portraitStyles.container}><Text>Loading fonts...</Text></View>;
    }

    if (questions.length === 0) {
        return (
            <View style={isLandscape ? landscapeStyles.container : portraitStyles.container}>
                <Text style={isLandscape? landscapeStyles.header : portraitStyles.header}>{catname}</Text>
                <Text style={isLandscape? landscapeStyles.text: portraitStyles.text}>No questions available.</Text>
            </View>
        );
    }


    if (showScore) {
        return (
            <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={[isLandscape? landscapeStyles.container: portraitStyles.container, isLandscape? landscapeStyles.scoreContainer: portraitStyles.scoreContainer]}>
                <SafeAreaView style={{ flex: 1, justifyContent: 'center' }}>
                  <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}>
                    <Text style={isLandscape? landscapeStyles.scoreHeader : portraitStyles.scoreHeader}>Quiz Results</Text>
                    <View style={isLandscape? landscapeStyles.scoreContent : portraitStyles.scoreContent}>
                        {getScoreComment(score, questions.length)}
                        <Text style={isLandscape? landscapeStyles.scoreText : portraitStyles.scoreText}>
                            {score}/{questions.length}
                        </Text>
                        <Text style={isLandscape ? landscapeStyles.percentageText: portraitStyles.percentageText}>
                            ({(score / questions.length * 100).toFixed(1)}%)
                        </Text>
                        <Text style={isLandscape? landscapeStyles.pointsText : portraitStyles.pointsText}>You earned {points} points!</Text>
                        <Text style={isLandscape? landscapeStyles.pointsText: portraitStyles.pointsText}>Total points: {newPoints}</Text>
                    </View>
                    <TouchableOpacity
                        style={isLandscape? landscapeStyles.button : portraitStyles.button}
                        onPress={() => { navigation.reset({
                            index: 0,
                            routes: [{ name: 'QuizMain' }],
                          })}}
                    >
                        <Text style={isLandscape? landscapeStyles.buttonText : portraitStyles.buttonText}>Back to Category</Text>
                    </TouchableOpacity>
                    </ScrollView>
                </SafeAreaView>
            </LinearGradient>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];

    const speak = () => {
     const decodedText = he.decode(currentQuestion.question);
      setIsSpeaking(true); 

      Speech.speak(decodedText, {
        voice: selectedVoiceId,
        language: 'en-US',
        onStart: () => setIsSpeaking(true),
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
    });
     };

    return ( 
      <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={isLandscape? [landscapeStyles.container, {paddingTop: verticalScale(20)}] : [portraitStyles.container, {paddingTop: verticalScale(30)}]}>
        <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>

          <View style={isLandscape? landscapeStyles.head : portraitStyles.head}>
            <Image source={catSticker} style={isLandscape? landscapeStyles.catSticker : portraitStyles.catSticker}></Image>
            <Text style={isLandscape? landscapeStyles.header : portraitStyles.header}>{catname}</Text>
          </View>

            <View style={isLandscape? landscapeStyles.body : portraitStyles.body}>

            <View style={isLandscape? landscapeStyles.headInBodyContainer : portraitStyles.headInBodyContainer}>
                <Text style={isLandscape? landscapeStyles.progressText : portraitStyles.progressText}>
                    Question {currentQuestionIndex + 1} of {questions.length}
                </Text>

                <TouchableOpacity onPress={speak} style={[isLandscape? landscapeStyles.vcbtn : portraitStyles.vcbtn, {backgroundColor: isSpeaking ? 'red' : 'green',}]} disabled={isSpeaking || isSpeaking2}>
                      <Ionicons name={isSpeaking ? 'volume-high-sharp': 'volume-off-sharp'} size={moderateScale(19)} color={'white'}/>
                  </TouchableOpacity>
            </View>


         
            <View style={isLandscape? landscapeStyles.questionBlock : portraitStyles.questionBlock}>
                <Text style={isLandscape? landscapeStyles.questionText : portraitStyles.questionText}>
                    {he.decode(currentQuestion.question)}
                </Text>
            </View>

            {shuffledChoices.map((choice, index) => (
                <TouchableOpacity
                    key={index}
                    style={[
                        isLandscape? landscapeStyles.optionButton : portraitStyles.optionButton,
                        selectedAnswer !== null && choice === correctAnswer && { backgroundColor: '#4CAF50' },
                        selectedAnswer === choice && choice !== correctAnswer && { backgroundColor: '#FF5252' }
                    ]}
                    onPress={() => handleAnswer(choice)}
                    disabled={selectedAnswer !== null || isSpeaking}
                >
                    <Text style={isLandscape? landscapeStyles.optionText : portraitStyles.optionText}>
                        {he.decode(choice)}
                    </Text>
                </TouchableOpacity>
            ))}

            {selectedAnswer !== null && (
            <Text style={[isLandscape? landscapeStyles.correctAnswerText : portraitStyles.correctAnswerText, { color: selectedAnswer === correctAnswer ? '#4CAF50' : '#FF5252', fontFamily: selectedAnswer === correctAnswer ? 'Inter_700Bold' : 'Inter_600SemiBold'}
            ]}>
            {selectedAnswer === correctAnswer ? 'Correct! ' : 'Wrong! '}
              Answer: {he.decode(correctAnswer)}
            </Text>
          )}
      </View>
    </ScrollView>
    </LinearGradient>
    );
  }

const portraitStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00B2FF',
    justifyContent: 'center'
  },

  head: {
    marginTop: verticalScale(30),
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
  },
  header: {
    fontSize: moderateScale(25),
    fontFamily: 'Inter_700Bold',
    color: '#333366',
  },

  headerShowScore: {
    fontSize: moderateScale(25),
    fontFamily: 'Inter_700Bold',
    color: '#505359',
    alignSelf: 'center',
  },
  
  catSticker: {
    width: horizontalScale(40),
    height:  verticalScale(40),
  },

  body: {
    flex: 1,
    minHeight: verticalScale(630),
    maxHeight: verticalScale(670),
    alignSelf: 'center',
    backgroundColor: 'white',
    width: '90%',
    marginTop: verticalScale(35),
    borderRadius: moderateScale(10),
    paddingBottom: verticalScale(40),
  },

  headInBodyContainer: {
    flexDirection: 'row',
    marginTop: verticalScale(20),
  },

  ptsperQtxt: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
    color: '#505359',
    width: '45%',
    textAlign: 'center',
    marginLeft: horizontalScale(15),
  },

  progressText: {
    fontSize: moderateScale(20),
    color: '#505359',
    width: '70%',
    fontFamily: 'Inter_600SemiBold',
    marginLeft: horizontalScale(20),
  },

  vcbtn: {
    height: verticalScale(30),
    width: horizontalScale(50),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
  },

  questionBlock: {
    marginTop: verticalScale(30),
    width: '100%',
    alignSelf: 'center',
  },
  
  questionText: {
    fontSize: moderateScale(21),
    color: '#333366',
    fontFamily: 'Inter_400Regular',
    width: '95%',
    lineHeight: verticalScale(30),
    textAlign: 'center',
    alignSelf: 'center'
  },

  optionButton: {
    width: '90%',
    height:  verticalScale(65),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
    marginTop: verticalScale(30),
    elevation: 3,
    borderWidth: moderateScale(1),
    backgroundColor: 'white',
    borderColor: '#00B2FF',
  },
  optionText: {
    alignSelf: 'center',
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(18),
    width: '90%',
    textAlign: 'center',
    color: '#333366',
  },

  scoreContainer: {
    justifyContent: 'center',
  },

  scoreHeader: {
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(30),
    color: '#333366',
    marginBottom: verticalScale(30),
    textAlign: 'center',
  },

  scoreContent: {
    alignItems: 'center',
    marginBottom: verticalScale(30),
  },
  scoreText: {
    fontSize: moderateScale(23),
    color: '#505359',
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    marginVertical: verticalScale(20),
  },
  commentText: {
    fontSize: moderateScale(20),
    color: '#505359',
    alignSelf: 'center',
    marginBottom: 10,
  },
  percentageText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
    color: '#505359',
    marginBottom: verticalScale(15),
  },

  pointsText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(18),
    color: '#333366',
    marginBottom: verticalScale(10),
  },
  button: {
    width: '90%',
    height: verticalScale(60),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(12),
    backgroundColor: '#6C63FF',
    elevation: 5,
  },
  buttonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
    color: '#fff',
  },
  text: {
    color: '#505359',
    textAlign: 'center',
  },
  correctAnswerText: {
    fontSize: moderateScale(23),
    color: '#505359',
    marginTop: verticalScale(20),
    width: '90%',
    textAlign: 'center',
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
  },

  sticker: {
    width: horizontalScale(200),
    height: verticalScale(200),
    padding: moderateScale(100),
    marginBottom: verticalScale(20),
  },

});

const landscapeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00B2FF',
    justifyContent: 'center',
    paddingTop: verticalScale(20)
  },

  head: {
    marginTop: verticalScale(30),
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
  },
  header: {
    fontSize: moderateScale(25),
    fontFamily: 'Inter_700Bold',
    color: '#333366',
  },

  headerShowScore: {
    fontSize: moderateScale(25),
    fontFamily: 'Inter_700Bold',
    color: '#505359',
    alignSelf: 'center',
  },
  
  catSticker: {
    width: horizontalScale(40),
    height: verticalScale(40),
  },

  body: {
    flex: 1,
    minHeight:  verticalScale(630),
    maxHeight:  verticalScale(670),
    alignSelf: 'center',
    backgroundColor: 'white',
    width: '90%',
    marginTop: verticalScale(35),
    borderRadius: moderateScale(10),
    paddingBottom: verticalScale(40),
  },

  headInBodyContainer: {
    flexDirection: 'row',
    marginTop: verticalScale(20),
  },

  ptsperQtxt: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
    color: '#505359',
    width: '45%',
    textAlign: 'center',
    marginLeft: horizontalScale(15),
  },

  progressText: {
    fontSize: moderateScale(20),
    color: '#505359',
    width: '70%',
    fontFamily: 'Inter_600SemiBold',
    marginLeft: horizontalScale(20),
  },

  vcbtn: {
    height: verticalScale(30),
    width: horizontalScale(50),
    marginLeft: horizontalScale(120),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
  },

  questionBlock: {
    marginTop: verticalScale(30),
    width: '100%',
    alignSelf: 'center',
  },
  
  questionText: {
    fontSize: moderateScale(21),
    color: '#333366',
    fontFamily: 'Inter_400Regular',
    width: '95%',
    lineHeight: verticalScale(30),
    textAlign: 'center',
    alignSelf: 'center'
  },

  optionButton: {
    width: '90%',
    height: verticalScale(65),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(10),
    marginTop: verticalScale(30),
    elevation: 3,
    borderWidth: moderateScale(1),
    backgroundColor: 'white',
    borderColor: '#00B2FF',
  },
  optionText: {
    alignSelf: 'center',
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(18),
    width: '90%',
    textAlign: 'center',
    color: '#333366',
  },

  scoreContainer: {
    justifyContent: 'center',
  },

  scoreHeader: {
    marginTop: verticalScale(20),
    fontFamily: 'Inter_700Bold',
    fontSize: moderateScale(30),
    color: '#333366',
    marginBottom: verticalScale(30),
    textAlign: 'center',
  },

  scoreContent: {
    alignItems: 'center',
    marginBottom: verticalScale(30),
  },
  scoreText: {
    fontSize: moderateScale(23),
    color: '#505359',
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    marginVertical: verticalScale(20),
  },
  commentText: {
    fontSize: moderateScale(20),
    color: '#505359',
    alignSelf: 'center',
    marginBottom: 10,
  },
  percentageText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
    color: '#505359',
    marginBottom: verticalScale(15),
  },

  pointsText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(18),
    color: '#333366',
    marginBottom: verticalScale(10),
  },
  button: {
    width: '90%',
    height: verticalScale(60),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: moderateScale(12),
    backgroundColor: '#6C63FF',
    elevation: 5,
    marginBottom: verticalScale(20),
  },
  buttonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: moderateScale(20),
    color: '#fff',
  },
  text: {
    color: '#505359',
    textAlign: 'center',
  },
  correctAnswerText: {
    fontSize: moderateScale(23),
    color: '#505359',
    marginTop: verticalScale(20),
    width: '90%',
    textAlign: 'center',
    alignSelf: 'center',
    fontFamily: 'Inter_600SemiBold',
  },

  sticker: {
    width: horizontalScale(150),
    height: verticalScale(150),
    padding: moderateScale(80),
    marginBottom: verticalScale(20),
  },

});
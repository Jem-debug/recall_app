import { createStackNavigator } from '@react-navigation/stack';

// Screens
import QuizMain from './QuizSelectCat';
import QuizOptions from './Options';
import Quiz from './Quiz';

const Stack = createStackNavigator();

export default function QuizStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="QuizMain" component={QuizMain} />
      <Stack.Screen name="Options" component={QuizOptions} />
      <Stack.Screen name="QuizScreen" component={Quiz} />
    </Stack.Navigator>
  );
}

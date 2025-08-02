import { ScrollView, View, StyleSheet, Text, Button, Alert, FlatList} from 'react-native';
import { useState, useEffect, useCallback, useContext} from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '../context/SessionContext';
import { BarGraph } from 'react-native-horizontal-bar-graphs';
import { Dropdown } from 'react-native-element-dropdown';
import { horizontalScale, moderateScale, verticalScale } from '../lib/metrics';
import { OrientationContext } from '../context/OrientationContext';


export default function Analytics() {
   useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_900Black });
    const session = useSession();
    const { isLandscape } = useContext(OrientationContext);
    const [BAR_DATA, setBAR_DATA] = useState([]);
    const [overallPercentage, setOverallPercentage] = useState({ totalCorrect: 0, totalItems: 0, percentage: 0 });
    const [difficulty, setDifficulty] = useState('Overall');
    const [isFocus2, setIsFocus2] = useState(false);
    const difficultyOptions = ['Overall', 'Easy', 'Medium', 'Hard'];

    const processQuizData = (data) => {
        const categories = [
            'General Knowledge', 'Books', 'Film', 'Music', 'Video Games',
            'Science & Nature', 'Computers', 'Geography', 'History', 'Animals'
        ];

        const categoryCounts = categories.reduce((acc, category) => {
            acc[category] = 0;
            return acc;
        }, {});

        const totals = data.reduce((acc, entry) => {
            acc.totalCorrect += entry.items_correct || 0;
            acc.totalItems += entry.no_items || 0;
            return acc;
        }, { totalCorrect: 0, totalItems: 0 });

        const percentage = totals.totalItems > 0 
            ? (totals.totalCorrect / totals.totalItems * 100).toFixed(2)
            : 0;

        data.forEach(entry => categoryCounts[entry.category]++);
        
        setBAR_DATA(categories.map(category => ({ label: category, value: categoryCounts[category] })));
        setOverallPercentage({ ...totals, percentage });
    };

    const fetchQuizData = async (selectedDifficulty) => {
        if (!session?.user?.id) return;

        let query = supabase
            .from('quiz_history')
            .select('category, items_correct, no_items, difficulty')
            .eq('user_id', session.user.id);

        if (selectedDifficulty !== 'Overall') {
            query = query.eq('difficulty', selectedDifficulty);
        }

        const { data, error } = await query;

        if (error) return console.error('Error fetching quiz history:', error);
        if (data) processQuizData(data);
    };

    useFocusEffect(useCallback(() => { 
        fetchQuizData(difficulty);
    }, [session?.user?.id, difficulty]));


    return (
        <LinearGradient colors={['#E0F7FA', '#80DEEA']} style={isLandscape ? landscapeStyles.container : styles.container}>
            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <View style={isLandscape ? landscapeStyles.head : styles.head}>
                    <View style={isLandscape? landscapeStyles.headIconLbl : styles.headIconLbl}>
                        <Ionicons name="bar-chart" size={moderateScale(30)} color="#333366" />
                        <Text style={isLandscape ? landscapeStyles.title : styles.title}>Stats</Text>
                    </View>
                    <Dropdown
                        style={[isLandscape ? landscapeStyles.dropdown : styles.dropdown, isFocus2 && { borderColor: '#6C63FF' }]}
                        data={difficultyOptions.map(item => ({ label: item, value: item }))}
                        maxHeight={300}
                        labelField="label"
                        valueField="value"
                        value={difficulty}
                        onFocus={() => setIsFocus2(true)}
                        onBlur={() => setIsFocus2(false)}
                        onChange={item => {
                            setIsFocus2(false);
                            setDifficulty(item.value);
                        }}
                        selectedTextStyle={isLandscape? landscapeStyles.selectedTextStyle: styles.selectedTextStyle}
                        renderRightIcon={() => (
                            <Ionicons 
                                name={isFocus2 ? 'chevron-up' : 'chevron-down'} 
                                size={moderateScale(20)} 
                                color="#6C63FF" 
                            />
                        )}
                    />
                </View>


                <View style={styles.hzBgContainer}>
                    <Text style={styles.catPlayedtxt}>Category Played</Text>
                    <BarGraph
                        graphData={BAR_DATA}
                        style={isLandscape ? landscapeStyles.bargraphContainer : styles.bargraphContainer}
                        labelStlye={styles.barlabelStyle}
                        barColor="#333366"
                        barWidth={moderateScale(20)}
                        width={horizontalScale(300)}
                        height={isLandscape ? verticalScale(500) : verticalScale(400)}
                    />
                </View>

                <View style={styles.overallContainer}>
                    <Text style={styles.overallText}>
                        Overall Score Percentage: <Text style={{fontFamily: 'Inter_900Black'}}>{overallPercentage.percentage}%</Text>
                    </Text>
                    <Text style={styles.overallText}>
                        You got <Text style={{fontFamily: 'Inter_900Black'}}>{overallPercentage.totalCorrect} out of {overallPercentage.totalItems} </Text> questions correct.
                    </Text>
                </View>
            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: verticalScale(35),
    },
    head: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: horizontalScale(20),
        marginTop: verticalScale(20),
        marginBottom: verticalScale(20),
    },
    headIconLbl: {
        flexDirection: 'row',
        alignItems: 'center',
         width: '65%',
    },
    dropdown: {
        width: horizontalScale(120),
        height: verticalScale(40),
        backgroundColor: 'white',
        borderRadius: moderateScale(12),
        paddingHorizontal: horizontalScale(15),
        borderColor: '#333366',
        borderWidth: 1,
    },
    placeholderStyle: {
        fontSize: moderateScale(14),
        color: '#777',
        fontFamily: 'Inter_400Regular',
    },
    selectedTextStyle: {
        fontSize: moderateScale(14),
        color: '#333366',
        fontFamily: 'Inter_600SemiBold',
    },
    title: {
        fontFamily: 'Inter_700Bold',
        fontSize: moderateScale(25),
        color: '#333366',
        marginLeft: horizontalScale(15),
    },
    hzBgContainer: {
        marginTop: verticalScale(7),
        gap: verticalScale(10),
    },
    catPlayedtxt: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: moderateScale(20),
        color: '#333366',
        marginLeft: horizontalScale(15),
    },
    bargraphContainer: {
        paddingHorizontal: horizontalScale(20),
        paddingBottom: verticalScale(40),
    },
    barlabelStyle: {
        fontSize: moderateScale(20),
        fontFamily: 'Inter_400Regular',
        color: '#333366',
    },

    overallContainer: {
        paddingHorizontal: horizontalScale(20),
        marginBottom: verticalScale(20),
        backgroundColor: 'white',
        width: '95%',
        borderRadius: moderateScale(10),
        alignSelf: 'center',
        elevation: 3,
        paddingVertical: verticalScale(15),
    },
    overallText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: moderateScale(18),
        color: '#333366',
    },
});

const landscapeStyles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: verticalScale(25)
    },
    head: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: horizontalScale(20),
        marginTop: verticalScale(20),
        marginBottom: verticalScale(20),
    },
    headIconLbl: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '85%',
    },
    dropdown: {
        width: horizontalScale(120),
        height: verticalScale(40),
        backgroundColor: '#fff',
        borderRadius: moderateScale(12),
        paddingHorizontal: horizontalScale(15),
        borderColor: '#333366',
        borderWidth: 1,
    },
    placeholderStyle: {
        fontSize: moderateScale(14),
        color: '#777',
        fontFamily: 'Inter_400Regular',
    },
    selectedTextStyle: {
        fontSize: moderateScale(14),
        color: '#333366',
        fontFamily: 'Inter_600SemiBold',
    },
    title: {
        fontFamily: 'Inter_700Bold',
        fontSize: moderateScale(25),
        color: '#333366',
        marginLeft: horizontalScale(15),
    },
    hzBgContainer: {
        marginTop: verticalScale(7),
        gap: verticalScale(10),
    },
    catPlayedtxt: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: moderateScale(20),
        color: '#333366',
        marginLeft: horizontalScale(15),
    },
    bargraphContainer: {
        paddingHorizontal: horizontalScale(20),
        paddingBottom: verticalScale(40),
    },
    barlabelStyle: {
        fontSize: moderateScale(20),
        fontFamily: 'Inter_400Regular',
        color: '#333366',
    },
    overallContainer: {
        paddingHorizontal: horizontalScale(20),
        marginBottom: verticalScale(20),
    },
    overallText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: moderateScale(18),
        color: '#333366',
    },
});
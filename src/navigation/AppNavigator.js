import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';

import HomeScreen from '../screens/HomeScreen';
import LessonsScreen from '../screens/LessonsScreen';
import QuizScreen from '../screens/QuizScreen';
import SpeechScreen from '../screens/SpeechScreen';
import ProgressScreen from '../screens/ProgressScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import VocabularyScreen from '../screens/VocabularyScreen';

const TABS = ['Home', 'Lessons', 'Quiz', 'Speech', 'Vocabulary', 'Progress'];

export default function AppNavigator() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showRegister, setShowRegister] = useState(false);
    const [activeTab, setActiveTab] = useState('Home');

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    if (loading) return null;

    if (!user) {
        if (showRegister) {
            return <RegisterScreen onSwitch={() => setShowRegister(false)} />;
        }
        return <LoginScreen onSwitch={() => setShowRegister(true)} />;
    }

    const renderScreen = () => {
        switch (activeTab) {
            case 'Home': return <HomeScreen navigation={{ navigate: setActiveTab }} />;
            case 'Lessons': return <LessonsScreen />;
            case 'Quiz': return <QuizScreen />;
            case 'Speech': return <SpeechScreen />;
            case 'Progress': return <ProgressScreen />;
            case 'Vocabulary': return <VocabularyScreen />;
            default: return <HomeScreen navigation={{ navigate: setActiveTab }} />;
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.screen}>
                {renderScreen()}
            </View>
            <View style={styles.tabBar}>
                {TABS.map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={styles.tab}
                        onPress={() => setActiveTab(tab)}>
                        <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                            {tab}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    screen: {
        flex: 1,
    },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#dfe6e9',
        paddingBottom: 30,
        paddingTop: 5,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
    },
    tabText: {
        fontSize: 13,
        color: '#7f8c8d',
    },
    tabTextActive: {
        color: '#3498db',
        fontWeight: 'bold',
    },
});
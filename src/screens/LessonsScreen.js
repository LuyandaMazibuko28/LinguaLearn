import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { generateLesson } from '../services/api/gemini';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const LANGUAGES = ['Spanish', 'French', 'Zulu', 'Portuguese', 'Mandarin'];
const TOPICS = ['Greetings', 'Numbers', 'Food', 'Travel', 'Family'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function LessonsScreen() {
    const [selectedLanguage, setSelectedLanguage] = useState('Spanish');
    const [selectedTopic, setSelectedTopic] = useState('Greetings');
    const [selectedLevel, setSelectedLevel] = useState('Beginner');
    const [lesson, setLesson] = useState('');
    const [loading, setLoading] = useState(false);

    const handleGenerateLesson = async () => {
        setLoading(true);
        setLesson('');
        try {
            const result = await generateLesson(selectedLanguage, selectedTopic, selectedLevel);
            setLesson(result);
            const user = auth.currentUser;
            if (user) {
                await updateDoc(doc(db, 'users', user.uid), {
                    lessonsCompleted: increment(1),
                });
            }
        } catch (error) {
            setLesson('Failed to generate lesson. Please try again.');
        }
        setLoading(false);
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>AI Lessons</Text>

            <Text style={styles.label}>Select Language:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {LANGUAGES.map((lang) => (
                    <TouchableOpacity
                        key={lang}
                        style={[styles.chip, selectedLanguage === lang && styles.chipSelected]}
                        onPress={() => setSelectedLanguage(lang)}>
                        <Text style={[styles.chipText, selectedLanguage === lang && styles.chipTextSelected]}>
                            {lang}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <Text style={styles.label}>Select Topic:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {TOPICS.map((topic) => (
                    <TouchableOpacity
                        key={topic}
                        style={[styles.chip, selectedTopic === topic && styles.chipSelected]}
                        onPress={() => setSelectedTopic(topic)}>
                        <Text style={[styles.chipText, selectedTopic === topic && styles.chipTextSelected]}>
                            {topic}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <Text style={styles.label}>Select Level:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {LEVELS.map((level) => (
                    <TouchableOpacity
                        key={level}
                        style={[styles.chip, selectedLevel === level && styles.chipSelected]}
                        onPress={() => setSelectedLevel(level)}>
                        <Text style={[styles.chipText, selectedLevel === level && styles.chipTextSelected]}>
                            {level}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <TouchableOpacity style={styles.button} onPress={handleGenerateLesson}>
                <Text style={styles.buttonText}>Generate Lesson</Text>
            </TouchableOpacity>

            {loading && <ActivityIndicator size="large" color="#3498db" style={{ marginTop: 20 }} />}

            {lesson ? (
                <View style={styles.lessonBox}>
                    <Text style={styles.lessonText}>{lesson}</Text>
                </View>
            ) : null}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f4ff',
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 20,
        marginTop: 40,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginTop: 15,
        marginBottom: 8,
    },
    chip: {
        backgroundColor: '#dfe6e9',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 10,
    },
    chipSelected: {
        backgroundColor: '#3498db',
    },
    chipText: {
        color: '#2c3e50',
        fontSize: 14,
    },
    chipTextSelected: {
        color: '#fff',
    },
    button: {
        backgroundColor: '#3498db',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 25,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    lessonBox: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginTop: 20,
        marginBottom: 40,
    },
    lessonText: {
        fontSize: 15,
        color: '#2c3e50',
        lineHeight: 24,
    },
});
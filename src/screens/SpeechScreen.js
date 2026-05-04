import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import * as Speech from 'expo-speech';
import { evaluateSpeech } from '../services/api/gemini';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const PHRASES = [
    { language: 'Spanish', text: 'Buenos días', translation: 'Good morning' },
    { language: 'Spanish', text: 'Gracias', translation: 'Thank you' },
    { language: 'French', text: 'Bonjour', translation: 'Hello' },
    { language: 'French', text: 'Merci beaucoup', translation: 'Thank you very much' },
    { language: 'Zulu', text: 'Sawubona', translation: 'Hello' },
    { language: 'Zulu', text: 'Ngiyabonga', translation: 'Thank you' },
];

export default function SpeechScreen() {
    const [currentPhrase, setCurrentPhrase] = useState(PHRASES[0]);
    const [feedback, setFeedback] = useState('');
    const [loading, setLoading] = useState(false);
    const [userInput, setUserInput] = useState('');

    const speakPhrase = () => {
        Speech.speak(currentPhrase.text, {
            language: currentPhrase.language === 'Spanish' ? 'es' :
                currentPhrase.language === 'French' ? 'fr' : 'en',
            rate: 0.8,
        });
    };

    const getNextPhrase = () => {
        const currentIndex = PHRASES.indexOf(currentPhrase);
        const nextIndex = (currentIndex + 1) % PHRASES.length;
        setCurrentPhrase(PHRASES[nextIndex]);
        setFeedback('');
        setUserInput('');
    };

    const handleEvaluate = async (attempt) => {
        setLoading(true);
        setUserInput(attempt);
        try {
            const result = await evaluateSpeech(
                currentPhrase.language,
                currentPhrase.text,
                attempt
            );
            setFeedback(result);
            const user = auth.currentUser;
            if (user) {
                await updateDoc(doc(db, 'users', user.uid), {
                    speechPracticed: increment(1),
                });
            }
        } catch (error) {
            setFeedback('Failed to evaluate. Please try again.');
        }
        setLoading(false);
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Speech Practice</Text>

            <View style={styles.phraseBox}>
                <Text style={styles.language}>{currentPhrase.language}</Text>
                <Text style={styles.phrase}>{currentPhrase.text}</Text>
                <Text style={styles.translation}>"{currentPhrase.translation}"</Text>
            </View>

            <TouchableOpacity style={styles.button} onPress={speakPhrase}>
                <Text style={styles.buttonText}>🔊 Hear Pronunciation</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Tap to simulate your attempt:</Text>

            <TouchableOpacity
                style={[styles.button, styles.attemptButton]}
                onPress={() => handleEvaluate(currentPhrase.text)}>
                <Text style={styles.buttonText}>✅ I said it correctly</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.button, styles.wrongButton]}
                onPress={() => handleEvaluate('incorrect attempt')}>
                <Text style={styles.buttonText}>❌ I struggled with it</Text>
            </TouchableOpacity>

            {loading && <ActivityIndicator size="large" color="#3498db" style={{ marginTop: 20 }} />}

            {feedback ? (
                <View style={styles.feedbackBox}>
                    <Text style={styles.feedbackTitle}>AI Feedback:</Text>
                    <Text style={styles.feedbackText}>{feedback}</Text>
                </View>
            ) : null}

            <TouchableOpacity style={[styles.button, styles.nextButton]} onPress={getNextPhrase}>
                <Text style={styles.buttonText}>Next Phrase →</Text>
            </TouchableOpacity>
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
    phraseBox: {
        backgroundColor: '#fff',
        padding: 25,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 20,
    },
    language: {
        fontSize: 14,
        color: '#7f8c8d',
        marginBottom: 5,
    },
    phrase: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 10,
    },
    translation: {
        fontSize: 16,
        color: '#3498db',
        fontStyle: 'italic',
    },
    label: {
        fontSize: 15,
        color: '#2c3e50',
        marginTop: 20,
        marginBottom: 10,
        fontWeight: 'bold',
    },
    button: {
        backgroundColor: '#3498db',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15,
    },
    attemptButton: {
        backgroundColor: '#2ecc71',
    },
    wrongButton: {
        backgroundColor: '#e74c3c',
    },
    nextButton: {
        backgroundColor: '#9b59b6',
        marginTop: 10,
        marginBottom: 40,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    feedbackBox: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginTop: 10,
        marginBottom: 15,
    },
    feedbackTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 8,
    },
    feedbackText: {
        fontSize: 15,
        color: '#2c3e50',
        lineHeight: 24,
    },
});
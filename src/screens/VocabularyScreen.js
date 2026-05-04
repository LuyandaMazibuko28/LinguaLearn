import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { generateQuizQuestion } from '../services/api/gemini';
import Groq from 'groq-sdk';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const client = new Groq({
    apiKey: 'YOUR_GROQ_API_KEY',
    dangerouslyAllowBrowser: true,
});

const LANGUAGES = ['Spanish', 'French', 'Zulu', 'Portuguese', 'Mandarin'];
const TOPICS = ['Animals', 'Food', 'Colors', 'Numbers', 'Family', 'Travel'];

export default function VocabularyScreen() {
    const [selectedLanguage, setSelectedLanguage] = useState('Spanish');
    const [selectedTopic, setSelectedTopic] = useState('Animals');
    const [flashcards, setFlashcards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [loading, setLoading] = useState(false);
    const [known, setKnown] = useState(0);
    const [practicing, setPracticing] = useState(0);

    const generateVocabulary = async () => {
        setLoading(true);
        setFlashcards([]);
        setCurrentIndex(0);
        setFlipped(false);
        setKnown(0);
        setPracticing(0);
        try {
            const response = await client.chat.completions.create({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    {
                        role: 'user',
                        content: `Generate 5 ${selectedLanguage} vocabulary flashcards about "${selectedTopic}".
            Respond in this exact JSON format with no extra text:
            [
              {"word": "...", "translation": "...", "example": "..."},
              {"word": "...", "translation": "...", "example": "..."}
            ]`,
                    },
                ],
            });
            const text = response.choices[0].message.content;
            const cleaned = text.replace(/\`\`\`json|\`\`\`/g, '').trim();
            const parsed = JSON.parse(cleaned);
            setFlashcards(parsed);
        } catch (error) {
            console.error('Vocabulary Error:', error.message);
        }
        setLoading(false);
    };

    const handleKnow = async () => {
        setKnown(prev => prev + 1);
        const user = auth.currentUser;
        if (user) {
            await updateDoc(doc(db, 'users', user.uid), {
                vocabularyPracticed: increment(1),
            });
        }
        nextCard();
    };

    const handlePractice = async () => {
        setPracticing(prev => prev + 1);
        const user = auth.currentUser;
        if (user) {
            await updateDoc(doc(db, 'users', user.uid), {
                vocabularyPracticed: increment(1),
            });
        }
        nextCard();
    };
    const nextCard = () => {
        setFlipped(false);
        setTimeout(() => {
            setCurrentIndex(prev => prev + 1);
        }, 300);
    };

    const currentCard = flashcards[currentIndex];
    const isComplete = flashcards.length > 0 && currentIndex >= flashcards.length;

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Vocabulary</Text>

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

            <TouchableOpacity style={styles.button} onPress={generateVocabulary}>
                <Text style={styles.buttonText}>Generate Flashcards</Text>
            </TouchableOpacity>

            {loading && <ActivityIndicator size="large" color="#3498db" style={{ marginTop: 20 }} />}

            {currentCard && !isComplete && (
                <View style={styles.cardContainer}>
                    <Text style={styles.cardCount}>
                        {currentIndex + 1} / {flashcards.length}
                    </Text>

                    <TouchableOpacity style={styles.card} onPress={() => setFlipped(!flipped)}>
                        {!flipped ? (
                            <View style={styles.cardInner}>
                                <Text style={styles.cardWord}>{currentCard.word}</Text>
                                <Text style={styles.cardHint}>Tap to reveal</Text>
                            </View>
                        ) : (
                            <View style={styles.cardInner}>
                                <Text style={styles.cardTranslation}>{currentCard.translation}</Text>
                                <Text style={styles.cardExample}>{currentCard.example}</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {flipped && (
                        <View style={styles.actionButtons}>
                            <TouchableOpacity style={[styles.actionBtn, styles.knowBtn]} onPress={handleKnow}>
                                <Text style={styles.actionBtnText}>✅ I know it</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.actionBtn, styles.practiceBtn]} onPress={handlePractice}>
                                <Text style={styles.actionBtnText}>🔄 Need practice</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            )}

            {isComplete && (
                <View style={styles.resultBox}>
                    <Text style={styles.resultTitle}>Session Complete! 🎉</Text>
                    <Text style={styles.resultText}>✅ Known: {known}</Text>
                    <Text style={styles.resultText}>🔄 Need Practice: {practicing}</Text>
                    <TouchableOpacity style={styles.button} onPress={generateVocabulary}>
                        <Text style={styles.buttonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            )}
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
    cardContainer: {
        marginTop: 20,
        alignItems: 'center',
    },
    cardCount: {
        fontSize: 14,
        color: '#7f8c8d',
        marginBottom: 10,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 30,
        width: '100%',
        minHeight: 200,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
    },
    cardInner: {
        alignItems: 'center',
    },
    cardWord: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 10,
    },
    cardHint: {
        fontSize: 14,
        color: '#7f8c8d',
        fontStyle: 'italic',
    },
    cardTranslation: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#3498db',
        marginBottom: 15,
    },
    cardExample: {
        fontSize: 15,
        color: '#7f8c8d',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 20,
    },
    actionBtn: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    knowBtn: {
        backgroundColor: '#2ecc71',
    },
    practiceBtn: {
        backgroundColor: '#e67e22',
    },
    actionBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    resultBox: {
        backgroundColor: '#fff',
        padding: 25,
        borderRadius: 15,
        marginTop: 20,
        alignItems: 'center',
        marginBottom: 40,
    },
    resultTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 15,
    },
    resultText: {
        fontSize: 16,
        color: '#2c3e50',
        marginBottom: 8,
    },
});
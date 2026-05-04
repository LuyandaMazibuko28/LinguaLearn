import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { generateQuizQuestion } from '../services/api/gemini';
import { doc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

export default function QuizScreen() {
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [feedback, setFeedback] = useState('');
    const [score, setScore] = useState(0);
    const [questionCount, setQuestionCount] = useState(0);

    useEffect(() => {
        const fetchScore = async () => {
            try {
                const user = auth.currentUser;
                if (user) {
                    const docSnap = await getDoc(doc(db, 'users', user.uid));
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setScore(data.quizScore || 0);
                        setQuestionCount(data.quizTotal || 0);
                    }
                }
            } catch (error) {
                console.error(error.message);
            }
        };
        fetchScore();
    }, []);

    const generateQuiz = async () => {
        setLoading(true);
        setSelectedAnswer(null);
        setFeedback('');
        try {
            const parsed = await generateQuizQuestion('Spanish', 'Beginner');
            if (parsed) {
                setQuiz(parsed);
                setQuestionCount(prev => prev + 1);
            } else {
                setFeedback('Failed to generate quiz. Please try again.');
            }
        } catch (error) {
            setFeedback('Failed to generate quiz. Please try again.');
        }
        setLoading(false);
    };

    const handleAnswer = async (option) => {
        setSelectedAnswer(option);
        const isCorrect = option === quiz.correct;
        if (isCorrect) {
            setFeedback('✅ Correct! Well done!');
            setScore(prev => prev + 1);
        } else {
            setFeedback(`❌ Not quite. The correct answer is: ${quiz.correct}`);
        }
        const user = auth.currentUser;
        if (user) {
            await updateDoc(doc(db, 'users', user.uid), {
                quizzesTaken: increment(1),
                quizScore: increment(isCorrect ? 1 : 0),
                quizTotal: increment(1),
            });
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Quiz</Text>
            <Text style={styles.score}>Score: {score} / {questionCount}</Text>

            <TouchableOpacity style={styles.button} onPress={generateQuiz}>
                <Text style={styles.buttonText}>
                    {quiz ? 'Next Question' : 'Start Quiz'}
                </Text>
            </TouchableOpacity>

            {loading && <ActivityIndicator size="large" color="#3498db" style={{ marginTop: 20 }} />}

            {quiz && !loading && (
                <View style={styles.quizBox}>
                    <Text style={styles.question}>{quiz.question}</Text>
                    {quiz.options.map((option) => (
                        <TouchableOpacity
                            key={option}
                            style={[
                                styles.option,
                                selectedAnswer === option && option === quiz.correct && styles.correct,
                                selectedAnswer === option && option !== quiz.correct && styles.wrong,
                            ]}
                            onPress={() => handleAnswer(option)}
                            disabled={selectedAnswer !== null}>
                            <Text style={styles.optionText}>{option}</Text>
                        </TouchableOpacity>
                    ))}
                    {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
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
        marginBottom: 5,
        marginTop: 40,
    },
    score: {
        fontSize: 16,
        color: '#7f8c8d',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#3498db',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    quizBox: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginTop: 20,
    },
    question: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 20,
    },
    option: {
        backgroundColor: '#dfe6e9',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
    },
    correct: {
        backgroundColor: '#2ecc71',
    },
    wrong: {
        backgroundColor: '#e74c3c',
    },
    optionText: {
        fontSize: 15,
        color: '#2c3e50',
    },
    feedback: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginTop: 15,
        textAlign: 'center',
    },
});
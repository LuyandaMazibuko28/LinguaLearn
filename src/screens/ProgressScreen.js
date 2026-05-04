import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

export default function ProgressScreen() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const user = auth.currentUser;
                if (user) {
                    const docRef = doc(db, 'users', user.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        setStats(docSnap.data());
                    }
                }
            } catch (error) {
                console.error('Progress Error:', error.message);
            }
            setLoading(false);
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#3498db" />
            </View>
        );
    }

    if (!stats) {
        return (
            <View style={styles.centered}>
                <Text>No progress data found.</Text>
            </View>
        );
    }

    const percentage = stats.quizTotal > 0
        ? Math.round((stats.quizScore / stats.quizTotal) * 100)
        : 0;

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>My Progress</Text>

            <View style={styles.streakBox}>
                <Text style={styles.streakEmoji}>🔥</Text>
                <Text style={styles.streakText}>{stats.streak} Day Streak</Text>
            </View>

            <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{stats.lessonsCompleted}</Text>
                    <Text style={styles.statLabel}>Lessons{'\n'}Completed</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{stats.quizzesTaken}</Text>
                    <Text style={styles.statLabel}>Quizzes{'\n'}Taken</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{stats.speechPracticed}</Text>
                    <Text style={styles.statLabel}>Speech{'\n'}Sessions</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{stats.vocabularyPracticed || 0}</Text>
                    <Text style={styles.statLabel}>Vocabulary{'\n'}Practiced</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{percentage}%</Text>
                    <Text style={styles.statLabel}>Quiz{'\n'}Accuracy</Text>
                </View>
            </View>

            <View style={styles.progressBox}>
                <Text style={styles.progressTitle}>Quiz Performance</Text>
                <Text style={styles.progressSubtitle}>
                    {stats.quizScore} correct out of {stats.quizTotal} questions
                </Text>
                <View style={styles.progressBarBackground}>
                    <View style={[styles.progressBarFill, { width: `${percentage}%` }]} />
                </View>
                <Text style={styles.progressPercent}>{percentage}%</Text>
            </View>

            <View style={styles.badgeBox}>
                <Text style={styles.badgeTitle}>Badges Earned</Text>
                <View style={styles.badges}>
                    {stats.lessonsCompleted > 0 && <Text style={styles.badge}>🌟 First Lesson</Text>}
                    {stats.quizzesTaken > 0 && <Text style={styles.badge}>🎯 Quiz Starter</Text>}
                    {stats.speechPracticed > 0 && <Text style={styles.badge}>🗣️ Speaker</Text>}
                    {stats.streak > 0 && <Text style={styles.badge}>🔥 On a Streak</Text>}
                    {stats.vocabularyPracticed > 0 && <Text style={styles.badge}>📚 Vocab Master</Text>}
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f4ff',
        padding: 20,
    },
    centered: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 20,
        marginTop: 40,
    },
    streakBox: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 20,
        flexDirection: 'row',
        justifyContent: 'center',
    },
    streakEmoji: {
        fontSize: 30,
        marginRight: 10,
    },
    streakText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#e67e22',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    statCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
        width: '48%',
        marginBottom: 15,
    },
    statNumber: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#3498db',
    },
    statLabel: {
        fontSize: 13,
        color: '#7f8c8d',
        textAlign: 'center',
        marginTop: 5,
    },
    progressBox: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginBottom: 20,
    },
    progressTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 5,
    },
    progressSubtitle: {
        fontSize: 14,
        color: '#7f8c8d',
        marginBottom: 15,
    },
    progressBarBackground: {
        backgroundColor: '#dfe6e9',
        borderRadius: 10,
        height: 15,
        width: '100%',
    },
    progressBarFill: {
        backgroundColor: '#3498db',
        borderRadius: 10,
        height: 15,
    },
    progressPercent: {
        fontSize: 14,
        color: '#3498db',
        fontWeight: 'bold',
        marginTop: 8,
        textAlign: 'right',
    },
    badgeBox: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginBottom: 40,
    },
    badgeTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 15,
    },
    badges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    badge: {
        backgroundColor: '#f0f4ff',
        padding: 10,
        borderRadius: 20,
        fontSize: 14,
        color: '#2c3e50',
    },
});
# LinguaLearn - Language Learning App

A native mobile application built with React Native (Expo) that helps users learn new languages through AI-powered lessons, quizzes, vocabulary flashcards, and speech practice.

## Features

- **AI-Powered Lessons** – Generate personalized language lessons using Groq AI (LLaMA 3.3)
- **Interactive Quizzes** – AI-generated multiple choice questions with score tracking
- **Speech Practice** – Listen to correct pronunciation and get AI feedback
- **Vocabulary Flashcards** – Learn new words with interactive flip cards
- **Progress Tracking** – Real-time progress tracked in Firebase Firestore
- **Authentication** – Secure login and registration using Firebase Auth

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| React Native (Expo) | Mobile app framework |
| Firebase Auth | User authentication |
| Firebase Firestore | Database |
| Groq API (LLaMA 3.3) | AI features |
| Expo Speech | Text-to-speech |

##  Getting Started

### Prerequisites
- Node.js v20+
- Expo Go app on your phone
- Firebase account
- Groq API account

### Installation

1. Clone the repository: 
git clone https://github.com/LuyandaMazibuko28/LinguaLearn.git
cd LinguaLearn
2. Install dependencies: npm install
3. Add your API keys:
   - Open `src/services/firebase.js` and add your Firebase config
   - Open `src/services/api/gemini.js` and add your Groq API key
   - Open `src/screens/VocabularyScreen.js` and add your Groq API key

4. Run the app: npx expo start
5. Scan the QR code with Expo Go on your phone

##  Project Structure
LinguaLearn/
├── src/
│   ├── screens/          # App screens
│   ├── navigation/       # Navigation logic
│   ├── services/
│   │   ├── firebase.js   # Firebase config
│   │   └── api/
│   │       └── gemini.js # Groq AI service
├── assets/               # Images and fonts
└── App.js                # Entry point
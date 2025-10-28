# Signify - AI-Powered Malaysian Sign Language Translation App

## Overview

Signify is a full-stack web application that provides real-time translation between BIM (Bahasa Isyarat Malaysia) sign language and text/speech. The app uses machine learning for sign language detection and browser APIs for speech recognition and text-to-speech functionality. It supports basic BIM words including "makan", "cinta", "sakit kepala", and "kerja". Built with a modern React frontend and Express.js backend, utilizing TypeScript throughout.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **Development**: Hot reload with Vite integration

### AI/ML Integration
- **BIM Sign Language Detection**: TensorFlow.js with custom Teachable Machine model for Malaysian sign language
- **Model Location**: Local model files stored in `client/public/model/` (model.json, weights.bin, metadata.json)
- **Supported BIM Words**: "tolong(lah)" (please help), "tolong(bantu)" (help/assist), "keluarga" (family), "sakit" (sick/pain)
- **Speech Recognition**: Web Speech API (browser native)
- **Text-to-Speech**: Custom BIM audio files with ms-MY TTS fallback

### BIM Audio System
- **Custom Audio Files**: Optional authentic pronunciation files
  - Audio files stored in `client/public/audio/` (tolong.mp3, bantu.mp3, keluarga.mp3, sakit.mp3)
  - Automatic fallback to Malaysian Malay TTS if audio files unavailable
- **Audio files for new gestures need to be added for authentic pronunciation**

## Key Components

### Core Features
1. **Camera-based Sign Detection**: Real-time video processing for sign language recognition
2. **Voice-to-Text Translation**: Speech recognition for converting spoken words to text
3. **Text-to-Speech Output**: Audio playback of detected sign language
4. **Mode Switching**: Toggle between camera and voice input modes
5. **Translation History**: Persistent storage of translation sessions

### Frontend Components
- **CameraView**: Handles video capture and displays camera feed
- **VoiceInput**: Manages speech recognition and audio input
- **TranslationDisplay**: Shows current and historical translations
- **ModeToggle**: Switches between camera and voice modes
- **InstructionsModal**: User onboarding and help system

### Custom Hooks
- **useCamera**: Camera access and video stream management
- **useSignDetection**: AI model integration for sign language detection
- **useSpeechRecognition**: Browser speech recognition API wrapper
- **useTextToSpeech**: Text-to-speech functionality
- **useToast**: Notification system for user feedback

## Data Flow

1. **Sign Language Detection**:
   - User enables camera → Video stream captured → TensorFlow.js model processes frames → Predictions displayed → Text-to-speech converts to audio

2. **Speech Recognition**:
   - User activates microphone → Browser API captures audio → Speech converted to text → Text displayed for deaf/hard-of-hearing users

3. **Data Persistence**:
   - Translations stored in PostgreSQL → Historical data retrieved via Drizzle ORM → Display in translation history component

## External Dependencies

### AI/ML Services
- **TensorFlow.js**: Client-side machine learning inference
- **Teachable Machine**: Custom BIM (Bahasa Isyarat Malaysia) sign language detection model
- **Browser APIs**: Speech Recognition and Speech Synthesis (no external API keys required)

### Database and Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database access
- **Connect-pg-simple**: Session storage in PostgreSQL

### UI and Development
- **shadcn/ui**: Pre-built accessible React components
- **Radix UI**: Unstyled, accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

## Deployment Strategy

### Build Process
- **Frontend**: Vite builds optimized React bundle to `dist/public`
- **Backend**: esbuild compiles TypeScript server code to `dist/index.js`
- **Database**: Drizzle migrations applied via `db:push` command

### Environment Configuration
- **Development**: 
  - Frontend served by Vite dev server with HMR
  - Backend runs with tsx for TypeScript execution
  - Database migrations auto-applied
- **Production**:
  - Static files served by Express
  - Compiled JavaScript execution
  - Environment variables for database connection

### Database Schema
- **Translations table**: Stores translation history with type (sign-to-text/speech-to-text), original text, translated text, confidence scores, and timestamps
- **Sessions**: Managed by connect-pg-simple for user session persistence

### Security Considerations
- Client-side AI processing (no data sent to external ML APIs)
- HTTPS required for camera and microphone access
- Environment variables for sensitive database credentials
- CORS and session security configured

The application is designed to be privacy-first, with all AI processing happening locally in the browser to protect user data and ensure real-time performance.

## Recent Changes
- **October 28, 2025 - MULTI-MODEL ENSEMBLE SYSTEM**: Implemented 4-model accuracy enhancement
  - **1 Main Model** covering all 10 BIM gestures (gagal, lulus, peperiksaan, sains, sejarah, pinjam, salin, warna, bahasa, ajar)
  - **3 Specialist Models** providing expert second opinions:
    - Specialist #1: sejarah, bahasa, salin
    - Specialist #2: warna, pinjam, peperiksaan
    - Specialist #3: gagal, lulus, ajar, sains
  - **Enhanced Ensemble Strategy**: Consults specialists for top-2 predictions (not just low confidence)
  - **Weighted Prediction Blending**: 60% main model + 40% specialist model for higher accuracy
  - **Adaptive Consecutive Detection**: Requires 4 frames when confidence >85%, 6 frames when 70-85%, 8 frames when <70%
  - **Exponential Moving Average (EMA)**: Temporal smoothing with alpha=0.3 to reduce flickering
  - **EMA Decay**: Confidence decays by 0.8x when detections lapse to prevent premature triggers
  - All models stored in `client/public/model/` and `client/public/model-specialist-*/`
  - System achieves higher accuracy through multi-model verification and intelligent blending

- **October 12, 2025 - LOCAL MODEL INTEGRATION**: Migrated to local Teachable Machine model
- **New Gesture Set**: 10 custom BIM gestures for academic context
- Model files now stored locally for faster loading and offline support
- Training data from old gestures automatically cleared on app load
- Audio system ready for new gesture pronunciations (files need to be provided)
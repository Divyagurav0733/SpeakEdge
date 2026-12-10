# SpeakEdge
<<<<<<< HEAD

**Speak. Score. Get placed.**

SpeakEdge is a mobile speaking coach that helps engineering and college students practise interview answers out loud. Record an answer, see your transcript, and get a speaking score on clarity, pace, and fluency, with AI feedback and a sample improved answer. Each day, a 5-minute drill keeps you practising.

Built for the **MAD SEE Hackathon, Theme 2: Campus & Youth Empowerment**.

---

## Why SpeakEdge

Many students know their subject and English grammar but freeze when they have to speak in an interview. They practise silently, or with friends who can't give structured feedback. General language apps teach pronunciation drills, not interview answers.

SpeakEdge gives students a private, low-pressure way to practise answering real interview questions and see exactly where they need to improve.

## Features

- **Interview question bank:** 12 questions across four categories: self-introduction, strengths and weaknesses, project explanation, and HR basics.
- **Speak and score:** record an answer of up to 60 seconds, see the live transcript, and edit it before scoring.
- **Speaking metrics:** words per minute, filler words (um, uh, like, basically), long pauses, and answer length.
- **Speaking score (0 to 100):** an overall score with a breakdown into Clarity, Pace, and Fluency. Scores are shown as text labels, not colour alone.
- **AI feedback:** structure comment, 2 to 3 improvement tips, and a sample improved answer. Generated on the server, so the API key never reaches the phone.
- **Daily drill:** three questions each day, the same for everyone on that date.
- **Streak and progress:** streak counter, 7-day score chart, and filler-word average.
- **Daily reminder:** a notification at a time the user chooses.
- **Feedback loop:** thumbs up or down on each feedback result, and a "report a problem" button.
- **Privacy controls:** microphone is requested only when needed, audio is not stored, and users can delete all their data from Settings.
- **Accessible and forgiving:** clear states for loading, errors, denied microphone, and poor connection, plus a typed-answer fallback.

## How it works

```
Phone (Expo app)                       Backend (Node.js + Express)
┌──────────────────────────┐           ┌─────────────────────────────┐
│ Record answer            │           │ /api/analyze                │
│ On-device speech-to-text │ ─────────▶│  • speaking metrics         │
│ Review transcript        │  JSON     │  • Clarity / Pace / Fluency │
│ Show score and tips      │ ◀─────────│  • AI feedback (Anthropic)  │
│ Save history on device   │           │ /api/feedback-rating        │
└──────────────────────────┘           └─────────────────────────────┘
```

Speech-to-text runs on the phone (device recogniser). The transcript and timing data go to the backend, which calculates the metrics, asks the AI for feedback, and returns the result. Only transcripts and scores are kept, and only on the phone.

## Tech stack

| Layer | Choice |
| --- | --- |
| Mobile app | React Native with Expo (SDK 54), React Navigation |
| Speech-to-text | `expo-speech-recognition` (on-device) |
| Local storage | AsyncStorage |
| Notifications | `expo-notifications` |
| Backend | Node.js, Express |
| Metrics | Custom JavaScript scoring engine |
| AI feedback | Anthropic API (called from the backend only) |
| Build | EAS Build (APK) or local Android build |

## Repository structure

```
speakedge/
├── backend/                  Node.js API
│   ├── src/
│   │   ├── server.js         Express routes
│   │   ├── metrics.js        Speaking metrics and scoring
│   │   └── feedback.js       Anthropic call with rule-based fallback
│   ├── test/
│   │   └── metrics.test.js   Unit tests for the scoring engine
│   ├── .env.example
│   └── package.json
└── mobile/                   Expo app
    ├── App.js                Navigation setup
    ├── src/
    │   ├── screens/          Onboarding, Home, Practice, Progress, Settings
    │   ├── components/       Shared UI and score breakdown
    │   ├── lib/              API client, storage, notifications
    │   ├── data/questions.js Question bank and daily drill
    │   ├── config.js         Backend address
    │   └── theme.js          Colours and score labels
    ├── app.json
    └── package.json
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- For the app: Android Studio with an Android SDK (for a local build), or an Expo account (for an EAS cloud build)
- An Anthropic API key (optional; without it, the app shows rule-based tips)

### 1. Run the backend

```bash
cd backend
npm install
cp .env.example .env      # add your ANTHROPIC_API_KEY, or leave it empty
npm test                  # run the scoring tests
npm start                 # API on http://localhost:4000
```

Check it is running: `http://localhost:4000/api/health`

### 2. Run the mobile app

```bash
cd mobile
npm install
npx expo install --fix    # align package versions with Expo SDK 54
npx expo run:android      # local build; needs Android Studio
```

Speech recognition needs a development build. It does not run in Expo Go.

**Connecting to the backend:** the emulator reaches your computer at `http://10.0.2.2:4000`, which is already set in `mobile/src/config.js`. On a real phone, set `API_BASE` to your computer's address on the same Wi-Fi (for example `http://192.168.1.20:4000`).

### 3. Build an APK (optional)

```bash
cd mobile
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Set the `preview` profile to `"buildType": "apk"` in `eas.json`. The phone must be able to reach the backend, so deploy it or use a tunnel rather than `localhost`.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server status and whether AI feedback is enabled |
| POST | `/api/analyze` | Score one answer and return feedback |
| POST | `/api/feedback-rating` | Record a thumbs up/down or a problem report |

**`POST /api/analyze`**

```json
{
  "question": "Tell me about yourself.",
  "transcript": "I am a third-year engineering student...",
  "durationSeconds": 45,
  "pauses": [1.8, 2.2]
}
```

Response:

```json
{
  "metrics": {
    "wordCount": 92,
    "wpm": 122,
    "fillerCount": 2,
    "fillerRate": 2.2,
    "longPauses": 2,
    "durationSeconds": 45,
    "scores": { "overall": 78, "clarity": 89, "pace": 100, "fluency": 76 }
  },
  "feedback": {
    "source": "ai",
    "structure": "...",
    "tips": ["...", "..."],
    "sampleAnswer": "..."
  }
}
```

Typed answers have no timing, so `pace` is `null` and `overall` is calculated from clarity and fluency only.

## Scoring

| Score | Measures | How |
| --- | --- | --- |
| Clarity | Use of filler words | Penalised by filler-word rate. Very short answers lose points. |
| Pace | Words per minute | 110 to 160 wpm scores 100. Outside that range, points drop with distance. |
| Fluency | Long pauses and answer length | Each pause of 1.5 s or more costs points. Very short spoken answers lose points. |
| Overall | Weighted total | 40% clarity, 30% pace, 30% fluency (typed answers: 55% clarity, 45% fluency) |

Scoring is based on the transcript and timing, not on pronunciation or phonemes.

## Testing

```bash
cd backend
npm test
```

The test suite covers word and filler counting, pace scoring, typed answers without timing, pause penalties, and score bounds.

## Current limitations

- **Pauses are estimated** from gaps between speech-recogniser updates, not measured from the audio.
- **Sign-in is not included.** The app runs in guest mode with on-device storage. Firebase Authentication is planned.
- **No cloud sync** yet. History stays on the device.
- **Android first.** iOS is not tested.
- **English only.** Hindi and Marathi are on the roadmap.
- **JavaScript, not TypeScript.** The codebase can be converted later.
- **Speech accuracy varies** with device, accent, and background noise. The transcript is always shown and can be edited.

## Roadmap

- **Next:** Firebase sign-in, cloud sync of history, a deployed backend for the APK.
- **Then:** more question categories (technical HR, group discussion), improved scoring, mock interview mode (five questions with a final report).
- **Later:** Hindi and Marathi prompts, iOS build, shareable score cards, batch dashboards for college placement cells.

## Team

1. **Frontend and UX:** onboarding, screens, states
2. **Mobile and audio:** recording, speech-to-text, notifications, offline storage
3. **Backend and scoring:** API, metrics engine, AI integration, database, documentation
=======
SpeakEdge is a mobile speaking coach for engineering and college students preparing for placement interviews. Students record answers to real interview questions, see a transcript, and get a 0 to 100 score on clarity, pace, and fluency, plus AI feedback and a sample improved answer. A 5minute daily drill and streak tracking keep practice consistent
>>>>>>> a9f8c4e97b87689237f39a81817c1073350123a8

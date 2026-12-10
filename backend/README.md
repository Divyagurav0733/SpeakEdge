# SpeakEdge API

Node.js + Express backend for the SpeakEdge app. It computes speaking metrics and calls the Anthropic API for feedback. The API key stays here and never goes into the mobile app.

## Run

    cd backend
    npm install
    cp .env.example .env        # then put your key in .env
    npm test                    # runs the metrics tests
    npm start                   # http://localhost:4000

Without ANTHROPIC_API_KEY the server still works and returns rule-based tips.

## Endpoints

- GET  /api/health
- POST /api/analyze          body: { question, transcript, durationSeconds, pauses[] }
- POST /api/feedback-rating  body: { helpful, note }

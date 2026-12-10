# SpeakEdge mobile app (Expo, Android APK)

Build from the BRD. Screens: Onboarding, Home (streak and daily drill), Practice (record, review, score, feedback), Progress (7-day trend and history), Settings (reminder, delete data).

## Run

Start the backend first (see ../backend/README.md), then:

    cd mobile
    npm install
    npx expo install --fix      # aligns package versions with Expo SDK 54
    npx expo run:android        # needs Android Studio + SDK; speech recognition needs a dev build, not Expo Go

Emulator reaches the backend at http://10.0.2.2:4000 (set in src/config.js). On a real phone, set API_BASE to your computer's LAN IP and keep the phone on the same Wi-Fi.

## Build an APK with EAS (no local Android SDK)

    npm install -g eas-cli
    eas login
    eas build:configure
    eas build -p android --profile preview

Add `"android": { "buildType": "apk" }` under a `preview` profile in eas.json. The backend must be reachable from the phone (deploy it, or use a tunnel), because API_BASE points to localhost otherwise.

## Notes and known gaps

- Pauses are approximated from gaps between speech-recogniser updates, not from exact audio timing.
- Speech-to-text uses the device recogniser (BRD option A). Option B (backend STT) is not built.
- Sign-in (Firebase Auth) is not included. The app runs in guest mode with on-device storage.
- Not included: mock interview mode, Hindi/Marathi, shareable score card, iOS testing.
- The code is JavaScript, not TypeScript as the BRD suggests. It can be converted with the TypeScript template later.

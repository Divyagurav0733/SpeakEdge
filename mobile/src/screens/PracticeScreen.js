import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Alert, Linking, ActivityIndicator } from 'react-native';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { QUESTIONS, CATEGORIES } from '../data/questions';
import { analyzeAnswer, sendRating } from '../lib/api';
import { addSession, dayKey } from '../lib/storage';
import { Button, Card, Chip } from '../components/ui';
import ScoreBreakdown from '../components/ScoreBreakdown';
import { colors } from '../theme';

const MAX_SECONDS = 60; // BRD F1.2: up to 60 seconds
const ALL = 'All';

export default function PracticeScreen({ navigation, route }) {
  const drill = route.params?.questions; // set when started from the daily drill
  const isDrill = Boolean(drill);
  const [category, setCategory] = useState(ALL);
  const pool = isDrill
    ? drill
    : category === ALL
      ? QUESTIONS
      : QUESTIONS.filter((q) => q.category === category);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle | listening | review | analyzing | done
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [micDenied, setMicDenied] = useState(false);
  const [result, setResult] = useState(null);
  const [rated, setRated] = useState(false);

  // Refs let the speech event handlers read the latest values.
  const listeningRef = useRef(false);
  const transcriptRef = useRef('');
  const lastChangeRef = useRef(0);
  const pausesRef = useRef([]);
  const startRef = useRef(0);
  const durationRef = useRef(0);

  const q = pool[Math.min(index, pool.length - 1)];
  const isLast = index >= pool.length - 1;

  useSpeechRecognitionEvent('result', (e) => {
    const t = e.results?.[0]?.transcript ?? '';
    if (t === transcriptRef.current) return;
    const now = Date.now();
    // Approximate pauses from gaps between recogniser updates (see README).
    if (lastChangeRef.current) {
      const gap = (now - lastChangeRef.current) / 1000;
      if (gap >= 1.5) pausesRef.current.push(gap);
    }
    lastChangeRef.current = now;
    transcriptRef.current = t;
    setTranscript(t);
  });

  useSpeechRecognitionEvent('error', (e) => {
    if (!listeningRef.current) return;
    setError(explainSpeechError(e.error));
    finishListening();
  });

  useSpeechRecognitionEvent('end', () => {
    if (listeningRef.current) finishListening();
  });

  // Auto-stop at 60 seconds.
  useEffect(() => {
    if (phase !== 'listening') return;
    const t = setTimeout(() => {
      if (listeningRef.current) finishListening();
    }, MAX_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [phase]);

  function finishListening() {
    listeningRef.current = false;
    try {
      ExpoSpeechRecognitionModule.stop();
    } catch {
      // Already stopped.
    }
    durationRef.current = (Date.now() - startRef.current) / 1000;
    setTranscript(transcriptRef.current);
    setPhase('review');
  }

  async function startListening() {
    setError('');
    setResult(null);
    setRated(false);
    try {
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) {
        setMicDenied(true);
        return;
      }
      setMicDenied(false);
      transcriptRef.current = '';
      setTranscript('');
      pausesRef.current = [];
      lastChangeRef.current = 0;
      durationRef.current = 0;
      startRef.current = Date.now();
      listeningRef.current = true;
      setPhase('listening');
      ExpoSpeechRecognitionModule.start({ lang: 'en-US', interimResults: true, continuous: true });
    } catch {
      listeningRef.current = false;
      setError('Speech recognition is not available on this device. You can type your answer instead.');
    }
  }

  function typeInstead() {
    setError('');
    setResult(null);
    durationRef.current = 0; // typed answers have no timing, so no pace score
    transcriptRef.current = '';
    setTranscript('');
    setPhase('review');
  }

  function recordAgain() {
    setError('');
    setPhase('idle');
  }

  async function analyze() {
    const text = transcript.trim();
    if (!text) {
      setError('Your answer is empty. Record again or type your answer.');
      return;
    }
    setError('');
    setPhase('analyzing');
    try {
      const data = await analyzeAnswer({
        question: q.text,
        transcript: text,
        durationSeconds: durationRef.current,
        pauses: pausesRef.current,
      });
      const session = {
        id: String(Date.now()),
        date: dayKey(),
        at: new Date().toISOString(),
        questionId: q.id,
        question: q.text,
        category: q.category,
        transcript: text,
        ...data.metrics,
        feedback: data.feedback,
      };
      await addSession(session);
      setResult(session);
      setPhase('done');
    } catch (e) {
      setError(e.message);
      setPhase('review');
    }
  }

  function rate(helpful) {
    sendRating({ helpful, note: `question: ${q.text}` });
    setRated(true);
  }

  function report() {
    sendRating({ helpful: false, note: `REPORT | ${q.text} | ${result?.transcript ?? ''}` });
    Alert.alert('Thanks', 'We have logged the problem.');
  }

  function nextQuestion() {
    if (isDrill && isLast) {
      Alert.alert('Drill complete', 'Nice work. Your streak has been updated.');
      navigation.navigate('Home');
      return;
    }
    setIndex((i) => (isDrill ? i + 1 : (i + 1) % pool.length));
    setPhase('idle');
    setResult(null);
    setTranscript('');
    setError('');
  }

  function chooseCategory(c) {
    setCategory(c);
    setIndex(0);
    setPhase('idle');
    setResult(null);
    setTranscript('');
    setError('');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ gap: 14, paddingBottom: 40 }}>
      {!isDrill && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
          {[ALL, ...CATEGORIES].map((c) => (
            <Chip key={c} label={c} selected={category === c} onPress={() => chooseCategory(c)} />
          ))}
        </ScrollView>
      )}

      <Card>
        <Text style={styles.muted}>
          {q.category} · Question {index + 1} of {pool.length}
        </Text>
        <Text style={styles.prompt}>{q.text}</Text>
        <Text style={styles.muted}>Aim for about 60 seconds.</Text>
      </Card>

      {phase === 'idle' && (
        <>
          {micDenied && (
            <Card>
              <Text style={styles.warn}>
                Microphone permission is off. SpeakEdge needs it to hear your answer. Turn it on in phone settings, or type your answer instead.
              </Text>
              <Button label="Open phone settings" variant="ghost" onPress={() => Linking.openSettings()} />
            </Card>
          )}
          <Button label="Start answering" onPress={startListening} />
          <Button label="Type my answer instead" variant="ghost" onPress={typeInstead} />
        </>
      )}

      {phase === 'listening' && (
        <>
          <Card>
            <Text style={styles.label}>Listening… tap Stop when you finish (max 60 s)</Text>
            <Text style={styles.transcript}>{transcript || 'Start speaking…'}</Text>
          </Card>
          <Button label="Stop" onPress={finishListening} />
        </>
      )}

      {phase === 'review' && (
        <>
          <Card>
            <Text style={styles.label}>Check your transcript</Text>
            <Text style={styles.muted}>Fix any mistakes before we score it.</Text>
            <TextInput
              multiline
              value={transcript}
              onChangeText={(t) => {
                transcriptRef.current = t;
                setTranscript(t);
              }}
              style={styles.input}
              placeholder="Your answer appears here, or type it."
              placeholderTextColor={colors.muted}
              accessibilityLabel="Your answer transcript"
            />
          </Card>
          {error ? <Text style={styles.warn}>{error}</Text> : null}
          <Button label="Analyse my answer" onPress={analyze} />
          <Button label="Record again" variant="ghost" onPress={recordAgain} />
        </>
      )}

      {phase === 'analyzing' && (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={styles.muted}>Analysing your answer…</Text>
        </Card>
      )}

      {phase === 'done' && result && (
        <>
          <ScoreBreakdown scores={result.scores} />

          <Card>
            <Text style={styles.label}>Your answer (transcript)</Text>
            <Text style={styles.transcript}>{result.transcript}</Text>
            <Text style={styles.muted}>
              Words: {result.wordCount}
              {result.wpm !== null ? ` · ${result.wpm} wpm` : ''} · Filler words: {result.fillerCount} · Long pauses: {result.longPauses}
            </Text>
          </Card>

          <Card>
            <Text style={styles.label}>Feedback</Text>
            {result.feedback.structure ? <Text style={styles.transcript}>{result.feedback.structure}</Text> : null}
            {result.feedback.tips.map((tip, i) => (
              <Text key={i} style={styles.transcript}>• {tip}</Text>
            ))}
            {result.feedback.sampleAnswer ? (
              <>
                <Text style={[styles.label, { marginTop: 8 }]}>Sample improved answer</Text>
                <Text style={styles.transcript}>{result.feedback.sampleAnswer}</Text>
              </>
            ) : null}
          </Card>

          <Card>
            <Text style={styles.label}>Was this feedback helpful?</Text>
            {rated ? (
              <Text style={styles.muted}>Thanks for your feedback.</Text>
            ) : (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><Button label="Yes" variant="ghost" onPress={() => rate(true)} /></View>
                <View style={{ flex: 1 }}><Button label="No" variant="ghost" onPress={() => rate(false)} /></View>
              </View>
            )}
            <Button label="Report a problem" variant="ghost" onPress={report} />
          </Card>

          <Button label={isDrill && isLast ? 'Finish drill' : 'Next question'} onPress={nextQuestion} />
        </>
      )}
    </ScrollView>
  );
}

function explainSpeechError(code) {
  switch (code) {
    case 'no-speech':
      return "We didn't hear anything. Try again in a quieter room, or type your answer.";
    case 'network':
      return 'Speech recognition needs an internet connection on this device. You can type your answer instead.';
    case 'not-allowed':
    case 'permission':
      return 'Microphone permission is off. Enable it in settings, or type your answer.';
    default:
      return 'Speech recognition stopped. Review and edit your transcript below.';
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  prompt: { color: colors.text, fontSize: 22, fontWeight: '700', lineHeight: 30 },
  label: { color: colors.text, fontSize: 16, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  transcript: { color: colors.text, fontSize: 16, lineHeight: 24 },
  warn: { color: colors.warn, fontSize: 15, lineHeight: 22 },
  input: {
    color: colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
});

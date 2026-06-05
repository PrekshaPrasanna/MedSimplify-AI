import { useMemo, useState } from "react";

export function useSpeechTools() {
  const [isListening, setIsListening] = useState(false);
  const hasRecognition = useMemo(
    () =>
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
    []
  );

  function speak(text) {
    if (!window.speechSynthesis || !text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function startListening(onResult) {
    const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognizer) return null;
    const recognition = new Recognizer();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    return recognition;
  }

  return { hasRecognition, isListening, speak, startListening };
}

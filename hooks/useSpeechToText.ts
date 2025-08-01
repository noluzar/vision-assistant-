import { useState, useCallback, useEffect, useRef } from 'react';

// Manual Type Definitions for Web Speech API to fix compilation errors.
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResult {
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  length: number;
  isFinal: boolean;
}
interface SpeechRecognitionResultList {
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
  length: number;
}
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  lang: string;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEvent) => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  start: () => void;
  stop: () => void;
}
interface SpeechRecognitionStatic {
  new (): SpeechRecognition;
}

interface CustomWindow extends Window {
  SpeechRecognition: SpeechRecognitionStatic;
  webkitSpeechRecognition: SpeechRecognitionStatic;
}
declare let window: CustomWindow;

const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const WAKE_WORDS = ["hey neo", "wake up neo", "hello neo", "hi neo"];

export const useSpeechToText = ({ onResult, onWake, onSleep }: { 
    onResult: (command: string) => void;
    onWake?: () => void;
    onSleep?: () => void;
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isAwake, setIsAwake] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const awakeTimeoutRef = useRef<number | null>(null);
  const isListeningRef = useRef(false);

  const goToSleep = useCallback(() => {
    if (awakeTimeoutRef.current) {
      clearTimeout(awakeTimeoutRef.current);
      awakeTimeoutRef.current = null;
    }
    setIsAwake(false);
    onSleep?.();
  }, [onSleep]);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    if (!SpeechRecognitionAPI) {
      console.warn("Speech Recognition API is not supported in this browser.");
      return;
    }
    
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.lang = 'en-US';
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map(result => result[0].transcript).join('').toLowerCase();
      const lastResult = event.results[event.results.length - 1];
      const isFinal = lastResult.isFinal;

      // If assistant is awake, the next final phrase is the command
      if (isAwake) {
        if (isFinal) {
          const command = lastResult[0].transcript.trim().toLowerCase();
          if (command) {
            onResult(command);
          }
          goToSleep();
        }
        return;
      }
      
      // If assistant is not awake, listen for a wake word
      const foundWakeWord = WAKE_WORDS.find(word => transcript.includes(word));

      if (foundWakeWord) {
        const commandPart = transcript.substring(transcript.indexOf(foundWakeWord) + foundWakeWord.length).trim();
        
        if (commandPart && isFinal) {
          // Case: "Hey Neo, do something"
          onResult(commandPart);
        } else if (!commandPart && isFinal) {
          // Case: "Hey Neo."
          setIsAwake(true);
          onWake?.();
          awakeTimeoutRef.current = window.setTimeout(goToSleep, 5000);
        }
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
          // On critical errors, turn off listening
          setIsListening(false);
          setIsAwake(false);
      }
    };

    recognition.onend = () => {
      if (isListeningRef.current) {
        // If it ends unexpectedly, restart it to maintain continuous listening
        console.log("Speech recognition service ended, restarting...");
        recognition.start();
      }
    };
    
    recognitionRef.current = recognition;

    return () => {
        recognition.stop();
    };
  }, [onResult, onWake, onSleep, goToSleep, isAwake]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Could not start speech recognition:", err);
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      goToSleep();
    }
  }, [isListening, goToSleep]);

  return { isListening, isAwake, startListening, stopListening };
};
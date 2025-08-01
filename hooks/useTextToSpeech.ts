
import { useState, useCallback, useEffect } from 'react';

export const useTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const speak = useCallback((text: string, onEnd?: () => void) => {
    // Check if SpeechSynthesis is supported
    if (!('speechSynthesis' in window)) {
      console.warn("Speech Synthesis not supported in this browser.");
      return;
    }
    
    const synth = window.speechSynthesis;

    if (synth.speaking) {
      synth.cancel();
    }
    
    if (text) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };
      utterance.onerror = (e) => {
        console.error("SpeechSynthesis Error", e);
        setIsSpeaking(false);
      };
      synth.speak(utterance);
    }
  }, []);

  const cancel = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  useEffect(() => {
    // Ensure speech is cancelled on component unmount
    return () => {
      cancel();
    };
  }, [cancel]);

  return { speak, cancel, isSpeaking };
};

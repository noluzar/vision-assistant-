import React, { useState, useRef, useCallback, useEffect } from 'react';
import { AppMode } from './types';
import { analyzeImage } from './services/geminiService';
import { useTextToSpeech } from './hooks/useTextToSpeech';
import { useSpeechToText } from './hooks/useSpeechToText';
import { SpinnerIcon, TextIcon, SceneIcon, SoundOnIcon, BackIcon, MicrophoneIcon, CameraIcon } from './components/Icons';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.ReadText);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string>('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const { speak, cancel, isSpeaking } = useTextToSpeech();

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setIsCameraOn(false);
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera(); 
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOn(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access the camera. Please check permissions and try again.");
      setIsCameraOn(false);
    }
  }, [stopCamera]);
  
  useEffect(() => {
    if (isCameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraOn]);

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsLoading(true);
    setAiResponse('');
    setError(null);
    cancel(); // Stop any previous speech

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if(context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(imageDataUrl);
    
        stopCamera();
    
        const prompt = mode === AppMode.ReadText
          ? "Read all text in this image, including small print. If there's no text, say 'No text found'."
          : "Describe this scene in detail for a visually impaired person. Focus on objects, layout, and any potential hazards.";
    
        const response = await analyzeImage(imageDataUrl, prompt);
        
        if (response.startsWith("I'm sorry, an error occurred:")) {
            setError(response);
            speak(response);
        } else {
            setAiResponse(response);
            speak(response);
        }
    } else {
        const errorMsg = "Failed to capture image due to a technical issue.";
        setError(errorMsg);
        speak(errorMsg);
    }
    
    setIsLoading(false);

  }, [mode, stopCamera, speak, cancel]);
  
  const handleReset = useCallback(() => {
    cancel();
    setCapturedImage(null);
    setAiResponse('');
    setError(null);
    startCamera();
  }, [cancel, startCamera]);

  const handleGoHome = useCallback(() => {
      cancel();
      stopCamera();
      setCapturedImage(null);
      setAiResponse('');
      setError(null);
  }, [cancel, stopCamera]);


  // --- Voice Command Logic ---
  const processCommand = useCallback((command: string) => {
    console.log(`Voice command received: "${command}"`);
    let feedback = "";

    // Context-sensitive commands
    if (!isCameraOn && !capturedImage) { // Initial View
        if (command.includes('start camera') || command.includes('open camera')) {
            startCamera();
            feedback = "Starting camera.";
        }
    } else if (isCameraOn) { // Camera View
        if (command.includes('capture') || command.includes('take picture') || command.includes('go')) {
            captureAndAnalyze();
            // Feedback is implicit in capture
        } else if (command.includes('go back') || command.includes('home') || command.includes('stop camera')) {
             handleGoHome();
             feedback = "Returning home.";
        } else if (command.includes('read text')) {
            setMode(AppMode.ReadText);
            feedback = "Read text mode.";
        } else if (command.includes('describe')) {
            setMode(AppMode.DescribeScene);
            feedback = "Describe scene mode.";
        }
    } else if (capturedImage) { // Result View
        if (command.includes('new scan') || command.includes('go back')) {
            handleReset();
            feedback = "Starting new scan.";
        } else if (command.includes('read again') || command.includes('speak')) {
            const textToSpeak = error || aiResponse;
            if (textToSpeak) {
                speak(textToSpeak);
                feedback = "Reading result aloud.";
            } else {
                feedback = "Nothing to read.";
            }
        }
    }
    
    if (feedback) {
        speak(feedback);
    }
  }, [isCameraOn, capturedImage, error, aiResponse, startCamera, captureAndAnalyze, handleReset, handleGoHome, speak, setMode]);

  const { isListening, isAwake, startListening, stopListening } = useSpeechToText({ onResult: processCommand });

  const handleVoiceToggle = () => {
    // This button now toggles the continuous "wake word" listening mode
    if (isListening) {
      stopListening();
      speak("Voice commands off.");
    } else {
      startListening();
      speak("Say Hey Neo, followed by your command.");
    }
  };
  // --- End Voice Command Logic ---


  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);
  
  const getFabInfo = () => {
    if (isAwake) {
      return {
        label: "Listening...",
        className: "bg-red-600 animate-pulse focus:ring-red-400",
        aria: "Assistant is listening for a command",
      };
    }
    if (isListening) {
      return {
        label: "Say 'Hey Neo'...",
        className: "bg-blue-600 animate-pulse-slow focus:ring-blue-400",
        aria: "Stop listening for wake word",
      };
    }
    return {
      label: "",
      className: "bg-indigo-600 hover:bg-indigo-500 focus:ring-indigo-400",
      aria: "Start voice commands",
    };
  };

  const fab = getFabInfo();

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-center">
          <SpinnerIcon className="h-24 w-24" />
          <p className="text-2xl font-semibold mt-6">Analyzing...</p>
          <p className="text-lg text-gray-400 mt-2">Please wait a moment.</p>
        </div>
      );
    }

    if (capturedImage) { // Result View
      return (
        <div className="flex flex-col h-full w-full max-w-2xl p-4">
          <div className="flex-grow overflow-y-auto bg-gray-800 rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-bold text-indigo-400 mb-3">{mode} Result</h2>
            <p className="text-2xl leading-relaxed text-gray-100 whitespace-pre-wrap">
              {error ? `Error: ${error}` : aiResponse}
            </p>
          </div>
          <div className="flex-shrink-0 grid grid-cols-2 gap-4 pt-4">
            <button
                onClick={handleReset}
                className="flex items-center justify-center gap-3 bg-gray-600 hover:bg-gray-500 text-white font-bold py-4 px-4 rounded-xl text-xl transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-white"
                aria-label="New Scan"
            >
                <BackIcon className="h-7 w-7" />
                New Scan
            </button>
            <button
              onClick={() => speak(error || aiResponse)}
              disabled={isSpeaking}
              className="flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-4 rounded-xl text-xl transition-colors disabled:bg-indigo-800 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-400"
              aria-label="Read result aloud"
            >
              <SoundOnIcon className="h-7 w-7" />
              {isSpeaking ? 'Speaking...' : 'Read Aloud'}
            </button>
          </div>
        </div>
      );
    }

    if (isCameraOn) { // Camera View
      return (
        <div className="relative h-full w-full flex flex-col">
          <video ref={videoRef} autoPlay playsInline className="absolute top-0 left-0 w-full h-full object-cover z-0" />
          <div className="relative z-10 flex flex-col justify-between h-full p-4 bg-gradient-to-t from-black/50 via-transparent to-black/50">
            <div className="flex justify-center gap-2">
              <button onClick={() => setMode(AppMode.ReadText)} className={`flex-1 font-semibold p-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${mode === AppMode.ReadText ? 'bg-indigo-600 text-white' : 'bg-gray-800 bg-opacity-70 text-gray-200'}`}>
                <TextIcon className="h-6 w-6" /> Read Text
              </button>
              <button onClick={() => setMode(AppMode.DescribeScene)} className={`flex-1 font-semibold p-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${mode === AppMode.DescribeScene ? 'bg-indigo-600 text-white' : 'bg-gray-800 bg-opacity-70 text-gray-200'}`}>
                <SceneIcon className="h-6 w-6" /> Describe
              </button>
            </div>
            
            <div className="flex justify-around items-center">
              <button onClick={handleGoHome} className="w-16 h-16 bg-gray-800 bg-opacity-70 rounded-full flex items-center justify-center" aria-label="Go back to home screen">
                  <BackIcon className="h-8 w-8 text-white"/>
              </button>
              <button onClick={captureAndAnalyze} className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl ring-4 ring-white ring-opacity-50 transition-transform active:scale-90" aria-label={`Capture to ${mode}`}>
                <div className="w-20 h-20 bg-white rounded-full border-4 border-gray-900"></div>
              </button>
              <div className="w-16 h-16" /> 
            </div>
          </div>
        </div>
      );
    }
    
    // Initial View
    return (
      <div className="flex flex-col items-center justify-center text-center p-4">
        <img
          src="https://storage.googleapis.com/fpl-assets/ai-assistant.png"
          alt="A friendly AI robot assistant"
          className="w-48 h-48 rounded-full object-cover mb-6 border-4 border-gray-700 shadow-2xl"
          aria-hidden="true"
        />
        <h1 className="text-4xl font-bold text-white mb-4">Vision Assistant</h1>
        <p className="text-lg text-gray-300 mb-8 max-w-md mx-auto">Your AI-powered eyes to read text and describe the world around you.</p>

        <div className="flex items-start justify-center gap-12 mt-8">
            <div className="flex flex-col items-center gap-3 w-32">
                <button 
                    onClick={startCamera} 
                    className="w-24 h-24 bg-indigo-600 hover:bg-indigo-500 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-400" 
                    aria-label="Start Camera"
                >
                    <CameraIcon className="h-12 w-12 text-white" />
                </button>
                <p className="font-semibold text-lg text-white">Start Camera</p>
            </div>
            <div className="flex flex-col items-center gap-3 w-32">
                <button
                  onClick={handleVoiceToggle}
                  className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform active:scale-90 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-900 ${fab.className}`}
                  aria-label={fab.aria}
                >
                  <MicrophoneIcon className="h-12 w-12 text-white" />
                </button>
                 <p className="font-semibold text-lg text-white text-center">
                    {isListening ? (isAwake ? "Listening" : "Wake Word On") : "Voice Control"}
                </p>
            </div>
        </div>

        {error && <p className="text-red-400 mt-6">{error}</p>}
      </div>
    );
  };

  return (
    <main className="h-screen w-screen bg-gray-900 text-white flex items-center justify-center overflow-hidden relative">
      <canvas ref={canvasRef} className="hidden" />
      {renderContent()}

      {/* Voice Command FAB for Camera and Result views */}
      {(isCameraOn || capturedImage) && (
        <div className="absolute bottom-6 right-6 z-50">
          <button
            onClick={handleVoiceToggle}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform active:scale-90 focus:outline-none focus:ring-4 focus:ring-offset-4 focus:ring-offset-gray-900 ${fab.className}`}
            aria-label={fab.aria}
          >
            <MicrophoneIcon className="h-10 w-10 text-white" />
          </button>
          {fab.label && (
            <div className="absolute bottom-full right-0 mb-3 px-3 py-1.5 bg-gray-700 text-white text-sm rounded-lg shadow-lg whitespace-nowrap">
              {fab.label}
            </div>
          )}
        </div>
      )}
    </main>
  );
};

export default App;
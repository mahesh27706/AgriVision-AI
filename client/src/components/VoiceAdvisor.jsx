import { Mic, Volume2, Globe, AlertCircle, Send, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import axios from 'axios';

function VoiceAdvisor() {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('english');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  const languages = [
    { code: 'english', name: 'English', flag: '🇬🇧' },
    { code: 'hindi', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'tamil', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'telugu', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'marathi', name: 'मराठी', flag: '🇮🇳' }
  ];

  const initializeSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Speech recognition not supported in your browser.');
      return null;
    }
    return new SpeechRecognition();
  };

  const handleVoiceInput = () => {
    setError(''); // Clear previous errors
    const recognition = initializeSpeechRecognition();
    if (!recognition) return;

    recognitionRef.current = recognition;
    
    const langMap = {
      english: 'en-US',
      hindi: 'hi-IN',
      tamil: 'ta-IN',
      telugu: 'te-IN',
      marathi: 'mr-IN'
    };
    recognition.lang = langMap[language] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError('');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (transcript.trim()) {
        setQuery(transcript);
        setError('');
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      const errorMessages = {
        'no-speech': 'No speech detected. Please speak clearly.',
        'audio-capture': 'No microphone found. Please check your audio input.',
        'network': 'Network error. Please try again.',
        'not-allowed': 'Microphone permission denied. Please enable it in browser settings.',
        'service-not-allowed': 'Speech recognition service is not allowed.'
      };
      setError(errorMessages[event.error] || 'Could not capture voice input. Please try again.');
    };

    try {
      recognition.start();
    } catch (err) {
      setError('Error starting voice recognition. Please try again.');
      setIsListening(false);
    }
  };

  const speakResponse = (text) => {
    if (!window.speechSynthesis) {
      setError('Text-to-speech not supported in your browser.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = {
      english: 'en-US',
      hindi: 'hi-IN',
      tamil: 'ta-IN',
      telugu: 'te-IN',
      marathi: 'mr-IN'
    };
    utterance.lang = langMap[language] || 'en-US';
    utterance.rate = 0.9;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setResponse('');
    setError('');

    try {
      // For demo, we'll use a simple advisory response
      const advisoryResponses = {
        irrigation: 'Water your crops early morning or late evening. Avoid midday watering to reduce evaporation.',
        disease: 'Check your crops regularly for signs of disease. Use our plant disease detector to identify issues early.',
        fertilizer: 'Apply fertilizer according to soil test recommendations. Split applications work better than single heavy doses.',
        pest: 'Monitor pests regularly. Use integrated pest management techniques to minimize pesticide use.',
        harvest: 'Harvest crops at the right maturity stage for best quality and yield. Check crop-specific harvesting guidelines.',
      };

      let responseText = 'How can I help you with your farm today? Ask about irrigation, diseases, fertilizers, pests, or harvesting.';

      // Simple keyword matching for demo
      const queryLower = query.toLowerCase();
      for (const [key, value] of Object.entries(advisoryResponses)) {
        if (queryLower.includes(key)) {
          responseText = value;
          break;
        }
      }

      setResponse(responseText);
      speakResponse(responseText);
    } catch (err) {
      setError('Could not process your request. Please try again.');
    }
  };

  return (
    <section className="rounded-xl border border-[#d9e4db] bg-white p-5 shadow-sm">
      <header className="mb-5 flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#1a5c38]">
          <Mic size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1a5c38]">Voice Assistant</p>
          <h2 className="font-heading text-2xl font-bold text-slate-950">Multilingual Advisory</h2>
        </div>
      </header>

      <div className="mb-5 space-y-4">
        {/* Language Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Select Language</label>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`rounded-lg border-2 px-3 py-2 text-xs font-bold transition ${
                  language === lang.code
                    ? 'border-[#1a5c38] bg-[#eaf5ed] text-[#1a5c38]'
                    : 'border-[#d9e4db] bg-white text-slate-700 hover:border-[#1a5c38]'
                }`}
              >
                <span className="mr-1">{lang.flag}</span>
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
            <div className="flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-700" />
              <span className="text-sm text-amber-900">{error}</span>
            </div>
          </div>
        )}

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about farming... or use voice input"
              className="min-h-11 flex-1 rounded-lg border border-[#d5e0d8] bg-white px-4 text-slate-950 outline-none focus:border-[#1a5c38] focus:ring-4 focus:ring-[#1a5c38]/10"
            />
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={isListening}
              className={`grid size-11 shrink-0 place-items-center rounded-lg transition ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-[#1a5c38] text-white hover:bg-[#134a2c]'
              }`}
              aria-label="Voice input"
            >
              {isListening ? <Loader2 className="animate-spin" size={18} /> : <Mic size={18} />}
            </button>
            <button
              type="submit"
              disabled={!query.trim()}
              className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#1a5c38] text-white transition hover:bg-[#134a2c] disabled:opacity-60"
              aria-label="Send"
            >
              <Send size={18} />
            </button>
          </div>
        </form>

        {/* Response */}
        {response && (
          <div className="rounded-lg border border-[#d9e4db] bg-[#fbfdfb] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe size={16} className="text-[#1a5c38]" />
                <span className="text-sm font-semibold text-[#1a5c38]">
                  {languages.find((l) => l.code === language)?.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => speakResponse(response)}
                disabled={isSpeaking}
                className="inline-flex items-center gap-1 rounded-lg bg-[#1a5c38] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#134a2c] disabled:opacity-60"
              >
                <Volume2 size={14} />
                {isSpeaking ? 'Playing...' : 'Listen'}
              </button>
            </div>
            <p className="text-sm leading-6 text-slate-700">{response}</p>
          </div>
        )}

        {/* Help Text */}
        {!response && (
          <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
            💡 Try asking: "How to irrigate?", "Disease prevention", "Fertilizer tips", "Pest management", or "When to harvest?"
          </div>
        )}
      </div>
    </section>
  );
}

export default VoiceAdvisor;

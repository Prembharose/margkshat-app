import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, Volume2, VolumeX, MessageSquare, Loader2, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types';

interface ChatbotSectionProps {
  onSendMessage: (messages: ChatMessage[]) => Promise<string>;
}

export default function ChatbotSection({ onSendMessage }: ChatbotSectionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Namaste! I am Margakshat's Intelligent Assistant. You can speak to me or type your questions about road complaints, OpenCV image filters, or our computerized YOLOv8 potholes scoring pipelines. How can I guide you today?",
      createdAt: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isAiResponding, setIsAiResponding] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isTTSActive, setIsTTSActive] = useState(true);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // HTML5 Web Speech Recognition
  const [recognition, setRecognition] = useState<any | null>(null);

  // Initialize browser speech recognition if supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsVoiceActive(true);
      };

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setInputText(transcript);
        setIsVoiceActive(false);
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error: ', e.error);
        setIsVoiceActive(false);
      };

      rec.onend = () => {
        setIsVoiceActive(false);
      };

      setRecognition(rec);
    }
  }, []);

  // Auto-scroll on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiResponding]);

  // Read aloud helper (HTML5 Web Speech Synthesis API)
  const speakText = (text: string) => {
    if (!isTTSActive || !window.speechSynthesis) return;

    // Stop current speaking
    window.speechSynthesis.cancel();

    // Clean markdown hashes and bold marks for clean reading
    const cleanText = text
      .replace(/[\#\*\_]/g, '')
      .replace(/\[.*\]/g, '')
      .slice(0, 300); // truncate for clean playback snippet length

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    // Choose a pleasant english voice if available
    const voices = window.speechSynthesis.getVoices();
    const premiumVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Natural') || v.lang.startsWith('en'));
    if (premiumVoice) utterance.voice = premiumVoice;

    window.speechSynthesis.speak(utterance);
  };

  const handleToggleVoice = () => {
    if (!recognition) {
      alert("Speech recognition isn't supported in this browser viewport environment. Feel free to type!");
      return;
    }

    if (isVoiceActive) {
      recognition.stop();
    } else {
      setInputText('');
      recognition.start();
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isAiResponding) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: inputText,
      createdAt: new Date().toISOString()
    };

    const updatedLogs = [...messages, userMsg];
    setMessages(updatedLogs);
    setInputText('');
    setIsAiResponding(true);

    try {
      const responseText = await onSendMessage(updatedLogs);
      
      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: responseText,
        createdAt: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMsg]);
      
      // Auto TTS readout
      speakText(responseText);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: "I met an index routing timeout while talking to the server. Feel free to tap our common FAQs in offline guidance!",
        createdAt: new Date().toISOString()
      }]);
    } finally {
      setIsAiResponding(false);
    }
  };

  // Preset queries to quickly guide users test the AI chatbot
  const quickFaqQueries = [
    "How does OpenCV preprocess road photos?",
    "Explain our YOLOv8 pothole detection coordinates",
    "Where should I report a damaged asphalt pavement?"
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 h-full flex flex-col" id="chatbot-assistance-panel">
      {/* Dynamic Header */}
      <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl shrink-0">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
              Smart Voice AI Assistant
              <Sparkles className="h-3 w-3 text-orange-500 animate-pulse" />
            </h3>
            <p className="text-xs text-slate-500 font-medium">Dual-channel speech, FAQ helper & engineering FAQ</p>
          </div>
        </div>

        {/* TTS Toggle Speaker icon button */}
        <button
          onClick={() => {
            const next = !isTTSActive;
            setIsTTSActive(next);
            if (!next && window.speechSynthesis) window.speechSynthesis.cancel();
          }}
          className={`p-2 rounded-full border transition-colors cursor-pointer ${
            isTTSActive
              ? 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100'
              : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
          }`}
          title={isTTSActive ? "Mute Bot Speech Readout" : "Enable Bot Speech Readout"}
          id="toggle-tts-speech"
        >
          {isTTSActive ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Messages viewport */}
      <div className="flex-1 min-h-[220px] max-h-[300px] overflow-y-auto mb-3 space-y-3 pr-1" id="chatbot-scroller">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed font-semibold ${
                  isUser
                    ? 'bg-slate-900 text-slate-50 rounded-br-none shadow-xs'
                    : 'bg-slate-100 border border-slate-200/60 text-slate-800 rounded-bl-none'
                }`}
              >
                {/* Clean inline paragraphs rendering */}
                <div className="whitespace-pre-wrap font-sans">
                  {m.text}
                </div>
                <div
                  className={`text-[9px] mt-1 text-right font-mono ${
                    isUser ? 'text-slate-450' : 'text-slate-500'
                  }`}
                >
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          );
        })}

        {isAiResponding && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-bl-none px-4 py-2.5 flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-550" />
              <span className="text-xs text-slate-500 font-mono font-bold">Margakshat AI is synthesizing...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick click FAQs list buttons */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {quickFaqQueries.map((faq, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setInputText(faq);
            }}
            className="text-[10px] bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-250 rounded-lg px-2.5 py-1 text-left line-clamp-1 truncate max-w-full cursor-pointer transition-all focus:scale-95 duration-150 font-bold"
          >
            💡 {faq}
          </button>
        ))}
      </div>

      {/* Visual soundwave listening indicator */}
      {isVoiceActive && (
        <div className="mb-3 p-2 bg-orange-50 rounded-xl border border-orange-150 flex items-center justify-between text-xs animate-pulse text-orange-750">
          <span className="flex items-center gap-1.5 font-bold font-mono">
            <div className="flex items-center gap-0.5 h-3">
              <div className="h-3 w-1 bg-orange-600 rounded-full animate-bounce [animation-delay:0.1s]" />
              <div className="h-2.5 w-1 bg-orange-600 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="h-3 w-1 bg-orange-600 rounded-full animate-bounce [animation-delay:0.3s]" />
              <div className="h-2 w-1 bg-orange-600 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
            Listening to your voice... Speak now!
          </span>
          <button
            type="button"
            onClick={handleToggleVoice}
            className="text-[10px] uppercase font-bold text-rose-605 hover:text-rose-700 underline cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Input container with Mic Trigger */}
      <form onSubmit={handleSend} className="flex gap-2 items-center">
        <button
          type="button"
          onClick={handleToggleVoice}
          className={`p-2.5 rounded-xl border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
            isVoiceActive
              ? 'bg-rose-100 border-rose-300 text-rose-700 animate-pulse scale-105'
              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
          }`}
          title="Mic - Speech To Text input"
          id="voice-mic-input-btn"
        >
          <Mic className="h-4 w-4" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isVoiceActive ? "Transcribing details..." : "Ask Margakshat AI about roadworks..."}
          className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-orange-500 bg-slate-50 font-bold"
          id="chat-text-input"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isAiResponding}
          className="p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs flex items-center justify-center transition-all disabled:opacity-45 cursor-pointer font-bold"
          id="chat-send-btn"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

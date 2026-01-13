import React, { useState, useRef, useEffect } from 'react';
import { Send, GraduationCap, Info, Settings, X, Check, Sparkles, BookOpen, FileQuestion, Lightbulb } from 'lucide-react';
import { Message } from './types';
import { sendMessageToGemini } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';

interface Language {
  code: string;
  name: string;
  native: string;
}

const LANGUAGES: Language[] = [
  { code: 'uz', name: "Uzbek", native: "O'zbek" },
  { code: 'kk', name: "Kazakh", native: "Қазақ" },
  { code: 'kaa', name: "Karakalpak", native: "Qaraqalpaqsha" },
  { code: 'ky', name: "Kyrgyz", native: "Кыргыз" },
  { code: 'tg', name: "Tajik", native: "Тоҷик" },
  { code: 'tk', name: "Turkmen", native: "Türkmen" },
  { code: 'tr', name: "Turkish", native: "Türkçe" },
  { code: 'az', name: "Azerbaijani", native: "Azərbaycan" },
  { code: 'ug', name: "Uyghur", native: "Uygur" },
  { code: 'en', name: "English", native: "English" },
  { code: 'ru', name: "Russian", native: "Русский" },
  { code: 'ar', name: "Arabic", native: "العربية" },
  { code: 'zh', name: "Chinese", native: "中文" },
  { code: 'es', name: "Spanish", native: "Español" },
  { code: 'fr', name: "French", native: "Français" },
  { code: 'de', name: "German", native: "Deutsch" },
  { code: 'hi', name: "Hindi", native: "हिन्दी" },
];

const QUICK_ACTIONS = [
  { label: "Sabaq islenbesi", icon: <BookOpen size={16} />, prompt: "Maған sabaq islenbesin (konspekt) tayarlap ber." },
  { label: "Test dúziw", icon: <FileQuestion size={16} />, prompt: "Oqıwshılar ushın 5 dana test quramastırıp ber." },
  { label: "Túsindirip ber", icon: <Lightbulb size={16} />, prompt: "Bul taqırıptı ápiwayı tilde túsindirip ber: " },
  { label: "Faktler", icon: <Sparkles size={16} />, prompt: "Qızıqlı faktler aytıp ber." },
];

const App: React.FC = () => {
  // Karakalpak is index 2
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(LANGUAGES[2]);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'bot',
      content: `👋 Assalawma aleykum! \nМен **ustaz.ai** man.\nSabaq tayarlaw, túsindiriw hám test dúziwde járdem beremen.`
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (text: string = inputText) => {
    if (!text.trim() || isLoading) return;

    const userText = text.trim();
    setInputText('');

    // Add user message
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userText
    };

    setMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const responseText = await sendMessageToGemini(userText, selectedLanguage.name);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: responseText
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: 'Texnikalıq qátelik júz berdi. Iltimas, qaytadan kóriń.'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const toggleSettings = () => {
    setIsSettingsOpen(!isSettingsOpen);
  };

  const selectLanguage = (lang: Language) => {
    setSelectedLanguage(lang);
    setIsSettingsOpen(false);
  };

  const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
    if (action.label === "Túsindirip ber") {
      setInputText(action.prompt);
      inputRef.current?.focus();
    } else {
      handleSend(action.prompt);
    }
  };

  return (
    <div className="w-full h-full md:w-[95%] md:max-w-[420px] md:h-[95vh] bg-[#f8fafc] md:rounded-[24px] flex flex-col overflow-hidden shadow-2xl relative font-sans">
      
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] text-white flex items-center justify-between shadow-lg z-10">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm border border-white/10">
              <GraduationCap size={22} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none tracking-tight">ustaz.ai</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
              <p className="text-[11px] font-medium text-indigo-50 opacity-90 uppercase tracking-wide">
                {selectedLanguage.native}
              </p>
            </div>
          </div>
        </div>
        <button 
          onClick={toggleSettings}
          className="p-2.5 rounded-full hover:bg-white/20 transition-all active:scale-95 focus:outline-none"
        >
          <Settings size={22} />
        </button>
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white shadow-sm">
            <h2 className="font-bold text-xl text-gray-800">Tilni tańlań</h2>
            <button 
              onClick={toggleSettings}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 scrollbar-hide">
            <div className="grid grid-cols-1 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => selectLanguage(lang)}
                  className={`flex items-center justify-between p-4 rounded-xl transition-all border ${
                    selectedLanguage.code === lang.code
                      ? 'bg-indigo-50 text-indigo-600 font-bold border-indigo-200 shadow-sm'
                      : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg w-8 text-center">{lang.code.toUpperCase()}</span>
                    <span className="text-base">{lang.native}</span>
                  </div>
                  {selectedLanguage.code === lang.code && <Check size={20} className="text-indigo-600" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 p-4 overflow-y-auto bg-[#f1f5f9] scrollbar-hide relative flex flex-col">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        
        {isLoading && (
          <div className="flex justify-start mb-4 ml-1">
             <div className="bg-white text-gray-500 px-4 py-3 rounded-2xl rounded-tl-none text-sm flex items-center gap-2 shadow-sm border border-gray-100">
                <span className="animate-bounce delay-75">●</span>
                <span className="animate-bounce delay-150">●</span>
                <span className="animate-bounce delay-300">●</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions (Floating above input) */}
      <div className="bg-white border-t border-gray-100 px-4 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {QUICK_ACTIONS.map((action, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickAction(action)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold whitespace-nowrap hover:bg-indigo-100 transition-colors border border-indigo-100"
            >
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>

        {/* Input Area */}
        <div className="flex gap-2 mt-1">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Sorawıńızdı jazıń..."
            className="flex-1 p-3.5 rounded-2xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all text-sm placeholder:text-gray-400"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !inputText.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white p-3.5 rounded-2xl transition-all flex items-center justify-center shadow-lg shadow-indigo-200 disabled:shadow-none active:scale-95"
          >
            <Send size={20} className={isLoading ? "opacity-0" : "opacity-100"} />
            {isLoading && <div className="absolute w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />}
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="text-[10px] text-center py-2 text-gray-400 flex justify-center items-center gap-1 bg-white">
        <Info size={10} />
        <span>ustaz.ai | ibadullaev</span>
      </div>
    </div>
  );
};

export default App;
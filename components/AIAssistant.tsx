
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, TrendingUp, ShieldCheck, Clock } from 'lucide-react';
import { getGeminiAssistant } from '../services/gemini';
import { Entry, Expense, PersonalExpense, Profile, Goals } from '../types';

interface Props {
  userData: {
    profile: Profile;
    entries: Entry[];
    expenses: Expense[];
    personalExpenses: PersonalExpense[];
    goals: Goals;
  };
}

export const AIAssistant: React.FC<Props> = ({ userData }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { 
      role: 'model', 
      text: `Fala, ${userData.profile.name}! 👋\n\nAnalisei seu perfil em ${userData.profile.city}.\n\nSeu custo de vida fixo é R$ ${(userData.personalExpenses.reduce((a,b)=>a+b.value,0)).toFixed(2)}. Sua meta vital diária é R$ ${(userData.personalExpenses.reduce((a,b)=>a+b.value,0)/24).toFixed(2)}.\n\nComo posso ajudar hoje?` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    { text: "Tô no lucro ou prejuízo?", icon: <TrendingUp size={14}/> },
    { text: "Como montar minha reserva?", icon: <ShieldCheck size={14}/> },
    { text: "Melhor horário pra rodar?", icon: <Clock size={14}/> },
    { text: "Custo por KM atual?", icon: <Sparkles size={14}/> },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (textOverride?: string) => {
    const messageToSend = textOverride || input;
    if (!messageToSend.trim() || isLoading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: messageToSend }]);
    setIsLoading(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));
    history.push({ role: 'user', parts: [{ text: messageToSend }] });

    const aiResponse = await getGeminiAssistant(history, userData);
    
    setMessages(prev => [...prev, { role: 'model', text: aiResponse }]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/40 border border-slate-800 rounded-3xl md:rounded-[2.5rem] overflow-hidden backdrop-blur-xl shadow-2xl">
      {/* Header */}
      <div className="px-4 md:px-8 py-3 md:py-5 border-b border-slate-800 bg-slate-900/95 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl shadow-lg">
            <Bot size={18} className="text-white md:w-5 md:h-5" />
          </div>
          <div>
            <h2 className="font-bold text-xs md:text-lg text-slate-100 tracking-tight leading-none mb-1">IA DriveLucro</h2>
            <div className="flex items-center text-[7px] md:text-[9px] text-emerald-400 font-black uppercase tracking-[0.1em]">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5 animate-pulse"></span>
              Consultoria Ativa
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 px-2 py-1 bg-slate-800/50 rounded-lg border border-slate-700/50">
           <Sparkles className="text-amber-400" size={12} />
           <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Ativo</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-6 md:px-12 md:py-10 space-y-8 md:space-y-12 custom-scrollbar bg-slate-950/20">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex items-start space-x-2 md:space-x-5 ${m.role === 'user' ? 'flex-row-reverse space-x-reverse max-w-[92%] md:max-w-[85%]' : 'max-w-[98%]'}`}>
              <div className={`shrink-0 w-7 h-7 md:w-12 md:h-12 rounded-lg md:rounded-2xl flex items-center justify-center shadow-lg border ${m.role === 'user' ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-800 border-slate-700'}`}>
                {m.role === 'user' ? <User size={14} className="text-white md:w-6 md:h-6"/> : <Bot size={14} className="text-indigo-400 md:w-6 md:h-6"/>}
              </div>
              <div className={`p-4 md:p-8 rounded-2xl md:rounded-[2.2rem] text-sm md:text-xl leading-relaxed md:leading-[1.7] whitespace-pre-wrap shadow-xl ${
                m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-800/80 text-slate-100 rounded-tl-none border border-slate-700/40 backdrop-blur-md'
              }`}>
                {m.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start items-start space-x-2 md:space-x-5">
             <div className="w-7 h-7 md:w-12 md:h-12 rounded-lg md:rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                <Bot size={14} className="text-indigo-400 md:w-6 md:h-6"/>
             </div>
             <div className="bg-slate-800/40 p-5 rounded-2xl md:rounded-[2.2rem] rounded-tl-none border border-slate-700/30">
                <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-.5s]"></div>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 md:p-8 border-t border-slate-800 bg-slate-900/98 space-y-4 shrink-0">
        <div className="flex overflow-x-auto pb-1 space-x-2 md:space-x-4 no-scrollbar max-w-4xl mx-auto">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(s.text)}
              className="flex items-center space-x-2 shrink-0 bg-slate-800 hover:bg-indigo-600 border border-slate-700 px-3 py-1.5 md:px-6 md:py-3 rounded-lg md:rounded-2xl text-[8px] md:text-[11px] font-black text-slate-300 hover:text-white transition-all whitespace-nowrap uppercase tracking-widest shadow-lg"
            >
              {s.icon}
              <span>{s.text}</span>
            </button>
          ))}
        </div>

        <div className="relative group max-w-4xl mx-auto w-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Dúvidas financeiras..."
            className="w-full bg-slate-950 border border-slate-800 group-focus-within:border-indigo-500 rounded-xl md:rounded-[1.8rem] py-3 md:py-6 px-4 md:px-10 pr-14 md:pr-24 text-xs md:text-xl font-medium focus:outline-none transition-all shadow-inner placeholder:text-slate-700"
          />
          <button 
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="absolute right-1.5 md:right-4 top-1/2 -translate-y-1/2 w-9 h-9 md:w-14 md:h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg md:rounded-2xl flex items-center justify-center transition-all transform active:scale-90 disabled:opacity-30 shadow-lg shadow-indigo-600/30"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin md:w-6 md:h-6" /> : <Send size={16} className="md:w-6 md:h-6" />}
          </button>
        </div>
        <p className="hidden md:block text-[8px] text-center text-slate-600 font-black uppercase tracking-[0.4em]">Estratégia baseada em dados reais</p>
      </div>
    </div>
  );
};

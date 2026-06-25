import React, { useState, useRef, useEffect } from 'react';
import api from '../api';
import { Send, Bot, User, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const Chatbot: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hello! I'm your AI Health Assistant. How can I help you today?", sender: 'bot', timestamp: new Date() }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = { text: input, sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.post('/chatbot', { message: input });
      const botMsg: Message = { text: response.data.reply, sender: 'bot', timestamp: new Date() };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const botMsg: Message = { text: "I'm having trouble connecting. Please try again later.", sender: 'bot', timestamp: new Date() };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ text: "Hello! I'm your AI Health Assistant. How can I help you today?", sender: 'bot', timestamp: new Date() }]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-10rem)]">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-medical to-medical-dark p-6 text-white flex justify-between items-center shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-white/20 rounded-xl mr-4 backdrop-blur-sm">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-bold text-xl">Health Assistant</h2>
              <div className="flex items-center text-xs opacity-80">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                Online | Rule-based AI
              </div>
            </div>
          </div>
          <button 
            onClick={clearChat}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-slate-50">
          <AnimatePresence>
            {messages.map((msg, index) => (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                key={index}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                    msg.sender === 'user' ? 'bg-medical ml-3' : 'bg-white shadow-sm mr-3 border border-gray-100'
                  }`}>
                    {msg.sender === 'user' ? <User className="h-6 w-6 text-white" /> : <Bot className="h-6 w-6 text-medical" />}
                  </div>
                  <div className={`p-4 rounded-2xl shadow-sm text-sm ${
                    msg.sender === 'user' 
                      ? 'bg-medical text-white rounded-tr-none' 
                      : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                  }`}>
                    <p className="leading-relaxed">{msg.text}</p>
                    <p className={`text-[10px] mt-2 opacity-50 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex space-x-1">
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-gray-100">
          <form onSubmit={handleSend} className="flex gap-4">
            <input
              type="text"
              placeholder="Ask about symptoms, fever, diet, etc..."
              className="flex-1 bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-medical transition-all text-sm"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-medical hover:bg-medical-dark text-white p-4 rounded-2xl shadow-lg shadow-indigo-100 transition-all transform active:scale-95 disabled:opacity-50"
            >
              <Send className="h-6 w-6" />
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Fever tips', 'Common cold', 'Healthy diet', 'Mental health'].map(chip => (
              <button
                key={chip}
                onClick={() => setInput(chip)}
                className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-3 py-1 rounded-full hover:bg-indigo-50 hover:text-medical transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;

import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, Send, X, Loader2, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

interface Place {
  id: string;
  name: string;
  province: string;
  category: string;
  description: string;
}

interface Message {
  id: string;
  text?: string;
  places?: Place[];
  isBot: boolean;
  timestamp: Date;
}

export const AIChatWidget = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: '1',
          text: 'مرحباً! أنا EGYGO , مرشدتك السياحية. كيف يمكنني مساعدتك في استكشاف جميع محافظات مصر',
          isBot: true,
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, messages.length]);

  const handleSend = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/chat`, {
        message: inputMessage,
      });

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        isBot: true,
        timestamp: new Date(),
      };

      if (response.data.type === 'places') {
        botMessage.places = response.data.content;
      } else {
        botMessage.text = response.data.content || 'لا توجد معلومات متاحة حالياً عن هذا السؤال.';
      }

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('[AIChatWidget] Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'حدث خطأ في الاتصال بخدمة الدردشة.',
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110"
          title="دردش مع نفرتيتي"
        >
          <MessageCircle className="w-8 h-8" />
        </button>
      )}

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-bold text-lg">
                N
              </div>
              <div>
                <h3 className="font-bold text-lg">EGYGO</h3>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-300" />
                  <span>متاح</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}
              >
                {msg.isBot && msg.places ? (
                  <div className="max-w-[90%] space-y-2" dir="rtl">
                    {msg.places.map((place) => (
                      <div
                        key={place.id}
                        className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 mb-1">{place.name}</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                              <MapPin className="w-4 h-4" />
                              <span>{place.province}</span>
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full text-xs">
                                {place.category === 'hotels' ? 'فندق' : 
                                 place.category === 'archaeological' ? 'أثري' : 
                                 place.category === 'entertainment' ? 'ترفيهي' : 'فعالية'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 mb-3">{place.description}</p>
                            <button
                              onClick={() => {
                                navigate(`/places/${place.id}`);
                                setIsOpen(false);
                              }}
                              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all text-sm font-medium"
                            >
                              عرض المكان
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    <span className="text-xs text-gray-400 block mt-2">
                      {msg.timestamp.toLocaleTimeString('ar-EG', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ) : (
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                      msg.isBot
                        ? 'bg-white border border-gray-200 text-gray-900'
                        : 'bg-amber-500 text-white'
                    }`}
                    dir="rtl"
                  >
                    <p className="text-sm break-words whitespace-pre-wrap">{msg.text}</p>
                    <span
                      className={`text-xs ${
                        msg.isBot ? 'text-gray-400' : 'text-amber-100'
                      } block mt-1`}
                    >
                      {msg.timestamp.toLocaleTimeString('ar-EG', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-2">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="flex gap-2">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="اكتب رسالتك..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                rows={2}
                disabled={loading}
                dir="rtl"
              />
              <button
                onClick={handleSend}
                disabled={!inputMessage.trim() || loading}
                className="px-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              مدعوم بالذكاء الاصطناعي - نفرتيتي
            </p>
          </div>
        </div>
      )}
    </>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { Send, Menu, MessageSquarePlus, Sparkles, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Message } from './types';
import { sendMessageToGemini } from './services/geminiService';
import MessageBubble from './components/MessageBubble';

const INITIAL_MESSAGE: Message = {
  id: 'init-1',
  role: 'model',
  content: `Olá! 👋 Eu sou o **ZapWriter AI**. \n\nMe diga sobre o que você quer escrever (uma promoção, um aviso, um convite...), e eu criarei um texto formatado com negrito, itálico e emojis, prontinho para você copiar e colar no WhatsApp! \n\n**O que vamos criar hoje?**`,
  timestamp: new Date(),
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [inputText]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setError(null);

    // Create a placeholder for the bot message that we will stream into
    const botMessageId = uuidv4();
    const botMessagePlaceholder: Message = {
      id: botMessageId,
      role: 'model',
      content: '', // Start empty
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMessagePlaceholder]);

    try {
      await sendMessageToGemini(userMessage.content, (streamedText) => {
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === botMessageId ? { ...msg, content: streamedText } : msg
          )
        );
      });
    } catch (err) {
      console.error(err);
      setError("Não foi possível conectar ao assistente. Verifique sua chave API.");
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === botMessageId ? { ...msg, isError: true, content: "Erro ao processar mensagem." } : msg
        )
      );
    } finally {
      setIsLoading(false);
      // Refocus input for speed
      setTimeout(() => {
        if(textareaRef.current) textareaRef.current.focus();
      }, 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleReset = () => {
    if (window.confirm("Deseja limpar a conversa e começar de novo?")) {
      setMessages([INITIAL_MESSAGE]);
      setError(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#efeae2] relative">
      {/* Background Pattern Overlay (Optional visual touch for WhatsApp vibe) */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none z-0" 
           style={{
             backgroundImage: `url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")`,
             backgroundRepeat: 'repeat',
             backgroundSize: '400px'
           }}
      ></div>

      {/* Header */}
      <header className="bg-whatsapp-dark text-white p-4 shadow-md z-10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Sparkles size={20} className="text-whatsapp-light" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">ZapWriter AI</h1>
            <p className="text-xs text-white/80">Formatador Inteligente</p>
          </div>
        </div>
        <button 
          onClick={handleReset}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
          title="Nova Conversa"
        >
          <MessageSquarePlus size={24} />
        </button>
      </header>

      {/* API Key Missing Alert */}
      {!process.env.API_KEY && (
        <div className="bg-red-500 text-white px-4 py-2 text-center text-sm z-20 flex items-center justify-center gap-2">
           <AlertCircle size={16} />
           <span>ERRO: API_KEY não encontrada no ambiente. Configure para usar.</span>
        </div>
      )}

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 z-10 scroll-smooth">
        <div className="max-w-3xl mx-auto flex flex-col justify-end min-h-0">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start w-full mb-6">
               <div className="bg-white px-4 py-3 rounded-lg rounded-tl-none shadow-sm flex items-center gap-2">
                 <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                 <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-whatsapp-sidebar p-3 md:p-4 z-10 shrink-0 border-t border-gray-200">
        <div className="max-w-3xl mx-auto flex items-end gap-2 md:gap-4">
          <div className="flex-1 bg-white rounded-2xl flex items-end border border-gray-200 focus-within:ring-2 focus-within:ring-whatsapp focus-within:border-transparent transition-all overflow-hidden shadow-sm">
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Descreva a mensagem (ex: Promoção de pizza 2x1 para sexta-feira...)"
              className="w-full max-h-[150px] py-3 px-4 outline-none resize-none text-gray-700 placeholder-gray-400 bg-transparent leading-relaxed"
              rows={1}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            className={`p-3 rounded-full flex-shrink-0 transition-all transform hover:scale-105 active:scale-95 ${
              !inputText.trim() || isLoading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-whatsapp text-white shadow-lg hover:bg-whatsapp-dark'
            }`}
          >
            <Send size={20} className={isLoading ? 'opacity-0' : 'ml-0.5'} /> 
            {/* Simple spinner overlay if desired, but button disabling is usually enough */}
          </button>
        </div>
        <div className="max-w-3xl mx-auto text-center mt-2">
            <p className="text-[10px] text-gray-400">
                A IA pode cometer erros. Revise o texto antes de enviar.
            </p>
        </div>
      </footer>
    </div>
  );
};

export default App;

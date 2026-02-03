import React from 'react';
import { Message } from '../types';
import { Bot, User } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isModel = message.role === 'model';

  return (
    <div className={`flex w-full mb-6 ${isModel ? 'justify-start' : 'justify-end'}`}>
      <div 
        className={`flex max-w-[90%] md:max-w-[75%] lg:max-w-[60%] ${
          isModel ? 'flex-row' : 'flex-row-reverse'
        } gap-3`}
      >
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
            isModel ? 'bg-whatsapp text-white' : 'bg-gray-300 text-gray-600'
        }`}>
          {isModel ? <Bot size={18} /> : <User size={18} />}
        </div>

        {/* Bubble */}
        <div
          className={`relative px-4 py-3 shadow-md rounded-lg ${
            isModel 
              ? 'bg-white rounded-tl-none text-gray-800' 
              : 'bg-whatsapp-outgoing rounded-tr-none text-gray-800'
          }`}
        >
          {message.isError ? (
            <div className="text-red-500">
              Ocorreu um erro ao gerar a mensagem. Por favor, tente novamente.
            </div>
          ) : (
            <div className="text-sm md:text-base">
                {isModel ? (
                    <MarkdownRenderer content={message.content} />
                ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                )}
            </div>
          )}
          
          <div className={`text-[10px] mt-1 ${isModel ? 'text-gray-400' : 'text-gray-500 text-right'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;

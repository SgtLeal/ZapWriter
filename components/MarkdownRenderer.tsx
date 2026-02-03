import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  
  const CopyButton = ({ text }: { text: string }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 flex items-center gap-1.5 px-3 py-1.5 bg-whatsapp-dark text-white rounded text-xs font-medium hover:bg-opacity-90 transition-all z-10 shadow-sm"
        title="Copiar texto formatado para WhatsApp"
      >
        {copied ? (
          <>
            <Check size={14} />
            <span>Copiado!</span>
          </>
        ) : (
          <>
            <Copy size={14} />
            <span>Copiar para WhatsApp</span>
          </>
        )}
      </button>
    );
  };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        // Override code block rendering to add copy button and styling
        code({ node, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const isInline = !match && !String(children).includes('\n');
          
          if (isInline) {
            return (
              <code className="bg-black/10 rounded px-1 py-0.5 text-sm font-mono" {...props}>
                {children}
              </code>
            );
          }

          // This handles the ```block```
          const textContent = String(children).replace(/\n$/, '');

          return (
            <div className="relative my-4 group">
              <div className="bg-whatsapp-bg border-l-4 border-whatsapp-dark p-4 rounded-r shadow-sm overflow-x-auto">
                <CopyButton text={textContent} />
                <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800 pt-6 pb-2">
                  {/* We render children directly to preserve formatting chars like * _ ~ */}
                  {children}
                </pre>
              </div>
              <div className="text-[10px] text-gray-400 mt-1 text-right italic">
                Pronto para colar no WhatsApp
              </div>
            </div>
          );
        },
        // Styling standard elements to look nice inside the bubble
        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
        ul: ({ children }) => <ul className="list-disc ml-4 mb-2">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal ml-4 mb-2">{children}</ol>,
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

export default MarkdownRenderer;

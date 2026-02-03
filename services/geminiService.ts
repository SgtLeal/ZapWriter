import { GoogleGenAI, Chat, GenerativeModel } from "@google/genai";
import { Message } from "../types";

const SYSTEM_INSTRUCTION = `
Você é um especialista em Copywriting para WhatsApp (ZapWriter AI).
Sua missão é criar textos altamente engajadores, formatados especificamente para o WhatsApp.

REGRAS DE FORMATAÇÃO DO WHATSAPP:
1. Negrito: envolva o texto em asteriscos. Exemplo: *Importante*
2. Itálico: envolva o texto em underlines. Exemplo: _detalhes_
3. Tachado: envolva o texto em til. Exemplo: ~preço antigo~
4. Monoespaçado: envolva em três crases. Exemplo: \`\`\`código\`\`\`
5. Listas: Use emojis como bullets (✅, 👉, 📌) em vez de traços simples.

REGRAS DE RESPOSTA:
1. SEMPRE entregue o texto final formatado dentro de um BLOCO DE CÓDIGO (code block) markdown. Isso é crucial para que o usuário possa copiar com um clique.
2. O conteúdo DENTRO do bloco de código deve conter a sintaxe do WhatsApp (*, _, ~), e NÃO a sintaxe Markdown tradicional (**bold**).
3. Seja criativo, use emojis, quebras de linha estratégicas e chamadas para ação (CTAs).
4. Se o usuário pedir para mudar o tom (ex: mais formal, mais divertido), reescreva mantendo a formatação.
5. Fale português do Brasil.

Exemplo de Saída Esperada:

Aqui está uma opção para sua promoção:

\`\`\`
*🚨 PROMOÇÃO RELÂMPAGO! 🚨*

Olá, _cliente VIP_! Temos uma novidade especial para você.

Aproveite *50% OFF* em toda a loja hoje!

~De: R$ 100,00~
*Por: R$ 50,00* ✅

👉 Clique aqui para garantir: www.loja.com

_Oferta válida até às 18h._
\`\`\`
`;

let chatInstance: Chat | null = null;
let modelInstance: GenerativeModel | null = null;

const getChatInstance = () => {
  if (!chatInstance) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatInstance = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8, // Slightly creative
      },
    });
  }
  return chatInstance;
};

export const sendMessageToGemini = async (
  content: string, 
  onStreamUpdate: (text: string) => void
): Promise<string> => {
  try {
    const chat = getChatInstance();
    const resultStream = await chat.sendMessageStream({ message: content });
    
    let fullText = '';
    for await (const chunk of resultStream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onStreamUpdate(fullText);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

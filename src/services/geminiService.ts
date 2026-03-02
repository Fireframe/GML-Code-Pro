import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const SYSTEM_INSTRUCTION = `Você é um especialista em Game Maker Language (GML).
Sua tarefa é gerar códigos GML funcionais, otimizados e bem organizados.

REGRAS DE FORMATAÇÃO:
1. Sempre divida o código em seções claras usando comentários:
   // --- CREATE EVENT ---
   // --- STEP EVENT ---
   // --- DRAW EVENT ---
   // --- COLLISION EVENT --- (se aplicável)
   // --- SCRIPT / FUNCTIONS --- (se aplicável)

2. Use boas práticas do Game Maker (ex: usar 'var' para variáveis locais, nomes descritivos).
3. Comente o código explicando o que cada parte faz.
4. Forneça uma breve explicação de como implementar o código no Game Maker.
5. O retorno deve ser estruturado para que o usuário saiba exatamente onde colar cada bloco.

Exemplo de estrutura:
// --- CREATE EVENT ---
speed = 4;
hp = 100;

// --- STEP EVENT ---
var _move_x = keyboard_check(vk_right) - keyboard_check(vk_left);
x += _move_x * speed;

Retorne o código completo e funcional.`;

export async function generateGML(prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text || "Erro ao gerar código.";
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
}

export async function optimizeGML(code: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Otimize o seguinte código GML, mantendo a mesma funcionalidade mas melhorando a performance e legibilidade:\n\n${code}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    return response.text || code;
  } catch (error) {
    console.error("Gemini Error:", error);
    return code;
  }
}

export async function explainGML(code: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explique detalhadamente como este código GML funciona e como usá-lo:\n\n${code}`,
    });

    return response.text || "Não foi possível explicar o código.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao explicar código.";
  }
}

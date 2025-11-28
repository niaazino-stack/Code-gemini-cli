import { GoogleGenAI, Tool } from "@google/genai";
import { AppConfig, Message, Role, GeneratedFile } from "../types";

// Helper to clean Markdown code blocks to raw content
const extractCodeBlock = (text: string): GeneratedFile | null => {
  const htmlMatch = text.match(/```html([\s\S]*?)```/);
  if (htmlMatch) {
    return { filename: 'preview.html', language: 'html', content: htmlMatch[1].trim() };
  }
  const tsxMatch = text.match(/```tsx([\s\S]*?)```/);
  if (tsxMatch) {
    return { filename: 'App.tsx', language: 'tsx', content: tsxMatch[1].trim() };
  }
  const jsMatch = text.match(/```javascript([\s\S]*?)```/) || text.match(/```js([\s\S]*?)```/);
  if (jsMatch) {
     return { filename: 'script.js', language: 'javascript', content: jsMatch[1].trim() };
  }
  return null;
};

export class GeminiService {
  private ai: GoogleGenAI;
  
  constructor() {
    // In a real CLI/Server context, this might be proxied. 
    // Here we use the env var as per instructions.
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async sendMessage(
    history: Message[], 
    newMessage: string, 
    config: AppConfig
  ): Promise<{ text: string, generatedFile: GeneratedFile | null, groundingSources?: any[] }> {
    
    // Select model based on complexity and config
    let modelName = 'gemini-2.5-flash-lite'; // Default fast
    
    if (config.thinkingMode) {
      modelName = 'gemini-3-pro-preview';
    } else if (config.useSearch) {
      modelName = 'gemini-2.5-flash';
    } else {
        // Default to a balanced model if not thinking
        modelName = 'gemini-2.5-flash';
    }

    const tools: Tool[] = [];
    if (config.useSearch) {
      tools.push({ googleSearch: {} });
    }

    // Prepare system instruction
    const systemInstruction = `
      You are an expert Full Stack AI Agent integrated into a VS Code-like environment.
      Your capabilities:
      1. You can write comprehensive HTML/CSS/JS or React code.
      2. When asked to build a UI, ALWAYS return the full, working code inside a single markdown code block (preferably HTML for simple previews, or TSX if requested).
      3. If building a web page, include internal CSS within <style> tags and scripts within <script> tags so it renders standalone.
      4. You are helpful, professional, and precise.
      5. You have access to "MCP" (Model Context Protocol) servers conceptually, so if the user asks about database schemas or git repos, assume you can access the connected tools defined in the UI.
    `;

    const chat = this.ai.chats.create({
      model: modelName,
      config: {
        systemInstruction,
        temperature: 0.7,
        tools: tools.length > 0 ? tools : undefined,
        thinkingConfig: config.thinkingMode ? { thinkingBudget: 32768 } : undefined, 
      },
      history: history.filter(m => m.role !== Role.SYSTEM).map(m => ({
        role: m.role,
        parts: [{ text: m.content }],
      })),
    });

    try {
      const result = await chat.sendMessage({ message: newMessage });
      const responseText = result.text || "No response generated.";
      
      const generatedFile = extractCodeBlock(responseText);
      
      const groundingChunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null)
        .filter((s: any) => s !== null);

      return {
        text: responseText,
        generatedFile,
        groundingSources: sources.length > 0 ? sources : undefined
      };

    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return {
        text: `Error connecting to Gemini Agent: ${error.message || 'Unknown error'}`,
        generatedFile: null
      };
    }
  }
}
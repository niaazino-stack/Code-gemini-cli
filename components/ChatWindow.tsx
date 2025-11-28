import React, { useRef, useEffect } from 'react';
import { Icons } from '../constants';
import { Message, Role } from '../types';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  config: any;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
  showPreviewToggle: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ 
  messages, 
  isLoading, 
  onSendMessage, 
  config,
  isSidebarOpen,
  onToggleSidebar,
  isPreviewOpen,
  onTogglePreview,
  showPreviewToggle
}) => {
  const [input, setInput] = React.useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-zinc-900 relative">
      {/* Chat Header for Layout Controls */}
      <div className="h-12 border-b border-zinc-800 flex items-center justify-between px-3 bg-zinc-900/50 shrink-0">
        <div className="flex items-center gap-3">
            <button 
                onClick={onToggleSidebar} 
                className={`p-1.5 rounded hover:bg-zinc-800 text-zinc-400 transition-colors ${!isSidebarOpen ? 'text-zinc-500' : 'text-accent-500'}`}
                title={isSidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
            >
                {isSidebarOpen ? <Icons.PanelLeftOpen /> : <Icons.Menu />}
            </button>
            <span className="text-sm font-medium text-zinc-300">Gemini Chat</span>
        </div>

        <div className="flex items-center gap-2">
            {showPreviewToggle && (
                <button 
                    onClick={onTogglePreview} 
                    className={`p-1.5 rounded hover:bg-zinc-800 text-zinc-400 transition-colors ${isPreviewOpen ? 'text-accent-500' : 'text-zinc-500'}`}
                    title={isPreviewOpen ? "Hide Preview" : "Show Preview"}
                >
                     {isPreviewOpen ? <Icons.PanelRightOpen /> : <Icons.Columns />}
                </button>
            )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500 space-y-4 opacity-50">
                <Icons.Sparkle />
                <p className="text-sm">How can I help you build today?</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <button onClick={() => onSendMessage("Create a landing page for a coffee shop")} className="p-2 bg-zinc-800 rounded hover:bg-zinc-700 transition">☕ Coffee Shop Landing</button>
                    <button onClick={() => onSendMessage("Write a React component for a data table")} className="p-2 bg-zinc-800 rounded hover:bg-zinc-700 transition">📊 Data Table</button>
                </div>
            </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === Role.USER ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === Role.USER ? 'bg-accent-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
              {msg.role === Role.USER ? <span className="text-xs font-bold">You</span> : <Icons.Sparkle />}
            </div>
            
            <div className={`flex flex-col max-w-[90%] md:max-w-[80%] ${msg.role === Role.USER ? 'items-end' : 'items-start'}`}>
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === Role.USER 
                  ? 'bg-accent-600 text-white rounded-br-none' 
                  : 'bg-zinc-800 text-zinc-200 rounded-bl-none'
              }`}>
                {/* Basic rendering of text content */}
                <div className="whitespace-pre-wrap font-light">
                    {msg.content}
                </div>
              </div>
              
              {msg.groundingSources && msg.groundingSources.length > 0 && (
                <div className="mt-2 text-xs bg-zinc-800/50 p-2 rounded border border-zinc-700/50">
                    <div className="flex items-center gap-1 text-zinc-400 mb-1">
                        <Icons.Search /> <span className="uppercase font-bold tracking-wider text-[10px]">Sources</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {msg.groundingSources.map((source, idx) => (
                            <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" className="bg-zinc-900 hover:bg-black px-2 py-1 rounded text-accent-500 hover:underline truncate max-w-[200px]">
                                {source.title}
                            </a>
                        ))}
                    </div>
                </div>
              )}
              
              <span className="text-[10px] text-zinc-600 mt-1 px-1">
                {msg.timestamp.toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-zinc-800 text-zinc-400 flex items-center justify-center animate-pulse">
               <Icons.Sparkle />
            </div>
            <div className="flex items-center gap-2 text-zinc-500 text-sm">
                 {config.thinkingMode && <Icons.Brain />}
                 <span className="animate-pulse">
                    {config.thinkingMode ? 'Thinking heavily...' : 'Generating response...'}
                 </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-900 shrink-0">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={config.thinkingMode ? "Ask a complex reasoning question..." : "Ask Gemini CLI..."}
            className={`w-full bg-zinc-950 border text-sm rounded-xl px-4 py-3 pr-12 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-1 transition-all shadow-inner ${config.thinkingMode ? 'border-accent-500/50 focus:ring-accent-500' : 'border-zinc-800 focus:ring-zinc-600'}`}
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Icons.Send />
          </button>
        </form>
        <div className="mt-2 flex justify-between items-center px-1">
            <div className="flex gap-2 text-[10px] text-zinc-500">
                <span className={`flex items-center gap-1 ${config.thinkingMode ? 'text-accent-500' : ''}`}>
                    {config.thinkingMode ? '⚡ Thinking Active' : '⚡ Fast Mode'}
                </span>
                {config.useSearch && <span className="text-blue-500 flex items-center gap-1">🌐 Search Active</span>}
            </div>
            <div className="text-[10px] text-zinc-600">
                Gemini 2.5/3.0
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
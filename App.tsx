import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import CodePreview from './components/CodePreview';
import { AppConfig, IntegrationState, Message, Role, GeneratedFile } from './types';
import { GeminiService } from './services/geminiService';

// Simple ID generator
const generateId = () => Math.random().toString(36).substr(2, 9);

const geminiService = new GeminiService();

export default function App() {
  const [config, setConfig] = useState<AppConfig>({
    modelName: 'gemini-2.5-flash-lite',
    useSearch: false,
    thinkingMode: false,
    serverUrl: 'http://localhost:3000',
    mcpEnabled: false,
  });

  const [integrations, setIntegrations] = useState<IntegrationState>({
    github: false,
    supabase: false,
  });

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentFile, setCurrentFile] = useState<GeneratedFile | null>(null);

  // --- Layout State ---
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(true);
  
  // Widths in pixels for desktop resizing
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [chatWidth, setChatWidth] = useState(450);
  
  const [isResizing, setIsResizing] = useState<'sidebar' | 'chat' | null>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // --- Layout Handlers ---

  useEffect(() => {
    const handleResize = () => {
       const mobile = window.innerWidth < 768;
       setIsMobile(mobile);
       if (mobile) {
           setSidebarOpen(false); // Default close sidebar on mobile
           setPreviewOpen(false); // Default close preview on mobile (show chat)
       } else {
           setSidebarOpen(true);
           setPreviewOpen(true);
       }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Init
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const startResizing = useCallback((type: 'sidebar' | 'chat') => {
    setIsResizing(type);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(null);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !appRef.current) return;

    if (isResizing === 'sidebar') {
      const newWidth = e.clientX;
      if (newWidth > 150 && newWidth < 500) {
        setSidebarWidth(newWidth);
      }
    } else if (isResizing === 'chat') {
      // Chat width is calculated relative to sidebar end
      // Or simply, delta from sidebar
      const sidebarOffset = sidebarOpen ? sidebarWidth : 0;
      const newChatWidth = e.clientX - sidebarOffset;
      if (newChatWidth > 300 && newChatWidth < 1000) {
        setChatWidth(newChatWidth);
      }
    }
  }, [isResizing, sidebarWidth, sidebarOpen]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, handleMouseMove, stopResizing]);


  // --- Logic ---

  const handleSendMessage = async (text: string) => {
    const newUserMsg: Message = {
      id: generateId(),
      role: Role.USER,
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const response = await geminiService.sendMessage([...messages, newUserMsg], text, config);
      
      const newAiMsg: Message = {
        id: generateId(),
        role: Role.MODEL,
        content: response.text,
        timestamp: new Date(),
        groundingSources: response.groundingSources,
        isThinking: config.thinkingMode
      };

      setMessages((prev) => [...prev, newAiMsg]);
      
      if (response.generatedFile) {
        setCurrentFile(response.generatedFile);
        // Auto open preview if code generated, especially on mobile
        if (isMobile) {
            setPreviewOpen(true); 
        } else if (!previewOpen) {
            setPreviewOpen(true);
        }
      }
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: generateId(),
        role: Role.SYSTEM,
        content: "An error occurred while communicating with the agent.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const togglePreview = () => setPreviewOpen(!previewOpen);

  return (
    <div 
        ref={appRef}
        className={`flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans ${isResizing ? 'cursor-col-resize select-none' : ''}`}
    >
      
      {/* --- Sidebar --- */}
      {/* Mobile Drawer Overlay */}
      {isMobile && sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setSidebarOpen(false)} />
      )}

      <aside 
        style={{ width: isMobile ? '80%' : (sidebarOpen ? sidebarWidth : 0) }}
        className={`
            fixed md:relative z-50 h-full bg-zinc-950 border-r border-zinc-800 flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden
            ${!sidebarOpen && !isMobile ? 'border-none' : ''}
            ${isMobile ? (sidebarOpen ? 'translate-x-0' : '-translate-x-full') : ''}
        `}
      >
        <div className="w-full h-full min-w-[200px]">
             <Sidebar 
                config={config} 
                setConfig={setConfig} 
                integrations={integrations}
                setIntegrations={setIntegrations}
                onCloseMobile={() => setSidebarOpen(false)}
            />
        </div>
      </aside>

      {/* Sidebar Resizer (Desktop Only) */}
      {!isMobile && sidebarOpen && (
        <div
          className="w-1 hover:w-1.5 bg-zinc-900 hover:bg-accent-500 cursor-col-resize z-10 transition-colors delay-100 flex-shrink-0"
          onMouseDown={() => startResizing('sidebar')}
        />
      )}

      {/* --- Main Content Area --- */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* Chat Pane */}
        {/* On mobile: Hide chat if preview is open (Tab-like behavior) */}
        <div 
            style={{ width: (!isMobile && previewOpen) ? chatWidth : '100%' }} 
            className={`
                flex flex-col h-full bg-zinc-900 border-r border-zinc-800 flex-shrink-0 min-w-[300px]
                ${isMobile && previewOpen ? 'hidden' : 'flex'}
                ${!previewOpen ? 'flex-1' : ''}
            `}
        >
          <ChatWindow 
            messages={messages} 
            isLoading={isLoading} 
            onSendMessage={handleSendMessage}
            config={config}
            isSidebarOpen={sidebarOpen}
            onToggleSidebar={toggleSidebar}
            isPreviewOpen={previewOpen}
            onTogglePreview={togglePreview}
            showPreviewToggle={!isMobile || (isMobile && currentFile !== null)} 
            // On mobile, only show toggle if we actually have a file to view
          />
        </div>

        {/* Chat Resizer (Desktop Only) */}
        {!isMobile && previewOpen && (
             <div
                className="w-1 hover:w-1.5 bg-zinc-900 hover:bg-accent-500 cursor-col-resize z-10 transition-colors delay-100 flex-shrink-0"
                onMouseDown={() => startResizing('chat')}
             />
        )}

        {/* Preview Pane */}
        {/* On Mobile: Full screen if open. Desktop: flex-1 if open. */}
        <div 
            className={`
                flex-col h-full bg-zinc-950 min-w-0
                ${previewOpen ? 'flex' : 'hidden'}
                ${isMobile ? 'w-full absolute inset-0 z-20' : 'flex-1'}
            `}
        >
             {/* Mobile Preview Header to go back */}
             {isMobile && (
                 <div className="h-12 bg-zinc-900 border-b border-zinc-800 flex items-center px-4 shrink-0">
                     <button onClick={() => setPreviewOpen(false)} className="text-zinc-400 hover:text-white flex items-center gap-2 text-sm">
                         ← Back to Chat
                     </button>
                 </div>
             )}
            <CodePreview file={currentFile} />
        </div>

      </main>
    </div>
  );
}
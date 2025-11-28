import React, { useState } from 'react';
import { Icons } from '../constants';
import { AppConfig, IntegrationState } from '../types';

interface SidebarProps {
  config: AppConfig;
  setConfig: (config: AppConfig) => void;
  integrations: IntegrationState;
  setIntegrations: (integrations: IntegrationState) => void;
  onCloseMobile?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ config, setConfig, integrations, setIntegrations, onCloseMobile }) => {
  const [activeTab, setActiveTab] = useState<'settings' | 'mcp' | 'git'>('settings');

  const toggleIntegration = (service: keyof IntegrationState) => {
    // Simulate OAuth flow delay
    if (!integrations[service]) {
        const win = window.open('', '_blank', 'width=500,height=600');
        if(win) {
            win.document.write(`<h1 style="font-family:sans-serif; text-align:center; margin-top: 50px;">Connecting to ${service}...</h1><p style="text-align:center; font-family:sans-serif;">Simulating OAuth callback...</p>`);
            setTimeout(() => {
                win.close();
                setIntegrations({ ...integrations, [service]: true });
            }, 1500);
        }
    } else {
        setIntegrations({ ...integrations, [service]: false });
    }
  };

  return (
    <div className="w-full h-full bg-zinc-950 flex flex-col text-zinc-400 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-accent-500 to-purple-600 rounded-md flex items-center justify-center text-white font-bold text-xs">
            G
            </div>
            <span className="text-zinc-100 font-semibold tracking-tight">Gemini CLI Agent</span>
        </div>
        {/* Mobile Close Button */}
        {onCloseMobile && (
            <button onClick={onCloseMobile} className="md:hidden p-1 hover:bg-zinc-800 rounded text-zinc-400">
                <Icons.X />
            </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
        <button 
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${activeTab === 'settings' ? 'bg-zinc-800 text-zinc-100' : 'hover:bg-zinc-900'}`}
        >
          <Icons.Settings />
          <span>General Config</span>
        </button>
        <button 
          onClick={() => setActiveTab('git')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${activeTab === 'git' ? 'bg-zinc-800 text-zinc-100' : 'hover:bg-zinc-900'}`}
        >
          <Icons.Github />
          <span>Integrations</span>
        </button>
        <button 
          onClick={() => setActiveTab('mcp')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${activeTab === 'mcp' ? 'bg-zinc-800 text-zinc-100' : 'hover:bg-zinc-900'}`}
        >
          <Icons.Database />
          <span>MCP Servers</span>
        </button>
      </div>

      {/* Config Panel Area (Dynamic based on Tab) */}
      <div className="h-2/3 border-t border-zinc-800 bg-zinc-900/50 p-4 overflow-y-auto">
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Global Settings</h3>
            
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">CLI Server URL</label>
              <input 
                type="text" 
                value={config.serverUrl} 
                onChange={(e) => setConfig({...config, serverUrl: e.target.value})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200 focus:border-accent-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
               <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${config.thinkingMode ? 'bg-accent-600' : 'bg-zinc-700'}`}>
                    <div className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform ${config.thinkingMode ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                  <input type="checkbox" className="hidden" checked={config.thinkingMode} onChange={(e) => setConfig({...config, thinkingMode: e.target.checked})} />
                  <span className="text-sm group-hover:text-zinc-200">Thinking Mode (Pro)</span>
               </label>
               <p className="text-[10px] text-zinc-500 pl-10">Enables Gemini 3 Pro with 32k thinking budget.</p>
            </div>
            
            <div className="space-y-2">
               <label className="flex items-center gap-2 cursor-pointer group">
                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${config.useSearch ? 'bg-blue-600' : 'bg-zinc-700'}`}>
                    <div className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform ${config.useSearch ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                  <input type="checkbox" className="hidden" checked={config.useSearch} onChange={(e) => setConfig({...config, useSearch: e.target.checked})} />
                  <span className="text-sm group-hover:text-zinc-200">Google Search</span>
               </label>
            </div>
          </div>
        )}

        {activeTab === 'git' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Accounts</h3>
            
            <div className="bg-zinc-950 rounded-lg p-3 border border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icons.Github />
                <span className="text-sm">GitHub</span>
              </div>
              <button 
                onClick={() => toggleIntegration('github')}
                className={`text-xs px-2 py-1 rounded border transition-all ${integrations.github ? 'bg-green-900/20 border-green-800 text-green-400' : 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700'}`}
              >
                {integrations.github ? 'Connected' : 'Connect'}
              </button>
            </div>

            <div className="bg-zinc-950 rounded-lg p-3 border border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400">
                <Icons.Database />
                <span className="text-sm text-zinc-400">Supabase</span>
              </div>
              <button 
                onClick={() => toggleIntegration('supabase')}
                className={`text-xs px-2 py-1 rounded border transition-all ${integrations.supabase ? 'bg-green-900/20 border-green-800 text-green-400' : 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700'}`}
              >
                {integrations.supabase ? 'Connected' : 'Connect'}
              </button>
            </div>
            
            <div className="text-[10px] text-zinc-500 mt-2">
              Authentication happens securely via your browser. Tokens are stored in session memory.
            </div>
          </div>
        )}

        {activeTab === 'mcp' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Model Context Protocol</h3>
            
            <div className="p-3 bg-zinc-900/50 rounded border border-dashed border-zinc-700 text-center">
               <p className="text-xs text-zinc-400 mb-2">No active MCP servers found on localhost:3000</p>
               <button className="text-xs text-accent-500 hover:underline">Scan for servers</button>
            </div>

            <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${config.mcpEnabled ? 'bg-green-600' : 'bg-zinc-700'}`}>
                    <div className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform ${config.mcpEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                  <input type="checkbox" className="hidden" checked={config.mcpEnabled} onChange={(e) => setConfig({...config, mcpEnabled: e.target.checked})} />
                  <span className="text-sm text-zinc-300">Enable MCP Tools</span>
               </label>
            </div>
          </div>
        )}
      </div>

      {/* Footer Status */}
      <div className="p-3 border-t border-zinc-800 text-[10px] flex justify-between items-center text-zinc-600">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
          Operational
        </span>
        <span>v2.5.0</span>
      </div>
    </div>
  );
};

export default Sidebar;
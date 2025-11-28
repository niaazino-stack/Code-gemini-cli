import React, { useState, useEffect } from 'react';
import { GeneratedFile, ViewMode } from '../types';
import { Icons } from '../constants';

interface CodePreviewProps {
  file: GeneratedFile | null;
}

const CodePreview: React.FC<CodePreviewProps> = ({ file }) => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.PREVIEW);
  const [key, setKey] = useState(0); // Force iframe reload

  useEffect(() => {
    setKey(prev => prev + 1);
  }, [file]);

  if (!file) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 text-zinc-600 space-y-4 border-l border-zinc-800">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <Icons.Code />
        </div>
        <p className="text-sm">No code generated yet.</p>
        <p className="text-xs max-w-xs text-center text-zinc-700">
            Ask the agent to build a UI component to see the preview here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950 border-l border-zinc-800">
      {/* Toolbar */}
      <div className="h-12 border-b border-zinc-800 flex items-center justify-between px-4 bg-zinc-900/30">
        <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-zinc-400">{file.filename}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 uppercase">{file.language}</span>
        </div>
        <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800">
          <button
            onClick={() => setViewMode(ViewMode.PREVIEW)}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-2 ${
              viewMode === ViewMode.PREVIEW ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Icons.Play /> Preview
          </button>
          <button
            onClick={() => setViewMode(ViewMode.CODE)}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors flex items-center gap-2 ${
              viewMode === ViewMode.CODE ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Icons.Code /> Code
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {viewMode === ViewMode.PREVIEW ? (
          <div className="w-full h-full bg-white relative">
             {/* If it's HTML, we render it. If it's TSX/JS, we assume it can be script injected or wrap it basic HTML */}
            <iframe
              key={key}
              title="Preview"
              className="w-full h-full border-none"
              srcDoc={
                 file.language === 'html' ? file.content : 
                 `<html><body><pre style="padding:20px;">Preview not available for raw ${file.language} files yet. Switch to Code view.</pre></body></html>`
              }
              sandbox="allow-scripts"
            />
          </div>
        ) : (
          <div className="w-full h-full overflow-auto p-4">
            <pre className="font-mono text-xs text-zinc-300 leading-relaxed whitespace-pre">
                {file.content}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodePreview;
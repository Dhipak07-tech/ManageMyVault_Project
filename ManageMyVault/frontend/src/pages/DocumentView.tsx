import { useState } from 'react';
import { DocumentEditor } from '../features/documents/DocumentEditor';
import { History, FileText } from 'lucide-react';

export function DocumentView() {
  const [title, setTitle] = useState('New Standard Operating Procedure');

  const handleSave = async (html: string) => {
    // In a real app, this would hit /api/v1/documents
    console.log("Saved content length:", html.length);
    await new Promise(resolve => setTimeout(resolve, 800)); // simulate network delay
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent/10 rounded-lg">
            <FileText className="text-accent" size={24} />
          </div>
          <input 
            type="text" 
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="text-2xl font-bold bg-transparent border-0 focus:ring-0 p-0 text-white placeholder-slate-500 focus:outline-none"
            placeholder="Document Title"
          />
        </div>
        
        <button className="flex items-center gap-2 px-3 py-1.5 border border-slate-700 text-slate-300 rounded hover:bg-slate-800 transition-colors text-sm font-medium">
          <History size={16} />
          Version History
        </button>
      </div>

      <DocumentEditor 
        initialContent="<h2>Introduction</h2><p>Start writing your documentation here...</p>" 
        onSave={handleSave} 
      />
    </div>
  );
}

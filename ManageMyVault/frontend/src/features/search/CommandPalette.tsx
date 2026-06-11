import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Server, FileText, Lock, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

interface SearchResult {
  id: string;
  name: string;
  assetType: string;
  orgName: string;
  matchSnippet: string;
}

export function CommandPalette({ open, setOpen }: { open: boolean, setOpen: (v: boolean) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      api.get(`/search?q=${encodeURIComponent(query)}`)
      .then(res => {
        setResults(res.data?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4 sm:px-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background/80 backdrop-blur-sm"
          onClick={() => setOpen(false)} 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-2xl bg-surface border border-slate-700 shadow-2xl rounded-xl overflow-hidden"
        >
          <div className="flex items-center px-4 border-b border-slate-800">
            <Search className="text-slate-400" size={20} />
            <input 
              type="text" 
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent border-0 focus:ring-0 text-white placeholder-slate-500 py-4 px-3 outline-none"
              placeholder="Search assets, passwords, documents... (Cmd+K)"
            />
            <button onClick={() => setOpen(false)} className="text-xs text-slate-500 border border-slate-700 px-2 py-1 rounded hover:bg-slate-800">ESC</button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-2">
            {loading && <div className="p-4 text-center text-slate-400 text-sm">Searching...</div>}
            
            {!loading && query && results.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                <p>No results found for "{query}"</p>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="space-y-1">
                {results.map((result) => (
                  <button 
                    key={result.id} 
                    onClick={() => {
                      setOpen(false);
                      if (result.assetType === 'Organization') navigate(`/organizations/${result.id}`);
                      else if (result.assetType === 'Password') navigate(`/passwords`); // or handle specific pass opening
                      else if (result.assetType === 'Configuration') navigate(`/configurations/${result.id}`);
                    }}
                    className="w-full flex flex-col text-left px-3 py-2 rounded-lg hover:bg-slate-800/80 focus:bg-slate-800 outline-none transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-accent bg-accent/10 p-1.5 rounded-md">
                        {result.assetType === 'Password' ? <Lock size={16} /> :
                         result.assetType === 'Configuration' ? <Server size={16} /> :
                         result.assetType === 'Document' ? <FileText size={16} /> :
                         <Building2 size={16} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-white truncate">{result.name}</span>
                          <span className="text-xs text-slate-500">{result.orgName}</span>
                        </div>
                        <div className="text-xs text-slate-400 truncate mt-0.5">
                          <span dangerouslySetInnerHTML={{ __html: result.matchSnippet || '' }} />
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List, ListOrdered, Heading1, Heading2, Quote, Undo, Redo, Save } from 'lucide-react';
import { useState } from 'react';

export function DocumentEditor({ initialContent, onSave }: { initialContent: string, onSave: (html: string) => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[500px]',
      },
    },
  });

  if (!editor) {
    return null;
  }

  const handleSave = async () => {
    setSaving(true);
    await onSave(editor.getHTML());
    setSaving(false);
  };

  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden bg-surface flex flex-col">
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-slate-700 bg-slate-800/50">
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBold().run()} 
          active={editor.isActive('bold')} 
          icon={<Bold size={16} />} 
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleItalic().run()} 
          active={editor.isActive('italic')} 
          icon={<Italic size={16} />} 
        />
        <div className="w-px h-6 bg-slate-700 mx-1" />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} 
          active={editor.isActive('heading', { level: 1 })} 
          icon={<Heading1 size={16} />} 
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} 
          active={editor.isActive('heading', { level: 2 })} 
          icon={<Heading2 size={16} />} 
        />
        <div className="w-px h-6 bg-slate-700 mx-1" />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBulletList().run()} 
          active={editor.isActive('bulletList')} 
          icon={<List size={16} />} 
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleOrderedList().run()} 
          active={editor.isActive('orderedList')} 
          icon={<ListOrdered size={16} />} 
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBlockquote().run()} 
          active={editor.isActive('blockquote')} 
          icon={<Quote size={16} />} 
        />
        <div className="w-px h-6 bg-slate-700 mx-1" />
        <MenuButton 
          onClick={() => editor.chain().focus().undo().run()} 
          disabled={!editor.can().undo()}
          icon={<Undo size={16} />} 
        />
        <MenuButton 
          onClick={() => editor.chain().focus().redo().run()} 
          disabled={!editor.can().redo()}
          icon={<Redo size={16} />} 
        />
        <div className="flex-1" />
        <button 
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent text-white rounded hover:bg-indigo-600 disabled:opacity-50 text-sm font-medium transition-colors"
        >
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Draft'}
        </button>
      </div>
      <div className="p-6 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function MenuButton({ onClick, active, disabled, icon }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`p-1.5 rounded transition-colors ${active ? 'bg-slate-700 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {icon}
    </button>
  );
}

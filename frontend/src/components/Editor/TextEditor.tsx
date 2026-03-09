import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { FaBold, FaItalic, FaStrikethrough, FaListUl, FaListOl, FaQuoteLeft } from "react-icons/fa";

interface Props {
  value: string;
  onChange: (html: string) => void;
}

const TextEditor = ({ value, onChange }: Props) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px] p-4 text-gray-700 leading-relaxed',
      },
    },
  });

  if(!editor) return null;

  const buttonClass = (isActive: boolean) =>
    `inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-0 ${
      isActive
        ? 'bg-blue-100 text-blue-800 shadow-sm'
        : 'text-gray-600 hover:shadow-sm'
    }`;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 px-4 py-3 bg-gradient-to-r from-gray-50 to-gray-100">

        {/* Text Formatting */}
        <div className="flex items-center gap-1">
          <button
            className={buttonClass(editor.isActive("bold"))}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold"
          >
            <FaBold size={14} />
          </button>

          <button
            className={buttonClass(editor.isActive("italic"))}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic"
          >
            <FaItalic size={14} />
          </button>

          <button
            className={buttonClass(editor.isActive("strike"))}
            onClick={() => editor.chain().focus().toggleStrike().run()}
            title="Strikethrough"
          >
            <FaStrikethrough size={14} />
          </button>
        </div>

        {/* Separator */}
        <div className="w-px h-8 bg-gray-300 mx-2" />

        {/* Lists & Blocks */}
        <div className="flex items-center gap-1">
          <button
            className={buttonClass(editor.isActive("bulletList"))}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet List"
          >
            <FaListUl size={14} />
          </button>

          <button
            className={buttonClass(editor.isActive("orderedList"))}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered List"
          >
            <FaListOl size={14} />
          </button>

          <button
            className={buttonClass(editor.isActive("blockquote"))}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Quote"
          >
            <FaQuoteLeft size={14} />
          </button>
        </div>

      </div>

      {/* Editor Content */}
      <div className="relative">
        <EditorContent
          editor={editor}
          className="min-h-[280px] focus-within:ring-0 focus-within:outline-none"
        />

        {/* Custom styles to remove all outlines and highlights */}
        <style jsx>{`
          .ProseMirror {
            outline: none !important;
            border: none !important;
            box-shadow: none !important;
            min-height: 200px;
            padding: 1rem;
            font-size: 16px;
            line-height: 1.6;
            color: #374151;
          }

          .ProseMirror:focus {
            outline: none !important;
            border: none !important;
            box-shadow: none !important;
            ring: none !important;
          }

          .ProseMirror p {
            margin: 0 0 1rem 0;
          }

          .ProseMirror h1,
          .ProseMirror h2,
          .ProseMirror h3,
          .ProseMirror h4,
          .ProseMirror h5,
          .ProseMirror h6 {
            margin: 1.5rem 0 0.5rem 0;
            font-weight: 600;
          }

          .ProseMirror ul,
          .ProseMirror ol {
            padding-left: 1.5rem;
            margin: 1rem 0;
          }

          .ProseMirror blockquote {
            border-left: 4px solid #e5e7eb;
            padding-left: 1rem;
            margin: 1rem 0;
            color: #6b7280;
            font-style: italic;
          }
        `}</style>
      </div>
      <button onClick={() => console.log(value)}>Send</button>
    </div>
  );
};

export default TextEditor;

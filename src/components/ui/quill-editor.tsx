'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import 'react-quill-new/dist/quill.snow.css';
import 'katex/dist/katex.min.css';

// Dynamic import untuk menghindari SSR issues
const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => (
    <div className="h-64 border border-neutral-200 rounded-xl bg-neutral-50 flex items-center justify-center">
      <span className="text-neutral-400">Loading editor...</span>
    </div>
  ),
});

interface QuillEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: string;
}

export function QuillEditor({ value, onChange, placeholder = 'Tulis konten...', height = '200px' }: QuillEditorProps) {
  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'script': 'sub'}, { 'script': 'super' }],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        [{ 'indent': '-1'}, { 'indent': '+1' }],
        [{ 'align': [] }],
        ['link', 'image', 'formula'],
        ['clean']
      ],
      handlers: {
        image: function() {
          const url = prompt('Masukkan URL gambar:');
          if (url) {
            const quill = (this as any).quill;
            const range = quill.getSelection();
            quill.insertEmbed(range?.index || 0, 'image', url);
          }
        }
      }
    },
    clipboard: {
      matchVisual: false,
    },
  }), []);

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'script',
    'list', 'indent',
    'align',
    'link', 'image', 'formula',
  ];

  return (
    <div className="quill-wrapper">
      <style jsx global>{`
        .quill-wrapper .ql-toolbar {
          border-top-left-radius: 0.75rem;
          border-top-right-radius: 0.75rem;
          border-color: #e5e7eb;
          background-color: #f9fafb;
        }
        .quill-wrapper .ql-container {
          border-bottom-left-radius: 0.75rem;
          border-bottom-right-radius: 0.75rem;
          border-color: #e5e7eb;
          font-family: inherit;
          font-size: 1rem;
        }
        .quill-wrapper .ql-editor {
          min-height: ${height};
          max-height: ${height};
          overflow-y: auto;
        }
        .quill-wrapper .ql-editor.ql-blank::before {
          color: #9ca3af;
          font-style: normal;
        }
        .quill-wrapper .ql-snow .ql-tooltip {
          border-radius: 0.5rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .quill-wrapper .ql-snow .ql-picker-options {
          border-radius: 0.5rem;
        }
      `}</style>
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
      />
    </div>
  );
}

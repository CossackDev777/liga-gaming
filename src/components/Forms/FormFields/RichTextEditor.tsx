"use client";

import React, { useCallback, useState, useRef, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import Strike from "@tiptap/extension-strike";
import Code from "@tiptap/extension-code";
import History from "@tiptap/extension-history";
import Heading from "@tiptap/extension-heading";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";
import Blockquote from "@tiptap/extension-blockquote";
import CodeBlock from "@tiptap/extension-code-block";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import HardBreak from "@tiptap/extension-hard-break";
import Dropcursor from "@tiptap/extension-dropcursor";
import Gapcursor from "@tiptap/extension-gapcursor";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import Placeholder from "@tiptap/extension-placeholder";
import { useField } from "formik";
import {
  Undo,
  Redo,
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  Image as ImageIcon,
  Code as CodeIcon,
  Quote,
  Minus,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface RichTextEditorProps {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  contentClassName?: string;
  disabled?: boolean;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  name,
  label,
  placeholder = 'Enter content...',
  required = false,
  contentClassName,
  disabled = false,
}) => {
  const [field, , helpers] = useField(name);
  const [showTextDropdown, setShowTextDropdown] = useState(false);
  const [showAlignDropdown, setShowAlignDropdown] = useState(false);
  const [showColorDropdown, setShowColorDropdown] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const editor = useEditor({
    editable: !disabled,  // Disable editing when `disabled` is true
    extensions: [
      Document,
      Paragraph,
      Text,

      Bold,
      Italic,
      Strike,
      Underline,
      Code,

      History,

      Heading.configure({
        levels: [1, 2, 3],
      }),
      BulletList.configure({
        keepMarks: true,
        keepAttributes: false,
        HTMLAttributes: {
          class: 'tiptap-bullet-list',
        },
      }),
      OrderedList.configure({
        keepMarks: true,
        keepAttributes: false,
        HTMLAttributes: {
          class: 'tiptap-ordered-list',
        },
      }),
      ListItem.configure({
        HTMLAttributes: {
          class: 'tiptap-list-item',
        },
      }),
      Blockquote,
      CodeBlock,
      HorizontalRule,

      HardBreak,
      Dropcursor,
      Gapcursor,

      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-600 underline',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto',
        },
      }),
      TextStyle,
      Color.configure({
        types: [TextStyle.name],
      }),
      Placeholder.configure({
        placeholder: placeholder,
        emptyEditorClass: 'is-editor-empty',
      }),
    ],
    content: field.value || '',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      helpers.setValue(html);
    },
    editorProps: {
      attributes: {
        class: 'min-h-[200px] p-3 focus:outline-none prose prose-sm max-w-none',
        style: 'font-size: 14px; line-height: 1.5; color: #212121;',
      },
    },
  }, [isMounted, disabled]);  // Add `disabled` to the dependency array

  useEffect(() => {
    if (editor && field.value !== editor.getHTML() && isMounted) {
      editor.commands.setContent(field.value || '');
    }
  }, [field.value, editor, isMounted]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowTextDropdown(false);
        setShowAlignDropdown(false);
        setShowColorDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const insertLink = useCallback(() => {
    const url = prompt('Enter URL:');
    if (url && editor) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }, [editor]);

  const insertImage = useCallback(() => {
    const url = prompt('Enter image URL:');
    if (url && editor) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  const insertHorizontalRule = useCallback(() => {
    if (editor) {
      editor.chain().focus().setHorizontalRule().run();
    }
  }, [editor]);

  const setTextFormat = useCallback((format: string) => {
    if (!editor) return;

    const { from, to } = editor.state.selection;
    const hasSelection = from !== to;

    switch (format) {
      case 'paragraph':
        if (hasSelection) {
          editor.chain().focus().setParagraph().run();
        } else {
          editor.chain().focus().setParagraph().run();
        }
        break;
      case 'h1':
        if (hasSelection) {
          editor.chain().focus().setHeading({ level: 1 }).run();
        } else {
          editor.chain().focus().setHeading({ level: 1 }).run();
        }
        break;
      case 'h2':
        if (hasSelection) {
          editor.chain().focus().setHeading({ level: 2 }).run();
        } else {
          editor.chain().focus().setHeading({ level: 2 }).run();
        }
        break;
      case 'h3':
        if (hasSelection) {
          editor.chain().focus().setHeading({ level: 3 }).run();
        } else {
          editor.chain().focus().setHeading({ level: 3 }).run();
        }
        break;
      case 'blockquote':
        editor.chain().focus().toggleBlockquote().run();
        break;
      case 'codeBlock':
        editor.chain().focus().toggleCodeBlock().run();
        break;
    }
    setShowTextDropdown(false);
  }, [editor]);

  const setTextAlign = useCallback((alignment: string) => {
    if (!editor) return;
    editor.chain().focus().setTextAlign(alignment).run();
    setShowAlignDropdown(false);
  }, [editor]);

  const setTextColor = useCallback((color: string) => {
    if (!editor) return;

    const { from, to } = editor.state.selection;
    const hasSelection = from !== to;

    if (hasSelection) {
      editor.chain().focus().setColor(color).run();
    } else {
      editor.chain().focus().setColor(color).run();
    }

    setShowColorDropdown(false);
  }, [editor]);

  const getCurrentTextFormat = useCallback(() => {
    if (!editor) return 'Normal Text';

    if (editor.isActive('heading', { level: 1 })) return 'Heading 1';
    if (editor.isActive('heading', { level: 2 })) return 'Heading 2';
    if (editor.isActive('heading', { level: 3 })) return 'Heading 3';
    if (editor.isActive('blockquote')) return 'Blockquote';
    if (editor.isActive('codeBlock')) return 'Code Block';

    return 'Normal Text';
  }, [editor]);

  const getCurrentAlignIcon = useCallback(() => {
    if (!editor) return AlignLeft;

    if (editor.isActive({ textAlign: 'center' })) return AlignCenter;
    if (editor.isActive({ textAlign: 'right' })) return AlignRight;
    return AlignLeft;
  }, [editor]);

  const getCurrentTextColor = useCallback(() => {
    if (!editor) return '#000000';

    const attributes = editor.getAttributes('textStyle');
    return attributes.color || '#000000';
  }, [editor]);

  if (!isMounted) {
    return (
      <div className="space-y-0 relative">
        <label className="block text-sm font-medium text-[#757575] mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <div className="border border-[#e0e0e0] rounded-md bg-[#fafafa] p-1.5 flex gap-0.5 items-center">
          <div className="animate-pulse bg-gray-300 h-6 w-20 rounded"></div>
        </div>
        <div className="border border-[#e0e0e0] border-t-0 rounded-b-md bg-white min-h-[200px] p-3">
          <div className="animate-pulse bg-gray-200 h-4 w-3/4 rounded mb-2"></div>
          <div className="animate-pulse bg-gray-200 h-4 w-1/2 rounded"></div>
        </div>
      </div>
    );
  }

  if (!editor) {
    return (
      <div className="space-y-0 relative">
        <label className="block text-sm font-medium text-[#757575] mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <div className="border border-[#e0e0e0] rounded-md bg-[#fafafa] p-1.5">
          <div className="text-sm text-gray-500">Loading editor...</div>
        </div>
        <div className="border border-[#e0e0e0] border-t-0 rounded-b-md bg-white min-h-[200px] p-3"></div>
      </div>
    );
  }

  const textFormats = [
    { label: 'Normal Text', value: 'paragraph' },
    { label: 'Heading 1', value: 'h1' },
    { label: 'Heading 2', value: 'h2' },
    { label: 'Heading 3', value: 'h3' },
    { label: 'Blockquote', value: 'blockquote' },
    { label: 'Code Block', value: 'codeBlock' },
  ];

  const alignOptions = [
    { label: 'Left', icon: AlignLeft, value: 'left' },
    { label: 'Center', icon: AlignCenter, value: 'center' },
    { label: 'Right', icon: AlignRight, value: 'right' },
  ];

  const colors = [
    '#000000', '#333333', '#666666', '#999999', '#cccccc', '#ffffff',
    '#ff0000', '#ff6600', '#ffcc00', '#00ff00', '#0066ff', '#6600ff',
    '#ff3366', '#ff9933', '#ffff33', '#33ff33', '#3366ff', '#9933ff',
  ];

  const CurrentAlignIcon = getCurrentAlignIcon();
  const currentColor = getCurrentTextColor();

  return (
    <div className="space-y-0 relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-[#757575] mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <div className="border border-[#e0e0e0] rounded-t-md bg-[#fafafa] p-1.5 flex gap-0.5 items-center z-10 overflow-visible">
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${!editor.can().undo() ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo() || disabled} // Disable Undo button
          title="Undo"
        >
          <Undo className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${!editor.can().redo() ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo() || disabled} // Disable Redo button
          title="Redo"
        >
          <Redo className="w-3.5 h-3.5" />
        </button>

        <div className="w-px bg-gray-300 mx-0.5" />

        <div className="relative">
          <button
            type="button"
            className="px-2 py-1.5 hover:bg-gray-200 rounded flex items-center gap-1 text-xs whitespace-nowrap min-w-[80px]"
            onClick={(e) => {
              e.preventDefault();
              setShowTextDropdown(!showTextDropdown);
            }}
          >
            <span className="truncate">{getCurrentTextFormat()}</span>
            <ChevronDown className="w-3 h-3 flex-shrink-0" />
          </button>
          {showTextDropdown && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg min-w-[120px] z-[9999]">
              {textFormats.map((format) => (
                <button
                  key={format.value}
                  type="button"
                  className={`w-full px-2 py-1.5 text-left hover:bg-gray-100 text-xs ${getCurrentTextFormat() === format.label ? 'bg-blue-50 text-blue-600' : ''
                    }`}
                  onClick={() => setTextFormat(format.value)}
                >
                  {format.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            className="p-1.5 hover:bg-gray-200 rounded flex items-center min-w-[28px]"
            onClick={(e) => {
              e.preventDefault();
              setShowAlignDropdown(!showAlignDropdown);
            }}
            title="Text Align"
          >
            <CurrentAlignIcon className="w-3.5 h-3.5" />
            <ChevronDown className="w-2.5 h-2.5" />
          </button>
          {showAlignDropdown && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-[9999]">
              {alignOptions.map((option) => {
                const isActive =
                  (option.value === 'left' && !editor.isActive({ textAlign: 'center' }) && !editor.isActive({ textAlign: 'right' })) ||
                  editor.isActive({ textAlign: option.value });

                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`w-full px-2 py-1.5 text-left hover:bg-gray-100 flex items-center gap-2 text-xs whitespace-nowrap ${isActive ? 'bg-blue-50 text-blue-600' : ''
                      }`}
                    onClick={() => setTextAlign(option.value)}
                  >
                    <option.icon className="w-3.5 h-3.5" /> {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            className="p-1.5 hover:bg-gray-200 rounded flex items-center min-w-[28px]"
            onClick={(e) => {
              e.preventDefault();
              setShowColorDropdown(!showColorDropdown);
            }}
            title="Text Color"
          >
            <div
              className="w-3.5 h-3.5 rounded border border-gray-400"
              style={{ backgroundColor: currentColor }}
            ></div>
            <ChevronDown className="w-2.5 h-2.5" />
          </button>
          {showColorDropdown && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg p-2 z-[9999]">
              <div className="grid grid-cols-6 gap-1 w-32">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-5 h-5 rounded border-2 hover:scale-110 transition-transform cursor-pointer ${currentColor === color
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-300'
                      }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setTextColor(color)}
                    title={color}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="w-px bg-gray-300 mx-0.5" />

        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('bold') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold"
        >
          <BoldIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('italic') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic"
        >
          <ItalicIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('underline') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline"
        >
          <UnderlineIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('strike') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Strikethrough"
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>

        <div className="w-px bg-gray-300 mx-0.5" />

        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('bulletList') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet List"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('orderedList') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Numbered List"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <div className="w-px bg-gray-300 mx-0.5" />

        <button
          type="button"
          className="p-1.5 hover:bg-gray-200 rounded min-w-[28px]"
          onClick={insertLink}
          title="Insert Link"
        >
          <LinkIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-gray-200 rounded min-w-[28px]"
          onClick={insertImage}
          title="Insert Image"
        >
          <ImageIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('codeBlock') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          title="Code Block"
        >
          <CodeIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className={`p-1.5 hover:bg-gray-200 rounded min-w-[28px] ${editor.isActive('blockquote') ? 'bg-blue-100 text-blue-600' : ''
            }`}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Quote"
        >
          <Quote className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-gray-200 rounded min-w-[28px]"
          onClick={insertHorizontalRule}
          title="Horizontal Rule"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        className={cn(
          'relative rounded-b-md border border-t-0 border-gray-300 bg-white focus-within:border-transparent focus-within:ring-2 focus-within:ring-blue-600',
          contentClassName,
        )}
      >
        <EditorContent editor={editor} className="tiptap-editor" />
      </div>

      {(showTextDropdown || showAlignDropdown || showColorDropdown) && (
        <div
          className="fixed inset-0 z-[9998]"
          onClick={() => {
            setShowTextDropdown(false);
            setShowAlignDropdown(false);
            setShowColorDropdown(false);
          }}
        />
      )}

      <style jsx global>{`
        .tiptap-editor .ProseMirror {
          min-height: 200px;
          padding: 12px;
          outline: none;
        }

        .tiptap-editor .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #bdbdbd;
          font-style: italic;
          pointer-events: none;
          height: 0;
        }

        .tiptap-editor .ProseMirror.is-editor-empty::before {
          content: attr(data-placeholder);
          color: #bdbdbd;
          font-style: italic;
          pointer-events: none;
          position: absolute;
          top: 12px;
          left: 12px;
        }

        .tiptap-editor .ProseMirror ul.tiptap-bullet-list {
          list-style-type: disc !important;
          margin: 1em 0 !important;
          padding-left: 1.5em !important;
        }

        .tiptap-editor .ProseMirror ol.tiptap-ordered-list {
          list-style-type: decimal !important;
          margin: 1em 0 !important;
          padding-left: 1.5em !important;
        }

        .tiptap-editor .ProseMirror li.tiptap-list-item {
          display: list-item !important;
          margin: 0.25em 0 !important;
          padding-left: 0.25em !important;
        }

        .tiptap-editor .ProseMirror ul ul {
          list-style-type: circle !important;
          margin: 0.5em 0 !important;
        }

        .tiptap-editor .ProseMirror ul ul ul {
          list-style-type: square !important;
        }

        .tiptap-editor .ProseMirror ol ol {
          list-style-type: lower-alpha !important;
          margin: 0.5em 0 !important;
        }

        .tiptap-editor .ProseMirror ol ol ol {
          list-style-type: lower-roman !important;
        }

        .tiptap-editor .ProseMirror h1 {
          font-size: 2em;
          font-weight: bold;
          margin: 0.67em 0;
        }

        .tiptap-editor .ProseMirror h2 {
          font-size: 1.5em;
          font-weight: bold;
          margin: 0.75em 0;
        }

        .tiptap-editor .ProseMirror h3 {
          font-size: 1.17em;
          font-weight: bold;
          margin: 0.83em 0;
        }

        .tiptap-editor .ProseMirror blockquote {
          border-left: 4px solid #ccc;
          padding-left: 1em;
          margin: 1em 0;
          color: #666;
        }

        .tiptap-editor .ProseMirror pre {
          background: #f5f5f5;
          padding: 1em;
          border-radius: 4px;
          font-family: monospace;
          margin: 1em 0;
        }

        .tiptap-editor .ProseMirror hr {
          margin: 1em 0;
          border: none;
          border-top: 1px solid #ccc;
        }

        .tiptap-editor .ProseMirror p {
          margin: 0.5em 0;
        }

        .tiptap-editor .ProseMirror a {
          color: #2563eb;
          text-decoration: underline;
        }

        .tiptap-editor .ProseMirror img {
          max-width: 100%;
          height: auto;
        }

        .tiptap-editor .ProseMirror code {
          background: #f3f4f6;
          padding: 0.2em 0.4em;
          border-radius: 3px;
          font-family: monospace;
        }

        .tiptap-editor .ProseMirror strong {
          font-weight: bold;
        }

        .tiptap-editor .ProseMirror em {
          font-style: italic;
        }

        .tiptap-editor .ProseMirror u {
          text-decoration: underline;
        }

        .tiptap-editor .ProseMirror s {
          text-decoration: line-through;
        }
      `}</style>
    </div>
  );
};

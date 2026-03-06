'use client';

import React, { useCallback, useState, useRef, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import Bold from '@tiptap/extension-bold';
import Italic from '@tiptap/extension-italic';
import Strike from '@tiptap/extension-strike';
import Code from '@tiptap/extension-code';
import History from '@tiptap/extension-history';
import Heading from '@tiptap/extension-heading';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';
import Blockquote from '@tiptap/extension-blockquote';
import CodeBlock from '@tiptap/extension-code-block';
import HorizontalRule from '@tiptap/extension-horizontal-rule';
import HardBreak from '@tiptap/extension-hard-break';
import Dropcursor from '@tiptap/extension-dropcursor';
import Gapcursor from '@tiptap/extension-gapcursor';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import Placeholder from '@tiptap/extension-placeholder';
import { useController, useFormContext } from 'react-hook-form';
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
import { Label } from '@/components/ui/label';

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
    const { control } = useFormContext();
    const {
        field,
        fieldState: { error },
    } = useController({ name, control });

    const [showTextDropdown, setShowTextDropdown] = useState(false);
    const [showAlignDropdown, setShowAlignDropdown] = useState(false);
    const [showColorDropdown, setShowColorDropdown] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const editor = useEditor(
        {
            editable: !disabled,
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
                field.onChange(html);
            },
            editorProps: {
                attributes: {
                    class: 'min-h-[200px] p-3 focus:outline-none prose prose-sm max-w-none',
                    style: 'font-size: 14px; line-height: 1.5; color: #212121;',
                },
            },
        },
        [isMounted, disabled],
    );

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

    const setTextFormat = useCallback(
        (format: string) => {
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
        },
        [editor],
    );

    const setTextAlign = useCallback(
        (alignment: string) => {
            if (!editor) return;
            editor.chain().focus().setTextAlign(alignment).run();
            setShowAlignDropdown(false);
        },
        [editor],
    );

    const setTextColor = useCallback(
        (color: string) => {
            if (!editor) return;

            const { from, to } = editor.state.selection;
            const hasSelection = from !== to;

            if (hasSelection) {
                editor.chain().focus().setColor(color).run();
            } else {
                editor.chain().focus().setColor(color).run();
            }

            setShowColorDropdown(false);
        },
        [editor],
    );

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
            <div className="relative space-y-0">
                <Label htmlFor={name} className="flex gap-1 font-medium text-[#757575]">
                    {label}
                    {required && <span className="text-red-500">*</span>}
                </Label>
                <div className="flex items-center gap-0.5 rounded-md border border-[#e0e0e0] bg-[#fafafa] p-1.5">
                    <div className="h-6 w-20 animate-pulse rounded bg-gray-300"></div>
                </div>
                <div className="min-h-[200px] rounded-b-md border border-t-0 border-[#e0e0e0] bg-white p-3">
                    <div className="mb-2 h-4 w-3/4 animate-pulse rounded bg-gray-200"></div>
                    <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200"></div>
                </div>
            </div>
        );
    }

    if (!editor) {
        return (
            <div className="relative space-y-0">
                <label className="mb-2 block text-sm font-medium text-[#757575]">
                    {label}
                    {required && <span className="ml-1 text-red-500">*</span>}
                </label>
                <div className="rounded-md border border-[#e0e0e0] bg-[#fafafa] p-1.5">
                    <div className="text-sm text-gray-500">Loading editor...</div>
                </div>
                <div className="min-h-[200px] rounded-b-md border border-t-0 border-[#e0e0e0] bg-white p-3"></div>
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
        '#000000',
        '#333333',
        '#666666',
        '#999999',
        '#cccccc',
        '#ffffff',
        '#ff0000',
        '#ff6600',
        '#ffcc00',
        '#00ff00',
        '#0066ff',
        '#6600ff',
        '#ff3366',
        '#ff9933',
        '#ffff33',
        '#33ff33',
        '#3366ff',
        '#9933ff',
    ];

    const CurrentAlignIcon = getCurrentAlignIcon();
    const currentColor = getCurrentTextColor();

    return (
        <div className="relative w-full space-y-0" ref={dropdownRef}>
            <label className="mb-2 block text-sm font-medium text-[#757575]">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <div className="z-10 flex flex-wrap items-center gap-0.5 overflow-visible rounded-t-md border border-[#e0e0e0] bg-[#fafafa] p-1.5">
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${!editor.can().undo() ? 'cursor-not-allowed opacity-50' : ''}`}
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().undo() || disabled}
                    title="Undo"
                >
                    <Undo className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${!editor.can().redo() ? 'cursor-not-allowed opacity-50' : ''}`}
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().redo() || disabled}
                    title="Redo"
                >
                    <Redo className="h-3.5 w-3.5" />
                </button>

                <div className="mx-0.5 w-px bg-gray-300" />

                <div className="relative">
                    <button
                        type="button"
                        className="flex min-w-[80px] items-center gap-1 rounded px-2 py-1.5 text-xs whitespace-nowrap hover:bg-gray-200"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowTextDropdown(!showTextDropdown);
                        }}
                    >
                        <span className="truncate">{getCurrentTextFormat()}</span>
                        <ChevronDown className="h-3 w-3 flex-shrink-0" />
                    </button>
                    {showTextDropdown && (
                        <div className="absolute top-full left-0 z-[9999] mt-1 min-w-[120px] rounded border border-gray-300 bg-white shadow-lg">
                            {textFormats.map((format) => (
                                <button
                                    key={format.value}
                                    type="button"
                                    className={`w-full px-2 py-1.5 text-left text-xs hover:bg-gray-100 ${getCurrentTextFormat() === format.label ? 'bg-blue-50 text-blue-600' : ''}`}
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
                        className="flex min-w-[28px] items-center rounded p-1.5 hover:bg-gray-200"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowAlignDropdown(!showAlignDropdown);
                        }}
                        title="Text Align"
                    >
                        <CurrentAlignIcon className="h-3.5 w-3.5" />
                        <ChevronDown className="h-2.5 w-2.5" />
                    </button>
                    {showAlignDropdown && (
                        <div className="absolute top-full left-0 z-[9999] mt-1 rounded border border-gray-300 bg-white shadow-lg">
                            {alignOptions.map((option) => {
                                const isActive =
                                    (option.value === 'left' &&
                                        !editor.isActive({ textAlign: 'center' }) &&
                                        !editor.isActive({ textAlign: 'right' })) ||
                                    editor.isActive({ textAlign: option.value });

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        className={`flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs whitespace-nowrap hover:bg-gray-100 ${isActive ? 'bg-blue-50 text-blue-600' : ''}`}
                                        onClick={() => setTextAlign(option.value)}
                                    >
                                        <option.icon className="h-3.5 w-3.5" /> {option.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="relative">
                    <button
                        type="button"
                        className="flex min-w-[28px] items-center rounded p-1.5 hover:bg-gray-200"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowColorDropdown(!showColorDropdown);
                        }}
                        title="Text Color"
                    >
                        <div
                            className="h-3.5 w-3.5 rounded border border-gray-400"
                            style={{ backgroundColor: currentColor }}
                        ></div>
                        <ChevronDown className="h-2.5 w-2.5" />
                    </button>
                    {showColorDropdown && (
                        <div className="absolute top-full left-0 z-[9999] mt-1 rounded border border-gray-300 bg-white p-2 shadow-lg">
                            <div className="grid w-32 grid-cols-6 gap-1">
                                {colors.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        className={`h-5 w-5 cursor-pointer rounded border-2 transition-transform hover:scale-110 ${currentColor === color ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300'}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => setTextColor(color)}
                                        title={color}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="mx-0.5 w-px bg-gray-300" />

                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('bold') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    title="Bold"
                >
                    <BoldIcon className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('italic') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    title="Italic"
                >
                    <ItalicIcon className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('underline') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    title="Underline"
                >
                    <UnderlineIcon className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('strike') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    title="Strikethrough"
                >
                    <Strikethrough className="h-3.5 w-3.5" />
                </button>

                <div className="mx-0.5 w-px bg-gray-300" />

                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('bulletList') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    title="Bullet List"
                >
                    <List className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('orderedList') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    title="Numbered List"
                >
                    <ListOrdered className="h-3.5 w-3.5" />
                </button>

                <div className="mx-0.5 w-px bg-gray-300" />

                <button
                    type="button"
                    className="min-w-[28px] rounded p-1.5 hover:bg-gray-200"
                    onClick={insertLink}
                    title="Insert Link"
                >
                    <LinkIcon className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className="min-w-[28px] rounded p-1.5 hover:bg-gray-200"
                    onClick={insertImage}
                    title="Insert Image"
                >
                    <ImageIcon className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('codeBlock') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    title="Code Block"
                >
                    <CodeIcon className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className={`min-w-[28px] rounded p-1.5 hover:bg-gray-200 ${editor.isActive('blockquote') ? 'bg-blue-100 text-blue-600' : ''}`}
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    title="Quote"
                >
                    <Quote className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    className="min-w-[28px] rounded p-1.5 hover:bg-gray-200"
                    onClick={insertHorizontalRule}
                    title="Horizontal Rule"
                >
                    <Minus className="h-3.5 w-3.5" />
                </button>
            </div>

            <div
                className={cn(
                    'relative rounded-b-md border border-t-0 border-gray-300 bg-white focus-within:border-transparent focus-within:outline-2 focus-within:outline-blue-600',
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

            {error && <p className="mt-2 text-sm text-red-500">{error.message}</p>}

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

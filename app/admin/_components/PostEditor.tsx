'use client';

import { useEffect, useMemo, useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import History from "@tiptap/extension-history";
import Placeholder from "@tiptap/extension-placeholder";

type ImageResult = {
  url: string;
  blobPath?: string;
};

type PostEditorProps = {
  initialContent?: string;
  onChange: (html: string) => void;
  onUploadImage: (file: File) => Promise<ImageResult>;
};

const toolbarButton =
  "px-2 py-1 text-sm rounded border border-neutral-300 bg-white hover:bg-neutral-100 transition";

export const PostEditor = ({
  initialContent = "<p></p>",
  onChange,
  onUploadImage,
}: PostEditorProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
      Underline,
      History,
      Link.configure({
        openOnClick: false,
      }),
      Image,
      Placeholder.configure({
        placeholder: "本文を入力してください…",
      }),
    ],
    [],
  );

  const editor = useEditor({
    extensions,
    content: initialContent,
    autofocus: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && initialContent !== editor.getHTML()) {
      editor.commands.setContent(initialContent, false);
    }
  }, [editor, initialContent]);

  if (!editor) {
    return (
      <div className="rounded border border-dashed border-neutral-300 p-4 text-sm text-neutral-500">
        エディタを初期化しています…
      </div>
    );
  }

  const toggleHeading = (level: 2 | 3) => {
    editor.chain().focus().toggleHeading({ level }).run();
  };

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("リンクURLを入力", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url, target: "_blank", rel: "noopener noreferrer" })
      .run();
  };

  const handleImagePick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const result = await onUploadImage(file);
    editor
      .chain()
      .focus()
      .setImage({
        src: result.url,
        alt: file.name,
      })
      .run();
    event.target.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 rounded border border-neutral-300 bg-neutral-50 p-2">
        <button type="button" className={toolbarButton} onClick={() => toggleHeading(2)}>
          H2
        </button>
        <button type="button" className={toolbarButton} onClick={() => toggleHeading(3)}>
          H3
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <span className="underline">U</span>
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          • List
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1. List
        </button>
        <button type="button" className={toolbarButton} onClick={setLink}>
          Link
        </button>
        <button type="button" className={toolbarButton} onClick={handleImagePick}>
          画像
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => editor.chain().focus().undo().run()}
        >
          Undo
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => editor.chain().focus().redo().run()}
        >
          Redo
        </button>
      </div>
      <div className="rounded border border-neutral-300 bg-white">
        <EditorContent
          editor={editor}
          className="editor-content min-h-[320px] max-w-none p-4"
        />
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={Array.from(ALLOWED_TYPES).join(",")}
        className="hidden"
        onChange={handleImageChange}
      />
    </div>
  );
};

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

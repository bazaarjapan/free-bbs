"use client";

import { useEffect } from "react";
import { Button, Group, Paper, Stack } from "@mantine/core";
import Color from "@tiptap/extension-color";
import Link from "@tiptap/extension-link";
import StarterKit from "@tiptap/starter-kit";
import TextStyle from "@tiptap/extension-text-style";
import { EditorContent, useEditor } from "@tiptap/react";

type Props = {
  value: Record<string, unknown>;
  onChange: (json: Record<string, unknown>) => void;
};

const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

export default function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      Link.configure({ openOnClick: false }),
      TextStyle,
      Color,
    ],
    autofocus: false,
    content: value ?? EMPTY_DOC,
    onUpdate({ editor: instance }) {
      onChange(instance.getJSON() as Record<string, unknown>);
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.commands.setContent(value ?? EMPTY_DOC, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, JSON.stringify(value)]);

  if (!editor) {
    return null;
  }

  const toggle = (action: () => void) => () => action();

  return (
    <Stack gap="xs">
      <Paper withBorder p="xs">
        <Group gap="xs">
          <Button size="xs" variant="light" onClick={toggle(() => editor.chain().focus().toggleBold().run())}>
            太字
          </Button>
          <Button size="xs" variant="light" onClick={toggle(() => editor.chain().focus().toggleItalic().run())}>
            斜体
          </Button>
          <Button size="xs" variant="light" onClick={toggle(() => editor.chain().focus().toggleBulletList().run())}>
            箇条書き
          </Button>
          <Button
            size="xs"
            variant="light"
            onClick={() => {
              const url = window.prompt("リンク URL を入力してください");
              if (url) {
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .setLink({ href: url })
                  .run();
              }
            }}
          >
            リンク
          </Button>
          <Button size="xs" variant="light" onClick={toggle(() => editor.chain().focus().unsetAllMarks().clearNodes().run())}>
            形式クリア
          </Button>
        </Group>
      </Paper>
      <Paper withBorder>
        <EditorContent editor={editor} className="min-h-[240px] p-4 text-sm leading-6" />
      </Paper>
    </Stack>
  );
}

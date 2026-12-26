"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Italic, List, ListOrdered } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export function TiptapEditor({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[160px] px-3 py-2.5 text-sm outline-none prose prose-sm max-w-none",
        "data-placeholder": placeholder ?? "",
      },
    },
    onUpdate({ editor: current }) {
      onChange(current.getHTML());
    },
  });

  if (!editor) {
    return (
      <div className="min-h-[200px] rounded-lg border border-border bg-white p-3 text-xs text-muted-foreground">
        Loading editor...
      </div>
    );
  }

  const controls = [
    {
      label: "Bold",
      icon: Bold,
      active: editor.isActive("bold"),
      action: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      icon: Italic,
      active: editor.isActive("italic"),
      action: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Heading",
      icon: Heading2,
      active: editor.isActive("heading", { level: 2 }),
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: "Bullet list",
      icon: List,
      active: editor.isActive("bulletList"),
      action: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Ordered list",
      icon: ListOrdered,
      active: editor.isActive("orderedList"),
      action: () => editor.chain().focus().toggleOrderedList().run(),
    },
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-card/50 px-2 py-1.5">
        {controls.map((ctrl) => {
          const Icon = ctrl.icon;
          return (
            <Button
              key={ctrl.label}
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={ctrl.label}
              onClick={ctrl.action}
              className={cn(ctrl.active && "bg-black text-white hover:bg-black/90")}
            >
              <Icon className="size-3.5" />
            </Button>
          );
        })}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

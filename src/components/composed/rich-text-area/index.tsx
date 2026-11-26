"use client";

import { cn } from "@/lib/utils";
import { EditorContent, EditorContentProps } from "@tiptap/react";
import { LoadingSpinner } from "@/components/icons/loading-spinner";
import { useRichTextContext } from "@/components/composed/rich-text-area/rich-text-provider";

export * from "@/components/composed/rich-text-area/link-modal";
export * from "@/components/composed/rich-text-area/rich-text-provider";
export * from "@/components/composed/rich-text-area/rich-text-toolbar";

export function RichTextArea({
  className,
  ...rest
}: Omit<EditorContentProps, "editor">) {
  const { editor, isUploading } = useRichTextContext();

  return (
    <div
      className={cn(
        "relative",
        isUploading && "pointer-events-none opacity-50",
        className,
      )}
    >
      <EditorContent editor={editor} {...rest} />

      {isUploading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <LoadingSpinner className="size-4" />
        </div>
      )}
    </div>
  );
}
